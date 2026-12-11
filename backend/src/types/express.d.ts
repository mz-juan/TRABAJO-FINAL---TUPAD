import type { ValidatedRequest } from '../middlewares/validate.middleware';

declare global {
  namespace Express {
    interface Request {
      auth?: {
        userId: number;
      };
    }

    interface Locals {
      validatedRequest?: ValidatedRequest;
    }
  }
}

export {};
