 
import { Router } from 'express';
import { currentUser, login, registerPatient } from '../controllers/auth.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validateRequest } from '../middlewares/validate.middleware';
import { loginSchema, registerPatientSchema } from '../validation/auth.validation';

const authRoutes = Router();

authRoutes.post(
  '/register',
  validateRequest({ body: registerPatientSchema }),
  registerPatient,
);
authRoutes.post('/login', validateRequest({ body: loginSchema }), login);
authRoutes.get('/me', authenticate, currentUser);

export default authRoutes;
