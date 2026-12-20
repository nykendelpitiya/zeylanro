import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import type { ApiErrorResponse } from '@zeylanro/shared';
import { logger } from '../utils/logger';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: Record<string, string[] | undefined>;

  constructor(
    message: string,
    statusCode = 500,
    code = 'INTERNAL_ERROR',
    details?: Record<string, string[] | undefined>
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404, 'NOT_FOUND'));
}

interface PgErrorShape {
  code?: string;
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response<ApiErrorResponse>,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request payload',
        details: err.flatten().fieldErrors,
      },
    });
    return;
  }

  const pgErr = err as PgErrorShape | null;
  if (pgErr?.code === '23505') {
    res.status(409).json({
      success: false,
      error: {
        code: 'DUPLICATE_RECORD',
        message: 'A record with this unique value already exists.',
      },
    });
    return;
  }

  if (pgErr?.code === '23503') {
    res.status(400).json({
      success: false,
      error: {
        code: 'FOREIGN_KEY_VIOLATION',
        message: 'Referenced record does not exist or cannot be removed while in use.',
      },
    });
    return;
  }

  if (pgErr?.code === '22P02') {
    res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_INPUT_SYNTAX',
        message: 'Invalid identifier or field format.',
      },
    });
    return;
  }

  if (pgErr?.code === '23P01') {
    res.status(409).json({
      success: false,
      error: {
        code: 'SCHEDULE_CONFLICT',
        message: 'Resource is already assigned for overlapping dates.',
      },
    });
    return;
  }

  logger.error('Unhandled API Error', {
    method: req.method,
    path: req.originalUrl,
    message: err instanceof Error ? err.message : 'Unknown error',
  });

  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred.',
    },
  });
}
