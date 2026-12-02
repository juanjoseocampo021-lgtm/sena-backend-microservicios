import { Router } from 'express';

import {
  listTelefonos,
  listTelefonosByUsuario,
  createTelefono,
  updateTelefono,
  deleteTelefono
} from '../controllers/telefono.controller.js';

const router = Router();

router.get('/', listTelefonos);
router.get('/usuario/:usuarioId', listTelefonosByUsuario);
router.post('/', createTelefono);
router.put('/:id', updateTelefono);
router.delete('/:id', deleteTelefono);

export default router;
