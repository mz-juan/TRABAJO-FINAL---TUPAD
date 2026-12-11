 
import type { RequestHandler } from 'express';
import { ApiError } from '../errors/api-error';
import { getUserIdFromToken } from '../services/token.service';

export const authenticate: RequestHandler = (request, _response, next) => {
  const authorization = request.get('authorization');
  const match = authorization?.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    next(new ApiError(401, 'UNAUTHENTICATED', 'Iniciá sesión para continuar.'));
    return;
  }

  try {
    request.auth = { userId: getUserIdFromToken(match[1]) };
    next();
  } catch {
    next(new ApiError(401, 'UNAUTHENTICATED', 'La sesión no es válida o expiró.'));
  }
};
