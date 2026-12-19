import { BadRequestException } from '@nestjs/common';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class PageQueryDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page: number = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) pageSize: number = 20;
  @IsOptional() @IsString() @MaxLength(100) q?: string;
}

export const paginate = <T>(items: T[], total: number, page: number, pageSize: number) =>
  ({ items, page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) });

/** Accepts 10-digit Indian mobiles with optional +91 / spaces / dashes; stores E.164 (+91XXXXXXXXXX). */
export function toE164(input: string): string {
  const digits = input.replace(/[\s-]/g, '');
  const m = /^(?:\+91)?([6-9]\d{9})$/.exec(digits);
  if (!m) throw new BadRequestException('Invalid phone number');
  return `+91${m[1]}`;
}

/** Only images uploaded through POST /admin/uploads/image are accepted as site pictures. */
export const UPLOAD_RE = /^\/uploads\/[0-9a-f-]{36}\.(jpg|png|webp)$/;

export const POLICY_VERSION = '2026-01';
