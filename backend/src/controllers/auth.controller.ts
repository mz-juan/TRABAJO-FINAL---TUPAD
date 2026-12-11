 
import type { RequestHandler } from 'express';
import type { ParamsDictionary } from 'express-serve-static-core';
import { ApiError } from '../errors/api-error';
import {
  authenticateUser,
  getActiveUser,
  registerPatient as registerPatientService,
} from '../services/auth.service';
import { createAuthToken, tokenExpiresInSeconds } from '../services/token.service';
import type { LoginInput, RegisterPatientInput } from '../validation/auth.validation';

interface AuthResponse {
  data: {
    token: string;
    tokenType: 'Bearer';
    expiresIn: number;
    user: {
      id: number;
      email: string;
      rol: string;
      nombre: string | null;
      apellido: string | null;
    };
  };
}

export const registerPatient: RequestHandler<
  ParamsDictionary,
  AuthResponse,
  RegisterPatientInput
> = async (request, response, next) => {
  try {
    const user = await registerPatientService(request.body);
    response.status(201).json({
      data: {
        token: createAuthToken(user),
        tokenType: 'Bearer',
        expiresIn: tokenExpiresInSeconds,
        user,
      },
    });
  } catch (error: unknown) {
    next(error);
  }
};

export const login: RequestHandler<
  ParamsDictionary,
  AuthResponse,
  LoginInput
> = async (request, response, next) => {
  try {
    const user = await authenticateUser(request.body);
    response.status(200).json({
      data: {
        token: createAuthToken(user),
        tokenType: 'Bearer',
        expiresIn: tokenExpiresInSeconds,
        user,
      },
    });
  } catch (error: unknown) {
    next(error);
  }
};

export const currentUser: RequestHandler = async (request, response, next) => {
  try {
    if (!request.auth) {
      throw new ApiError(401, 'UNAUTHENTICATED', 'Iniciá sesión para continuar.');
    }
    const user = await getActiveUser(request.auth.userId);
    response.status(200).json({ data: { user } });
  } catch (error: unknown) {
    next(error);
  }
};
