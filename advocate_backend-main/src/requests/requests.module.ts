import { BadRequestException, Body, Controller, Get, Injectable, Module, NotFoundException, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { createHash, randomBytes } from 'crypto';
import { Type } from 'class-transformer';
import { Equals, IsEmail, IsEnum, IsInt, IsOptional, IsString, Matches, MaxLength, Min, MinLength } from 'class-validator';
import { Public, Roles } from '../auth/roles';
import { PageQueryDto, paginate, POLICY_VERSION, toE164 } from '../common/util';
import { UPLOAD_LIMITS } from '../common/upload-limits';
import { PrismaService } from '../prisma/prisma.service';

const PHONE = /^(\+91[\s-]?)?[6-9]\d{9}$/;
const STATUSES = ['NEW', 'CONTACTED', 'SCHEDULED', 'CLOSED'] as const;

export class ConsultationDto {
  @IsString() @MinLength(2) @MaxLength(100) name!: string;
  @Matches(PHONE, { message: 'Invalid phone number' }) phone!: string;
  @IsEmail() @MaxLength(120) email!: string;
  @IsString() @MaxLength(80) issue!: string;
  @IsString() @MinLength(20) @MaxLength(1500) description!: string;
  @IsEnum(['phone', 'email', 'whatsapp']) contactMethod!: 'phone' | 'email' | 'whatsapp';
  @Equals(true, { message: 'Consent is required' }) consent!: true;
}
export class LegalQueryDto {
  @IsString() @MinLength(2) @MaxLength(100) name!: string;
  @IsEmail() @MaxLength(120) email!: string;
  @IsOptional() @Matches(PHONE, { message: 'Invalid phone number' }) phone?: string;
  @IsString() @MaxLength(80) issue!: string;
  @IsString() @MinLength(20) @MaxLength(3000) question!: string;
  @Equals(true, { message: 'Consent is required' }) consent!: true;
  /** The Phase 1 frontend sends fileCount; files themselves are uploaded separately (batch B3). Ignored here. */
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) fileCount?: number;
}
export class RequestListQuery extends PageQueryDto { @IsOptional() @IsEnum(STATUSES) status?: (typeof STATUSES)[number]; }
export class UpdateRequestDto { @IsOptional() @IsEnum(STATUSES) status?: (typeof STATUSES)[number]; @IsOptional() @IsString() @MaxLength(2000) adminNotes?: string; }

@Injectable()
export class RequestsService {
  constructor(private readonly db: PrismaService) {}
  private async checkIssue(issue: string) {
    if (issue === 'other') return;
    if (!(await this.db.practiceArea.findUnique({ where: { slug: issue }, select: { id: true } }))) throw new BadRequestException('Unknown legal issue');
  }
  async createConsultation(d: ConsultationDto) {
    await this.checkIssue(d.issue);
    const r = await this.db.consultationRequest.create({ data: { name: d.name.trim(), phoneE164: toE164(d.phone), email: d.email.toLowerCase(), issue: d.issue, description: d.description.trim(),
      contactMethod: d.contactMethod.toUpperCase() as 'PHONE' | 'EMAIL' | 'WHATSAPP', consentAt: new Date(), policyVersion: POLICY_VERSION } });
    return { id: r.id, status: 'RECEIVED' as const };
  }
  async createQuery(d: LegalQueryDto) {
    await this.checkIssue(d.issue);
    // One-time proof of ownership so this anonymous visitor (and nobody else) can attach files to this query.
    const token = randomBytes(32).toString('base64url');
    const r = await this.db.legalQuery.create({ data: { name: d.name.trim(), email: d.email.toLowerCase(), phoneE164: d.phone ? toE164(d.phone) : null, issue: d.issue, question: d.question.trim(), consentAt: new Date(), policyVersion: POLICY_VERSION, uploadTokenHash: createHash('sha256').update(token).digest('hex'), uploadTokenExpiresAt: new Date(Date.now() + 30 * 60000) } });
    return { id: r.id, status: 'RECEIVED' as const, uploadedFileCount: 0, uploadToken: token, uploadConstraints: UPLOAD_LIMITS };
  }
  private where(q: RequestListQuery, fields: string[]) {
    const n = q.q?.trim();
    return { ...(q.status ? { status: q.status } : {}), ...(n ? { OR: fields.map((f) => ({ [f]: { contains: n, mode: 'insensitive' as const } })) } : {}) };
  }
  async listConsultations(q: RequestListQuery) {
    const where = this.where(q, ['name', 'email', 'description']);
    const [total, items] = await Promise.all([this.db.consultationRequest.count({ where }), this.db.consultationRequest.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (q.page - 1) * q.pageSize, take: q.pageSize })]);
    return paginate(items, total, q.page, q.pageSize);
  }
  async listQueries(q: RequestListQuery) {
    const where = this.where(q, ['name', 'email', 'question']);
    const [total, items] = await Promise.all([this.db.legalQuery.count({ where }), this.db.legalQuery.findMany({ where, include: { files: { select: { id: true, originalName: true, mimeType: true, sizeBytes: true, uploaded: true } } }, orderBy: { createdAt: 'desc' }, skip: (q.page - 1) * q.pageSize, take: q.pageSize })]);
    return paginate(items, total, q.page, q.pageSize);
  }
  async getConsultation(id: string) { const r = await this.db.consultationRequest.findUnique({ where: { id } }); if (!r) throw new NotFoundException(); return r; }
  async getQuery(id: string) { const r = await this.db.legalQuery.findUnique({ where: { id }, include: { files: true } }); if (!r) throw new NotFoundException(); return r; }
  async updateConsultation(id: string, d: UpdateRequestDto) { await this.getConsultation(id); return this.db.consultationRequest.update({ where: { id }, data: d }); }
  async updateQuery(id: string, d: UpdateRequestDto) { await this.getQuery(id); return this.db.legalQuery.update({ where: { id }, data: d }); }
}

@ApiTags('requests') @Controller()
export class RequestsController {
  constructor(private readonly s: RequestsService) {}
  @Public() @Throttle({ default: { limit: 5, ttl: 60000 } }) @Post('consultation-requests') consult(@Body() d: ConsultationDto) { return this.s.createConsultation(d); }
  @Public() @Throttle({ default: { limit: 5, ttl: 60000 } }) @Post('legal-queries') query(@Body() d: LegalQueryDto) { return this.s.createQuery(d); }

  @Roles('ADMIN', 'ADVOCATE') @Get('admin/consultation-requests') lc(@Query() q: RequestListQuery) { return this.s.listConsultations(q); }
  @Roles('ADMIN', 'ADVOCATE') @Get('admin/consultation-requests/:id') gc(@Param('id', ParseUUIDPipe) id: string) { return this.s.getConsultation(id); }
  @Roles('ADMIN', 'ADVOCATE') @Patch('admin/consultation-requests/:id') uc(@Param('id', ParseUUIDPipe) id: string, @Body() d: UpdateRequestDto) { return this.s.updateConsultation(id, d); }
  @Roles('ADMIN', 'ADVOCATE') @Get('admin/legal-queries') lq(@Query() q: RequestListQuery) { return this.s.listQueries(q); }
  @Roles('ADMIN', 'ADVOCATE') @Get('admin/legal-queries/:id') gq(@Param('id', ParseUUIDPipe) id: string) { return this.s.getQuery(id); }
  @Roles('ADMIN', 'ADVOCATE') @Patch('admin/legal-queries/:id') uq(@Param('id', ParseUUIDPipe) id: string, @Body() d: UpdateRequestDto) { return this.s.updateQuery(id, d); }
}

@Module({ controllers: [RequestsController], providers: [RequestsService], exports: [RequestsService] })
export class RequestsModule {}
