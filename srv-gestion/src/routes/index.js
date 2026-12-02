import { Router } from 'express';

import { verifyToken } from '../middlewares/auth.middleware.js';
import personasRoutes from './personas.routes.js';
import telefonosRoutes from './telefonos.routes.js';
import redesSocialesRoutes from './redesSociales.routes.js';
import perfilesSocialesRoutes from './perfilesSociales.routes.js';

const router = Router();

// Todas las rutas de datos exigen un JWT válido.
router.use(verifyToken);

router.use('/usuarios', personasRoutes);
router.use('/telefonos', telefonosRoutes);
router.use('/redes-sociales', redesSocialesRoutes);
router.use('/perfiles-sociales', perfilesSocialesRoutes);

export default router;
