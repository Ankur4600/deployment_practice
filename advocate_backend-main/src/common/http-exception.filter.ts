import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Response } from 'express';

/** Emits the ApiErrorBody shape the frontend declares: { statusCode, error, message, details? } */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly log = new Logger('Exceptions');
  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    if (exception instanceof HttpException) {
      const status = exception.getStatus(); const r = exception.getResponse();
      const obj = typeof r === 'string' ? { message: r } : (r as { message?: string | string[]; error?: string });
      const msgs = Array.isArray(obj.message) ? obj.message : undefined;
      return res.status(status).json({ statusCode: status, error: obj.error ?? HttpStatus[status] ?? 'Error', message: msgs ? 'Validation failed' : (obj.message ?? exception.message), ...(msgs ? { details: { _: msgs } } : {}) });
    }
    this.log.error(exception instanceof Error ? exception.stack : String(exception));
    return res.status(500).json({ statusCode: 500, error: 'Internal Server Error', message: 'Something went wrong.' });
  }
}
