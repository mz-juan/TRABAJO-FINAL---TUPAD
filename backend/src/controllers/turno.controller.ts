 
import type { RequestHandler } from 'express';
import { ApiError } from '../errors/api-error';
import { listPatientAppointments } from '../services/turno.service';

export const getMyAppointments: RequestHandler = async (request, response, next) => {
  try {
    if (!request.auth) {
      throw new ApiError(401, 'UNAUTHENTICATED', 'Iniciá sesión para continuar.');
    }

    response.status(200).json({
      data: await listPatientAppointments(request.auth.userId),
    });
  } catch (error: unknown) {
    next(error);
  }
};
