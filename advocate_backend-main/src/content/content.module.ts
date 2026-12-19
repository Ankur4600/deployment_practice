import { BadRequestException, Body, Controller, Delete, Get, HttpCode, Injectable, Module, NotFoundException, Param, Patch, Post, Put } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { FaqItem, Prisma, SiteContent } from '@prisma/client';
import { IsBoolean, IsInt, IsObject, IsOptional, IsString, MaxLength } from 'class-validator';
import { Public, Roles } from '../auth/roles';
import { PrismaService } from '../prisma/prisma.service';

/** Only these keys may be edited. Each holds bilingual JSON the frontend renders (settings = name/contact/tagline, home = hero, etc.). */
export const CONTENT_KEYS = ['settings', 'home', 'about', 'privacy', 'terms', 'disclaimer'] as const;
const MAX_JSON_BYTES = 100_000;

export class SetContentDto { @IsObject() value!: Record<string, unknown>; }
export class FaqDto {
  @IsString() @MaxLength(300) questionEn!: string; @IsString() @MaxLength(300) questionHi!: string;
  @IsString() @MaxLength(3000) answerEn!: string; @IsString() @MaxLength(3000) answerHi!: string;
  @IsOptional() @IsInt() sortOrder?: number; @IsOptional() @IsBoolean() isPublished?: boolean;
}
export class UpdateFaqDto {
  @IsOptional() @IsString() questionEn?: string; @IsOptional() @IsString() questionHi?: string;
  @IsOptional() @IsString() answerEn?: string; @IsOptional() @IsString() answerHi?: string;
  @IsOptional() @IsInt() sortOrder?: number; @IsOptional() @IsBoolean() isPublished?: boolean;
}
const faqApi = (f: FaqItem) => ({ id: f.id, question: { en: f.questionEn, hi: f.questionHi }, answer: { en: f.answerEn, hi: f.answerHi }, sortOrder: f.sortOrder, isPublished: f.isPublished });

@Injectable()
export class ContentService {
  constructor(private readonly db: PrismaService) {}
  async all() { const rows = await this.db.siteContent.findMany(); return Object.fromEntries(rows.map((r: SiteContent) => [r.key, r.value])); }
  async set(key: string, value: Record<string, unknown>) {
    if (!(CONTENT_KEYS as readonly string[]).includes(key)) throw new BadRequestException(`Unknown content key. Allowed: ${CONTENT_KEYS.join(', ')}`);
    if (JSON.stringify(value).length > MAX_JSON_BYTES) throw new BadRequestException('Content too large');
    const v = value as Prisma.InputJsonValue;
    const r = await this.db.siteContent.upsert({ where: { key }, update: { value: v }, create: { key, value: v } });
    return { key: r.key, value: r.value };
  }
  faqs(all: boolean) { return this.db.faqItem.findMany({ where: all ? {} : { isPublished: true }, orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] }); }
  createFaq(d: FaqDto) { return this.db.faqItem.create({ data: d }); }
  async updateFaq(id: string, d: UpdateFaqDto) { await this.mustFaq(id); return this.db.faqItem.update({ where: { id }, data: d }); }
  async removeFaq(id: string) { await this.mustFaq(id); await this.db.faqItem.delete({ where: { id } }); }
  private async mustFaq(id: string) { if (!(await this.db.faqItem.findUnique({ where: { id }, select: { id: true } }))) throw new NotFoundException('FAQ not found'); }
}

@ApiTags('content') @Controller()
export class ContentController {
  constructor(private readonly s: ContentService) {}
  @Public() @Get('site-content') all() { return this.s.all(); }
  @Public() @Get('faqs') async faqs() { return (await this.s.faqs(false)).map(faqApi); }
  @Roles('ADMIN', 'ADVOCATE') @Put('admin/site-content/:key') set(@Param('key') key: string, @Body() d: SetContentDto) { return this.s.set(key, d.value); }
  @Roles('ADMIN', 'ADVOCATE') @Get('admin/faqs') async adminFaqs() { return (await this.s.faqs(true)).map(faqApi); }
  @Roles('ADMIN', 'ADVOCATE') @Post('admin/faqs') async createFaq(@Body() d: FaqDto) { return faqApi(await this.s.createFaq(d)); }
  @Roles('ADMIN', 'ADVOCATE') @Patch('admin/faqs/:id') async updateFaq(@Param('id') id: string, @Body() d: UpdateFaqDto) { return faqApi(await this.s.updateFaq(id, d)); }
  @Roles('ADMIN', 'ADVOCATE') @HttpCode(204) @Delete('admin/faqs/:id') async removeFaq(@Param('id') id: string) { await this.s.removeFaq(id); }
}

@Module({ controllers: [ContentController], providers: [ContentService] })
export class ContentModule {}
