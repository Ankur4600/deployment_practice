import { Body, Controller, Get, HttpCode, Post, Req, Res } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { ChangePasswordDto, ForgotDto, LoginDto, RegisterDto, ResendDto, ResetDto, VerifyDto } from './auth.dto';
import { CurrentUser, JwtUser, Public } from './roles';

const COOKIE = 'refresh_token';

@ApiTags('auth') @Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService, private readonly cfg: ConfigService) {}

  /** Web: refresh token is an httpOnly cookie. Mobile (Expo): send header `x-client: mobile` to receive/send it in the body. */
  private respond(req: Request, res: Response, r: { accessToken: string; refreshToken: string; user: unknown }) {
    const mobile = req.headers['x-client'] === 'mobile';
    if (!mobile) res.cookie(COOKIE, r.refreshToken, { httpOnly: true, secure: this.cfg.get('NODE_ENV') === 'production', sameSite: 'lax', path: '/api/v1/auth', maxAge: Number(this.cfg.get('REFRESH_TOKEN_TTL_DAYS') ?? 30) * 864e5 });
    return mobile ? r : { accessToken: r.accessToken, user: r.user };
  }
  private rt(req: Request): string | undefined { return (req.cookies as Record<string, string> | undefined)?.[COOKIE] ?? (req.body as { refreshToken?: string } | undefined)?.refreshToken; }

  @Public() @Throttle({ default: { limit: 5, ttl: 60000 } }) @Post('register') register(@Body() dto: RegisterDto) { return this.auth.register(dto); }
  @Public() @HttpCode(200) @Throttle({ default: { limit: 10, ttl: 60000 } }) @Post('login')
  async login(@Body() dto: LoginDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) { return this.respond(req, res, await this.auth.login(dto, req.headers['user-agent'])); }
  @Public() @HttpCode(200) @Post('refresh')
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) { return this.respond(req, res, await this.auth.refresh(this.rt(req), req.headers['user-agent'])); }
  @Public() @HttpCode(204) @Post('logout')
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) { await this.auth.logout(this.rt(req)); res.clearCookie(COOKIE, { path: '/api/v1/auth' }); }
  @HttpCode(200) @Throttle({ default: { limit: 5, ttl: 60000 } }) @Post('change-password')
  async change(@Body() d: ChangePasswordDto, @CurrentUser() u: JwtUser, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return this.respond(req, res, await this.auth.changePassword(u.sub, d.currentPassword, d.newPassword, req.headers['user-agent']));
  }
  @Get('me') me(@CurrentUser() u: JwtUser) { return this.auth.me(u.sub); }
  @Public() @HttpCode(204) @Throttle({ default: { limit: 5, ttl: 60000 } }) @Post('forgot-password') async forgot(@Body() d: ForgotDto) { await this.auth.forgot(d.email); }
  @Public() @HttpCode(204) @Post('reset-password') async reset(@Body() d: ResetDto) { await this.auth.reset(d.token, d.password); }
  @Public() @HttpCode(200) @Post('verify-email') verify(@Body() d: VerifyDto) { return this.auth.verifyEmail(d.token); }
  @Public() @HttpCode(204) @Throttle({ default: { limit: 3, ttl: 60000 } }) @Post('resend-verification') async resend(@Body() d: ResendDto) { await this.auth.resendVerification(d.email); }
}
