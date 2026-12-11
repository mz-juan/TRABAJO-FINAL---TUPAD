 
import { Router } from 'express';
import authRoutes from './auth.routes';
import catalogRoutes from './catalog.routes';
import turnoRoutes from './turno.routes';

const apiRoutes = Router();

apiRoutes.use('/auth', authRoutes);
apiRoutes.use('/', catalogRoutes);
apiRoutes.use('/turnos', turnoRoutes);

export default apiRoutes;
