import { CanActivate, createParamDecorator, ExecutionContext, ForbiddenException, Injectable, SetMetadata, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { Role } from '@prisma/client';
import type { Request } from 'express';

export interface JwtUser { sub: string; role: Role }
export type AuthedRequest = Request & { user?: JwtUser };

export const Public = () => SetMetadata('isPublic', true);
export const Roles = (...roles: Role[]) => SetMetadata('roles', roles);
export const CurrentUser = createParamDecorator((_: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest<AuthedRequest>().user as JwtUser);

/** Global guard: every route needs a valid access token unless @Public(). @Roles() adds server-side role enforcement. */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService, private readonly reflector: Reflector) {}
  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const targets = [ctx.getHandler(), ctx.getClass()];
    if (this.reflector.getAllAndOverride<boolean>('isPublic', targets)) return true;
    const req = ctx.switchToHttp().getRequest<AuthedRequest>();
    const h = req.headers.authorization;
    if (!h?.startsWith('Bearer ')) throw new UnauthorizedException('Missing access token');
    try { req.user = await this.jwt.verifyAsync<JwtUser>(h.slice(7)); } catch { throw new UnauthorizedException('Invalid or expired token'); }
    const roles = this.reflector.getAllAndOverride<Role[] | undefined>('roles', targets);
    if (roles && !roles.includes(req.user.role)) throw new ForbiddenException('Insufficient role');
    return true;
  }
}
