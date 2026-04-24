import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Request, Response } from 'express';
import { ApiErrorResponse } from '../interfaces';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);
  private readonly isDevelopment = process.env.NODE_ENV === 'development';

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const { statusCode, error, message } = this.resolveException(exception);

    const correlationId =
      (request as unknown as Record<string, unknown>).correlationId ?? 'unknown';

    this.logger.error(
      {
        correlationId,
        statusCode,
        error,
        message:
          exception instanceof Error ? exception.message : String(exception),
        stack: exception instanceof Error ? exception.stack : undefined,
        path: request.url,
        method: request.method,
      },
      `[${correlationId}] ${error}: ${exception instanceof Error ? exception.message : String(exception)}`,
    );

    const errorResponse: ApiErrorResponse = {
      statusCode,
      error,
      message: this.isDevelopment
        ? message
        : this.getGenericMessage(statusCode),
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    response.status(statusCode).json(errorResponse);
  }

  private resolveException(exception: unknown): {
    statusCode: number;
    error: string;
    message: string | string[];
  } {
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      const message =
        typeof exceptionResponse === 'object' &&
        exceptionResponse !== null &&
        'message' in exceptionResponse
          ? (exceptionResponse as Record<string, unknown>).message as
              | string
              | string[]
          : exception.message;

      return {
        statusCode: status,
        error: HttpStatus[status] ?? 'Error',
        message,
      };
    }

    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      return this.resolvePrismaError(exception);
    }

    if (exception instanceof Prisma.PrismaClientValidationError) {
      return {
        statusCode: HttpStatus.BAD_REQUEST,
        error: 'Bad Request',
        message: 'Invalid data provided.',
      };
    }

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'Internal Server Error',
      message:
        exception instanceof Error
          ? exception.message
          : 'An unexpected error occurred.',
    };
  }

  private resolvePrismaError(
    error: Prisma.PrismaClientKnownRequestError,
  ): { statusCode: number; error: string; message: string } {
    switch (error.code) {
      case 'P2002':
        return {
          statusCode: HttpStatus.CONFLICT,
          error: 'Conflict',
          message: `A record with this value already exists.`,
        };
      case 'P2025':
        return {
          statusCode: HttpStatus.NOT_FOUND,
          error: 'Not Found',
          message: 'The requested record was not found.',
        };
      case 'P2003':
        return {
          statusCode: HttpStatus.BAD_REQUEST,
          error: 'Bad Request',
          message: 'Invalid reference — related record does not exist.',
        };
      default:
        return {
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Internal Server Error',
          message: 'A database error occurred.',
        };
    }
  }

  private getGenericMessage(statusCode: number): string {
    switch (statusCode) {
      case HttpStatus.BAD_REQUEST:
        return 'Invalid request.';
      case HttpStatus.UNAUTHORIZED:
        return 'Authentication required.';
      case HttpStatus.FORBIDDEN:
        return 'Access denied.';
      case HttpStatus.NOT_FOUND:
        return 'Resource not found.';
      case HttpStatus.CONFLICT:
        return 'Resource conflict.';
      default:
        return 'An unexpected error occurred.';
    }
  }
}
