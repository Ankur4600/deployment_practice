import { Body, Controller, Delete, Get, HttpCode, Injectable, Module, NotFoundException, Param, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { PracticeArea } from '@prisma/client';
import { IsBoolean, IsInt, IsOptional, IsString, Matches, MaxLength, ValidateIf } from 'class-validator';
import { Public, Roles } from '../auth/roles';
import { UPLOAD_RE } from '../common/util';
import { PrismaService } from '../prisma/prisma.service';

export class PracticeAreaDto {
  @Matches(/^[a-z0-9]+(-[a-z0-9]+)*$/) @MaxLength(80) slug!: string;
  @IsString() @MaxLength(40) icon!: string;
  @IsString() @MaxLength(120) titleEn!: string; @IsString() @MaxLength(120) titleHi!: string;
  @IsString() @MaxLength(400) summaryEn!: string; @IsString() @MaxLength(400) summaryHi!: string;
  @IsOptional() @IsString() @MaxLength(20000) bodyEn?: string; @IsOptional() @IsString() @MaxLength(20000) bodyHi?: string;
  @IsOptional() @IsInt() sortOrder?: number; @IsOptional() @IsBoolean() isPublished?: boolean;
  @ValidateIf((o: { imageUrl?: string }) => !!o.imageUrl) @Matches(UPLOAD_RE) imageUrl?: string;
}
export class UpdatePracticeAreaDto {
  @IsOptional() @Matches(/^[a-z0-9]+(-[a-z0-9]+)*$/) slug?: string; @IsOptional() @IsString() icon?: string;
  @IsOptional() @IsString() titleEn?: string; @IsOptional() @IsString() titleHi?: string;
  @IsOptional() @IsString() summaryEn?: string; @IsOptional() @IsString() summaryHi?: string;
  @IsOptional() @IsString() bodyEn?: string; @IsOptional() @IsString() bodyHi?: string;
  @IsOptional() @IsInt() sortOrder?: number; @IsOptional() @IsBoolean() isPublished?: boolean;
  @ValidateIf((o: { imageUrl?: string }) => !!o.imageUrl) @Matches(UPLOAD_RE) imageUrl?: string;
}

/** Matches the frontend PracticeArea shape ({ en, hi } objects). */
export const toApi = (p: PracticeArea) => ({
  id: p.id, slug: p.slug, icon: p.icon, imageUrl: p.imageUrl ?? undefined, isPublished: p.isPublished, sortOrder: p.sortOrder,
  title: { en: p.titleEn, hi: p.titleHi }, summary: { en: p.summaryEn, hi: p.summaryHi }, body: { en: p.bodyEn, hi: p.bodyHi },
});

@Injectable()
export class PracticeAreasService {
  constructor(private readonly db: PrismaService) {}
  listPublic() { return this.db.practiceArea.findMany({ where: { isPublished: true }, orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] }); }
  async bySlug(slug: string) { const p = await this.db.practiceArea.findFirst({ where: { slug, isPublished: true } }); if (!p) throw new NotFoundException('Practice area not found'); return p; }
  listAll() { return this.db.practiceArea.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] }); }
  create(d: PracticeAreaDto) { return this.db.practiceArea.create({ data: { ...d, imageUrl: d.imageUrl || null } }); }
  async update(id: string, d: UpdatePracticeAreaDto) { await this.exists(id); return this.db.practiceArea.update({ where: { id }, data: { ...d, ...(d.imageUrl !== undefined ? { imageUrl: d.imageUrl || null } : {}) } }); }
  async remove(id: string) { await this.exists(id); await this.db.practiceArea.delete({ where: { id } }); }
  private async exists(id: string) { if (!(await this.db.practiceArea.findUnique({ where: { id }, select: { id: true } }))) throw new NotFoundException('Practice area not found'); }
}

@ApiTags('practice-areas') @Controller()
export class PracticeAreasController {
  constructor(private readonly s: PracticeAreasService) {}
  @Public() @Get('practice-areas') async list() { return (await this.s.listPublic()).map(toApi); }
  @Public() @Get('practice-areas/:slug') async one(@Param('slug') slug: string) { return toApi(await this.s.bySlug(slug)); }
  @Roles('ADMIN', 'ADVOCATE') @Get('admin/practice-areas') async adminList() { return (await this.s.listAll()).map(toApi); }
  @Roles('ADMIN', 'ADVOCATE') @Post('admin/practice-areas') async create(@Body() d: PracticeAreaDto) { return toApi(await this.s.create(d)); }
  @Roles('ADMIN', 'ADVOCATE') @Patch('admin/practice-areas/:id') async update(@Param('id') id: string, @Body() d: UpdatePracticeAreaDto) { return toApi(await this.s.update(id, d)); }
  @Roles('ADMIN') @HttpCode(204) @Delete('admin/practice-areas/:id') async remove(@Param('id') id: string) { await this.s.remove(id); }
}

@Module({ controllers: [PracticeAreasController], providers: [PracticeAreasService], exports: [PracticeAreasService] })
export class PracticeAreasModule {}
