import { Body, Controller, Delete, Get, HttpCode, Injectable, Module, NotFoundException, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { BlogCategory, BlogPost } from '@prisma/client';
import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsEnum, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min, ValidateIf } from 'class-validator';
import { Public, Roles } from '../auth/roles';
import { paginate, PageQueryDto, UPLOAD_RE } from '../common/util';
import { PrismaService } from '../prisma/prisma.service';

type Row = BlogPost & { category: BlogCategory };
/** Matches the frontend BlogPost contract. */
export const toApi = (p: Row) => ({
  id: p.id, slug: p.slug, categorySlug: p.category.slug, status: p.status,
  title: { en: p.titleEn, hi: p.titleHi }, excerpt: { en: p.excerptEn, hi: p.excerptHi }, body: { en: p.bodyEn, hi: p.bodyHi },
  author: { name: p.authorName, title: { en: p.authorTitleEn, hi: p.authorTitleHi } },
  coverUrl: p.coverUrl ?? undefined, readingMinutes: p.readingMinutes, publishedAt: (p.publishedAt ?? p.createdAt).toISOString(),
});

export class BlogListQuery extends PageQueryDto { @IsOptional() @IsString() @MaxLength(80) category?: string; }
export class RelatedQuery { @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(10) limit: number = 3; }

export class BlogPostDto {
  @Matches(/^[a-z0-9]+(-[a-z0-9]+)*$/) @MaxLength(120) slug!: string; @IsString() categorySlug!: string;
  @IsString() @MaxLength(200) titleEn!: string; @IsString() @MaxLength(200) titleHi!: string;
  @IsString() @MaxLength(500) excerptEn!: string; @IsString() @MaxLength(500) excerptHi!: string;
  @IsArray() @ArrayMaxSize(200) @IsString({ each: true }) bodyEn!: string[]; @IsArray() @ArrayMaxSize(200) @IsString({ each: true }) bodyHi!: string[];
  @IsString() authorName!: string; @IsString() authorTitleEn!: string; @IsString() authorTitleHi!: string;
  @Type(() => Number) @IsInt() @Min(1) @Max(120) readingMinutes!: number; @IsEnum(['DRAFT', 'PUBLISHED']) status!: 'DRAFT' | 'PUBLISHED';
  @ValidateIf((o: { coverUrl?: string }) => !!o.coverUrl) @Matches(UPLOAD_RE) coverUrl?: string;
}
export class UpdateBlogPostDto {
  @IsOptional() @IsString() categorySlug?: string; @IsOptional() @IsString() titleEn?: string; @IsOptional() @IsString() titleHi?: string;
  @IsOptional() @IsString() excerptEn?: string; @IsOptional() @IsString() excerptHi?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) bodyEn?: string[]; @IsOptional() @IsArray() @IsString({ each: true }) bodyHi?: string[];
  @IsOptional() @Type(() => Number) @IsInt() readingMinutes?: number; @IsOptional() @IsEnum(['DRAFT', 'PUBLISHED']) status?: 'DRAFT' | 'PUBLISHED';
  @ValidateIf((o: { coverUrl?: string }) => !!o.coverUrl) @Matches(UPLOAD_RE) coverUrl?: string;
}

@Injectable()
export class BlogService {
  constructor(private readonly db: PrismaService) {}
  async list(q: BlogListQuery, publishedOnly: boolean) {
    const needle = q.q?.trim();
    const where = {
      ...(publishedOnly ? { status: 'PUBLISHED' as const } : {}),
      ...(q.category ? { category: { slug: q.category } } : {}),
      ...(needle ? { OR: ['titleEn', 'titleHi', 'excerptEn', 'excerptHi'].map((f) => ({ [f]: { contains: needle, mode: 'insensitive' as const } })) } : {}),
    };
    const [total, rows] = await Promise.all([
      this.db.blogPost.count({ where }),
      this.db.blogPost.findMany({ where, include: { category: true }, orderBy: { publishedAt: 'desc' }, skip: (q.page - 1) * q.pageSize, take: q.pageSize }),
    ]);
    return paginate(rows.map((r: Row) => toApi(r)), total, q.page, q.pageSize);
  }
  async bySlug(slug: string) { const p = await this.db.blogPost.findFirst({ where: { slug, status: 'PUBLISHED' }, include: { category: true } }); if (!p) throw new NotFoundException('Post not found'); return p; }
  async related(slug: string, limit: number) {
    const base = await this.bySlug(slug);
    const rows = await this.db.blogPost.findMany({ where: { status: 'PUBLISHED', slug: { not: slug } }, include: { category: true }, orderBy: { publishedAt: 'desc' }, take: 20 });
    return rows.sort((a: Row, b: Row) => Number(b.categoryId === base.categoryId) - Number(a.categoryId === base.categoryId)).slice(0, limit).map((r: Row) => toApi(r));
  }
  categories() { return this.db.blogCategory.findMany({ orderBy: { nameEn: 'asc' } }); }
  private async catId(slug: string) { const c = await this.db.blogCategory.findUnique({ where: { slug } }); if (!c) throw new NotFoundException('Category not found'); return c.id; }
  async create(d: BlogPostDto) {
    const { categorySlug, ...rest } = d;
    return this.db.blogPost.create({ data: { ...rest, coverUrl: d.coverUrl || null, categoryId: await this.catId(categorySlug), publishedAt: d.status === 'PUBLISHED' ? new Date() : null }, include: { category: true } });
  }
  async update(id: string, d: UpdateBlogPostDto) {
    const cur = await this.db.blogPost.findUnique({ where: { id } }); if (!cur) throw new NotFoundException('Post not found');
    const { categorySlug, ...rest } = d;
    return this.db.blogPost.update({ where: { id }, include: { category: true }, data: { ...rest, ...(d.coverUrl !== undefined ? { coverUrl: d.coverUrl || null } : {}), ...(categorySlug ? { categoryId: await this.catId(categorySlug) } : {}), ...(d.status === 'PUBLISHED' && !cur.publishedAt ? { publishedAt: new Date() } : {}) } });
  }
  async remove(id: string) { try { await this.db.blogPost.delete({ where: { id } }); } catch { throw new NotFoundException('Post not found'); } }
}

@ApiTags('blog') @Controller()
export class BlogController {
  constructor(private readonly s: BlogService) {}
  @Public() @Get('blog-posts') list(@Query() q: BlogListQuery) { return this.s.list(q, true); }
  @Public() @Get('blog-posts/:slug') async one(@Param('slug') slug: string) { return toApi(await this.s.bySlug(slug)); }
  @Public() @Get('blog-posts/:slug/related') related(@Param('slug') slug: string, @Query() q: RelatedQuery) { return this.s.related(slug, q.limit); }
  @Public() @Get('blog-categories') async cats() { return (await this.s.categories()).map((c: BlogCategory) => ({ slug: c.slug, name: { en: c.nameEn, hi: c.nameHi } })); }
  @Roles('ADMIN', 'ADVOCATE') @Get('admin/blog-posts') adminList(@Query() q: BlogListQuery) { return this.s.list(q, false); }
  @Roles('ADMIN', 'ADVOCATE') @Post('admin/blog-posts') async create(@Body() d: BlogPostDto) { return toApi(await this.s.create(d)); }
  @Roles('ADMIN', 'ADVOCATE') @Patch('admin/blog-posts/:id') async update(@Param('id') id: string, @Body() d: UpdateBlogPostDto) { return toApi(await this.s.update(id, d)); }
  @Roles('ADMIN') @HttpCode(204) @Delete('admin/blog-posts/:id') async remove(@Param('id') id: string) { await this.s.remove(id); }
}

@Module({ controllers: [BlogController], providers: [BlogService], exports: [BlogService] })
export class BlogModule {}
