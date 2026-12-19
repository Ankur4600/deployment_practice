import { BadRequestException, Body, Controller, ForbiddenException, Get, Injectable, Logger, Module, NotFoundException, Param, ParseUUIDPipe, Post, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { DeleteObjectCommand, GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { IsInt, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import { createHash, randomUUID, timingSafeEqual } from 'crypto';
import { CurrentUser, JwtUser, Public, Roles } from '../auth/roles';
import { ALLOWED, MAX_BYTES, MAX_FILES } from '../common/upload-limits';
import { PrismaService } from '../prisma/prisma.service';

const sha = (s: string) => createHash('sha256').update(s).digest();

/** S3-compatible private storage (MinIO on your own server). Bucket must stay PRIVATE: files are only ever reachable via short-lived signed URLs. */
@Injectable()
export class StorageService {
  private clients?: { internal: S3Client; signer: S3Client; bucket: string };
  constructor(private readonly cfg: ConfigService) {}
  private c() {
    if (this.clients) return this.clients;
    const endpoint = this.cfg.get<string>('S3_ENDPOINT'); const accessKeyId = this.cfg.get<string>('S3_ACCESS_KEY'); const secretAccessKey = this.cfg.get<string>('S3_SECRET_KEY'); const bucket = this.cfg.get<string>('S3_BUCKET');
    if (!endpoint || !accessKeyId || !secretAccessKey || !bucket) throw new ServiceUnavailableException('File storage is not configured');
    const base = { region: this.cfg.get<string>('S3_REGION') ?? 'us-east-1', forcePathStyle: (this.cfg.get<string>('S3_FORCE_PATH_STYLE') ?? 'true') === 'true', credentials: { accessKeyId, secretAccessKey },
      // Newer SDKs add checksum parameters to presigned URLs that Cloudflare R2 / other S3-compatible stores can reject from browsers.
      requestChecksumCalculation: 'WHEN_REQUIRED' as const, responseChecksumValidation: 'WHEN_REQUIRED' as const };
    // The browser must reach the URL we sign, which may differ from the address the API itself uses (e.g. inside Docker).
    return (this.clients = { internal: new S3Client({ ...base, endpoint }), signer: new S3Client({ ...base, endpoint: this.cfg.get<string>('S3_PUBLIC_ENDPOINT') ?? endpoint }), bucket });
  }
  presignPut(key: string, contentType: string) { const { signer, bucket } = this.c(); return getSignedUrl(signer, new PutObjectCommand({ Bucket: bucket, Key: key, ContentType: contentType }), { expiresIn: 600 }); }
  presignGet(key: string, filename: string) {
    const { signer, bucket } = this.c();
    return getSignedUrl(signer, new GetObjectCommand({ Bucket: bucket, Key: key, ResponseContentDisposition: `attachment; filename*=UTF-8''${encodeURIComponent(filename)}` }), { expiresIn: 300 });
  }
  async head(key: string): Promise<{ size: number } | null> {
    const { internal, bucket } = this.c();
    try { const r = await internal.send(new HeadObjectCommand({ Bucket: bucket, Key: key })); return { size: r.ContentLength ?? 0 }; } catch { return null; }
  }
  async firstBytes(key: string): Promise<Buffer> {
    const { internal, bucket } = this.c();
    const r = await internal.send(new GetObjectCommand({ Bucket: bucket, Key: key, Range: 'bytes=0-15' }));
    return Buffer.from((await r.Body?.transformToByteArray()) ?? []);
  }
  async remove(key: string) { const { internal, bucket } = this.c(); await internal.send(new DeleteObjectCommand({ Bucket: bucket, Key: key })).catch(() => undefined); }
}

export class UploadUrlDto {
  @IsString() @MinLength(20) @MaxLength(100) uploadToken!: string;
  @IsString() @MinLength(1) @MaxLength(200) fileName!: string;
  @IsString() @MaxLength(150) mimeType!: string;
  @IsInt() @Min(1) @Max(MAX_BYTES) sizeBytes!: number;
}
export class CompleteDto { @IsString() @MinLength(20) @MaxLength(100) uploadToken!: string; }

@Injectable()
export class FilesService {
  private readonly log = new Logger(FilesService.name);
  constructor(private readonly db: PrismaService, private readonly storage: StorageService) {}

  /** The visitor is anonymous, so the one-time token returned when the query was created is the proof they own this query. */
  private async authorize(queryId: string, token: string) {
    const q = await this.db.legalQuery.findUnique({ where: { id: queryId } });
    const given = sha(token); const stored = q?.uploadTokenHash ? Buffer.from(q.uploadTokenHash, 'hex') : null;
    if (!q || !stored || stored.length !== given.length || !timingSafeEqual(stored, given) || !q.uploadTokenExpiresAt || q.uploadTokenExpiresAt < new Date()) throw new ForbiddenException('Upload not allowed or expired');
    return q;
  }

  async createUploadUrl(queryId: string, d: UploadUrlDto) {
    await this.authorize(queryId, d.uploadToken);
    const type = ALLOWED[d.mimeType]; if (!type) throw new BadRequestException('File type not allowed');
    if ((await this.db.fileObject.count({ where: { queryId } })) >= MAX_FILES) throw new BadRequestException(`At most ${MAX_FILES} files per query`);
    const key = `queries/${queryId}/${randomUUID()}.${type.ext}`;
    const safeName = d.fileName.replace(/[^\w.\- ()]/g, '_').slice(0, 120);
    const f = await this.db.fileObject.create({ data: { queryId, storageKey: key, originalName: safeName, mimeType: d.mimeType, sizeBytes: d.sizeBytes } });
    return { fileId: f.id, uploadUrl: await this.storage.presignPut(key, d.mimeType), method: 'PUT' as const, headers: { 'Content-Type': d.mimeType }, expiresInSeconds: 600 };
  }

  /** Never trust the client: re-check real size and real file signature in storage, and delete anything that does not match. */
  async complete(queryId: string, fileId: string, token: string) {
    await this.authorize(queryId, token);
    const f = await this.db.fileObject.findFirst({ where: { id: fileId, queryId } }); if (!f) throw new NotFoundException('File not found');
    const reject = async (msg: string) => { await this.storage.remove(f.storageKey); await this.db.fileObject.delete({ where: { id: f.id } }); throw new BadRequestException(msg); };
    const head = await this.storage.head(f.storageKey); if (!head) throw new BadRequestException('File was not uploaded');
    if (head.size > MAX_BYTES || head.size !== f.sizeBytes) return reject('File size does not match what was declared');
    if (!ALLOWED[f.mimeType]?.magic(await this.storage.firstBytes(f.storageKey))) return reject('File content does not match its type');
    await this.db.fileObject.update({ where: { id: f.id }, data: { uploaded: true } });
    return { id: f.id, uploaded: true };
  }

  async downloadUrl(fileId: string, userId: string) {
    const f = await this.db.fileObject.findUnique({ where: { id: fileId } }); if (!f || !f.uploaded) throw new NotFoundException('File not found');
    this.log.log(`audit: user ${userId} requested download of file ${f.id}`);
    return { url: await this.storage.presignGet(f.storageKey, f.originalName), expiresInSeconds: 300 };
  }
}

@ApiTags('files') @Controller()
export class FilesController {
  constructor(private readonly s: FilesService) {}
  @Public() @Throttle({ default: { limit: 15, ttl: 60000 } }) @Post('legal-queries/:id/files/upload-url') uploadUrl(@Param('id', ParseUUIDPipe) id: string, @Body() d: UploadUrlDto) { return this.s.createUploadUrl(id, d); }
  @Public() @Throttle({ default: { limit: 15, ttl: 60000 } }) @Post('legal-queries/:id/files/:fileId/complete') complete(@Param('id', ParseUUIDPipe) id: string, @Param('fileId', ParseUUIDPipe) fileId: string, @Body() d: CompleteDto) { return this.s.complete(id, fileId, d.uploadToken); }
  @Roles('ADMIN', 'ADVOCATE') @Throttle({ default: { limit: 60, ttl: 60000 } }) @Get('admin/files/:id/download-url') download(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() u: JwtUser) { return this.s.downloadUrl(id, u.sub); }
}

@Module({ controllers: [FilesController], providers: [FilesService, StorageService] })
export class FilesModule {}
