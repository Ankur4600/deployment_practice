import { BadRequestException, Controller, Get, Module, NotFoundException, Param, Post, Res, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { randomUUID } from 'crypto';
import type { Response } from 'express';
import { promises as fs } from 'fs';
import { join, resolve } from 'path';
import { Public, Roles } from '../auth/roles';

const MAX_BYTES = 5 * 1024 * 1024;
const NAME_RE = /^[0-9a-f-]{36}\.(jpg|png|webp)$/;

/** Decides the type from the file's real bytes, never from its name or the client-sent mimetype. SVG is deliberately NOT allowed (script risk). */
function sniff(b: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b.length > 12 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (b.length > 12 && b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP') return 'webp';
  return null;
}

/** PUBLIC site images only (logo, hero, covers). Private legal documents use a separate private-storage flow (batch B3). */
@ApiTags('uploads') @Controller()
export class UploadsController {
  private readonly dir = resolve(process.env.UPLOAD_DIR ?? 'uploads');

  @Roles('ADMIN', 'ADVOCATE') @Throttle({ default: { limit: 30, ttl: 60000 } }) @Post('admin/uploads/image')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_BYTES, files: 1 } }))
  async upload(@UploadedFile() file?: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file uploaded (field name must be "file")');
    const ext = sniff(file.buffer);
    if (!ext) throw new BadRequestException('Only JPG, PNG or WebP images are allowed');
    await fs.mkdir(this.dir, { recursive: true });
    const name = `${randomUUID()}.${ext}`;
    await fs.writeFile(join(this.dir, name), file.buffer, { flag: 'wx' });
    return { url: `/uploads/${name}`, sizeBytes: file.size };
  }

  @Public() @Get('uploads/:name')
  get(@Param('name') name: string, @Res() res: Response) {
    if (!NAME_RE.test(name)) throw new NotFoundException('File not found'); // also blocks path traversal
    res.sendFile(join(this.dir, name), { headers: { 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } }, (err) => {
      if (err && !res.headersSent) res.status(404).json({ statusCode: 404, error: 'Not Found', message: 'File not found' });
    });
  }
}

@Module({ controllers: [UploadsController] })
export class UploadsModule {}
