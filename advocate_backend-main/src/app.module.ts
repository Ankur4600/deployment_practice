import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module';
import { AuthGuard } from './auth/roles';
import { HealthController } from './health/health.controller';
import { BlogModule } from './blog/blog.module';
import { PracticeAreasModule } from './practice-areas/practice-areas.module';
import { RequestsModule } from './requests/requests.module';
import { ContentModule } from './content/content.module';
import { UploadsModule } from './uploads/uploads.module';
import { FilesModule } from './files/files.module';
import { PrismaModule } from './prisma/prisma.service';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]), PrismaModule, AuthModule, PracticeAreasModule, BlogModule, RequestsModule, ContentModule, UploadsModule, FilesModule],
  controllers: [HealthController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }, { provide: APP_GUARD, useClass: AuthGuard }],
})
export class AppModule {}
