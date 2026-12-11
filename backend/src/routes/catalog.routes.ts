import { Router } from 'express';
import { getCoberturas, getEspecialidades } from '../controllers/catalog.controller';

const catalogRoutes = Router();

catalogRoutes.get('/especialidades', getEspecialidades);
catalogRoutes.get('/coberturas', getCoberturas);

export default catalogRoutes;
