import { Router } from 'express';

import { getPersonasReport } from '../controllers/reporte.controller.js';
import { verifyToken } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/personas', verifyToken, getPersonasReport);

export default router;
