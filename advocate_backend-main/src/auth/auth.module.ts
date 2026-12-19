import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  imports: [JwtModule.registerAsync({ inject: [ConfigService], useFactory: (c: ConfigService) => ({ secret: c.getOrThrow<string>('JWT_ACCESS_SECRET'), signOptions: { expiresIn: c.get<string>('ACCESS_TOKEN_TTL') ?? '15m' } }) })],
  controllers: [AuthController], providers: [AuthService], exports: [JwtModule],
})
export class AuthModule {}
