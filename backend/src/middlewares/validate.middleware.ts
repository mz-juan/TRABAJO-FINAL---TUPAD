import type { RequestHandler } from 'express';
import { z } from 'zod';
import { ApiError, type ApiErrorDetail } from '../errors/api-error';

type RequestPart = 'body' | 'params' | 'query';
type ValidationSchemas = Partial<Record<RequestPart, z.ZodTypeAny>>;

export interface ValidatedRequest {
  body?: unknown;
  params?: unknown;
  query?: unknown;
}

export function validateRequest(schemas: ValidationSchemas): RequestHandler {
  return (request, response, next) => {
    const source: Record<RequestPart, unknown> = {
      body: request.body,
      params: request.params,
      query: request.query,
    };
    const validated: ValidatedRequest = {};
    const details: ApiErrorDetail[] = [];

    for (const part of Object.keys(schemas) as RequestPart[]) {
      const schema = schemas[part];
      if (!schema) {
        continue;
      }

      const result = schema.safeParse(source[part]);
      if (result.success) {
        validated[part] = result.data;
        if (part === 'body') {
          request.body = result.data;
        }
        continue;
      }

      for (const issue of result.error.issues) {
        const path = issue.path.map(String).join('.');
        details.push({
          field: path ? `${part}.${path}` : part,
          message: issue.message,
        });
      }
    }

    if (details.length > 0) {
      next(
        new ApiError(
          422,
          'VALIDATION_ERROR',
          'Revisá los datos enviados.',
          details,
        ),
      );
      return;
    }

    response.locals.validatedRequest = validated;
    next();
  };
}
