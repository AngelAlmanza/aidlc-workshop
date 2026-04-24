import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { Request, Response } from 'express';

const REDACTED_FIELDS = new Set([
  'password',
  'passwordHash',
  'newPassword',
  'currentPassword',
  'token',
  'sessionToken',
  'authorization',
]);

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const correlationId =
      (request as unknown as Record<string, unknown>).correlationId ?? 'unknown';
    const { method, url } = request;
    const startTime = Date.now();

    this.logger.log({
      correlationId,
      method,
      url,
      body: this.redactSensitiveFields(request.body),
      event: 'request_start',
    });

    return next.handle().pipe(
      tap({
        next: () => {
          const response = context.switchToHttp().getResponse<Response>();
          const duration = Date.now() - startTime;

          this.logger.log({
            correlationId,
            method,
            url,
            statusCode: response.statusCode,
            duration,
            event: 'request_end',
          });
        },
        error: (error: Error) => {
          const duration = Date.now() - startTime;

          this.logger.error({
            correlationId,
            method,
            url,
            duration,
            error: error.message,
            event: 'request_error',
          });
        },
      }),
    );
  }

  private redactSensitiveFields(
    body: Record<string, unknown> | undefined,
  ): Record<string, unknown> | undefined {
    if (!body || typeof body !== 'object') return body;

    const redacted: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(body)) {
      redacted[key] = REDACTED_FIELDS.has(key) ? '[REDACTED]' : value;
    }
    return redacted;
  }
}
