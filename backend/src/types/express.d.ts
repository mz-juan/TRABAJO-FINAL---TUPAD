import type { ValidatedRequest } from '../middlewares/validate.middleware';

declare global {
  namespace Express {
    interface Locals {
      validatedRequest?: ValidatedRequest;
    }
  }
}

export {};
