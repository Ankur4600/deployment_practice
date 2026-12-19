import { Controller, Get } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { Public } from '../auth/roles';
import { PrismaService } from '../prisma/prisma.service';

@Controller('health') @SkipThrottle()
export class HealthController {
  constructor(private readonly db: PrismaService) {}
  @Public() @Get() async check() { await this.db.$queryRaw`SELECT 1`; return { status: 'ok' }; }
}
