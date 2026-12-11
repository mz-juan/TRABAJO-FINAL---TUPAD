import type { RequestHandler } from 'express';
import { listCoberturas, listEspecialidades } from '../services/catalog.service';

export const getEspecialidades: RequestHandler = async (_request, response, next) => {
  try {
    response.status(200).json({ data: await listEspecialidades() });
  } catch (error: unknown) {
    next(error);
  }
};

export const getCoberturas: RequestHandler = async (_request, response, next) => {
  try {
    response.status(200).json({ data: await listCoberturas() });
  } catch (error: unknown) {
    next(error);
  }
};
