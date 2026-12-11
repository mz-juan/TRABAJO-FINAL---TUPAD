 
import { Router } from 'express';
import { getMyAppointments } from '../controllers/turno.controller';
import { authenticate } from '../middlewares/auth.middleware';

const turnoRoutes = Router();

turnoRoutes.get('/mis-turnos', authenticate, getMyAppointments);

export default turnoRoutes;
