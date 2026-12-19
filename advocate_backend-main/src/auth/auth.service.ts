import { BadRequestException, ConflictException, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { AuthTokenType, Role, User } from '@prisma/client';
import * as argon2 from 'argon2';
import { createHash, randomBytes, randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

const sha = (s: string) => createHash('sha256').update(s).digest('hex');
export interface PublicUser { id: string; name: string; email: string; role: Role; emailVerified: boolean }
const toPublic = (u: User): PublicUser => ({ id: u.id, name: u.name, email: u.email, role: u.role, emailVerified: u.emailVerified });
let dummy: string | undefined;
const dummyHash = async () => (dummy ??= await argon2.hash('timing-equalizer', { type: argon2.argon2id }));

@Injectable()
export class AuthService {
  private readonly log = new Logger(AuthService.name);
  constructor(private readonly db: PrismaService, private readonly jwt: JwtService, private readonly cfg: ConfigService) {}

  private async issueTokens(user: User, familyId: string = randomUUID(), userAgent?: string) {
    const accessToken = await this.jwt.signAsync({ sub: user.id, role: user.role });
    const refreshToken = randomBytes(48).toString('base64url');
    const days = Number(this.cfg.get('REFRESH_TOKEN_TTL_DAYS') ?? 30);
    await this.db.refreshToken.create({ data: { userId: user.id, tokenHash: sha(refreshToken), familyId, expiresAt: new Date(Date.now() + days * 864e5), userAgent: userAgent?.slice(0, 200) } });
    return { accessToken, refreshToken, user: toPublic(user) };
  }

  private async createAuthToken(userId: string, type: AuthTokenType, ttlMin: number) {
    const raw = randomBytes(32).toString('base64url');
    await this.db.authToken.create({ data: { userId, type, tokenHash: sha(raw), expiresAt: new Date(Date.now() + ttlMin * 60000) } });
    return raw;
  }

  async register(dto: { name: string; email: string; password: string }) {
    const email = dto.email.toLowerCase();
    if (await this.db.user.findUnique({ where: { email } })) throw new ConflictException('An account with this email already exists');
    const user = await this.db.user.create({ data: { name: dto.name.trim(), email, passwordHash: await argon2.hash(dto.password, { type: argon2.argon2id }), preferences: { create: {} } } });
    this.devLink('verify-email', await this.createAuthToken(user.id, 'VERIFY_EMAIL', 60 * 24)); // email delivery arrives with the notification worker
    return { email };
  }

  async login(dto: { email: string; password: string }, userAgent?: string) {
    const user = await this.db.user.findUnique({ where: { email: dto.email.toLowerCase() } });
    const ok = user ? await argon2.verify(user.passwordHash, dto.password) : await argon2.verify(await dummyHash(), dto.password).catch(() => false);
    if (!user || !ok || !user.isActive) throw new UnauthorizedException('Invalid email or password');
    return this.issueTokens(user, undefined, userAgent);
  }

  /** Rotation with reuse detection: replaying a revoked token revokes the whole family. */
  async refresh(raw: string | undefined, userAgent?: string) {
    if (!raw) throw new UnauthorizedException('Missing refresh token');
    const rec = await this.db.refreshToken.findUnique({ where: { tokenHash: sha(raw) }, include: { user: true } });
    if (!rec) throw new UnauthorizedException('Invalid refresh token');
    if (rec.revokedAt) { await this.db.refreshToken.updateMany({ where: { familyId: rec.familyId, revokedAt: null }, data: { revokedAt: new Date() } }); throw new UnauthorizedException('Refresh token reuse detected'); }
    if (rec.expiresAt < new Date() || !rec.user.isActive) throw new UnauthorizedException('Refresh token expired');
    await this.db.refreshToken.update({ where: { id: rec.id }, data: { revokedAt: new Date() } });
    return this.issueTokens(rec.user, rec.familyId, userAgent);
  }

  /** Verifies the current password, revokes every session, and signs the caller straight back in with fresh tokens. */
  async changePassword(userId: string, current: string, next: string, userAgent?: string) {
    const user = await this.db.user.findUnique({ where: { id: userId } });
    if (!user || !(await argon2.verify(user.passwordHash, current))) throw new BadRequestException('Current password is incorrect');
    if (current === next) throw new BadRequestException('New password must be different from the current one');
    const updated = await this.db.user.update({ where: { id: userId }, data: { passwordHash: await argon2.hash(next, { type: argon2.argon2id }) } });
    await this.db.refreshToken.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } });
    return this.issueTokens(updated, undefined, userAgent);
  }

  async logout(raw?: string) { if (raw) await this.db.refreshToken.updateMany({ where: { tokenHash: sha(raw), revokedAt: null }, data: { revokedAt: new Date() } }); }
  async me(id: string) { const u = await this.db.user.findUnique({ where: { id } }); if (!u) throw new UnauthorizedException(); return toPublic(u); }

  private async consume(raw: string, type: AuthTokenType) {
    const t = await this.db.authToken.findUnique({ where: { tokenHash: sha(raw) } });
    if (!t || t.type !== type || t.usedAt || t.expiresAt < new Date()) throw new BadRequestException('Invalid or expired token');
    await this.db.authToken.update({ where: { id: t.id }, data: { usedAt: new Date() } });
    return t.userId;
  }
  async verifyEmail(token: string) { const id = await this.consume(token, 'VERIFY_EMAIL'); await this.db.user.update({ where: { id }, data: { emailVerified: true } }); return { verified: true }; }

  /** Always succeeds silently, to avoid account enumeration. */
  async resendVerification(email: string) {
    const u = await this.db.user.findUnique({ where: { email: email.toLowerCase() } });
    if (u && !u.emailVerified) this.devLink('verify-email', await this.createAuthToken(u.id, 'VERIFY_EMAIL', 60 * 24));
  }
  async forgot(email: string) {
    const u = await this.db.user.findUnique({ where: { email: email.toLowerCase() } });
    if (u) this.devLink('reset-password', await this.createAuthToken(u.id, 'RESET_PASSWORD', 30));
  }
  async reset(token: string, password: string) {
    const id = await this.consume(token, 'RESET_PASSWORD');
    await this.db.user.update({ where: { id }, data: { passwordHash: await argon2.hash(password, { type: argon2.argon2id }) } });
    await this.db.refreshToken.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } }); // sign out everywhere
  }
  private devLink(path: string, token: string) { if (this.cfg.get('NODE_ENV') !== 'production') this.log.warn(`[dev only] /${path}?token=${token}`); }
}
