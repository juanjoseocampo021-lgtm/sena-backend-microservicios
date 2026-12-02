import { Router } from 'express';

import {
  listPersonas,
  listPersonasCompletas,
  getPersona,
  createPersona,
  updatePersona,
  deletePersona
} from '../controllers/persona.controller.js';

const router = Router();

// /completo debe declararse antes que /:id para no confundirse con un id.
router.get('/completo', listPersonasCompletas);
router.get('/', listPersonas);
router.get('/:id', getPersona);
router.post('/', createPersona);
router.put('/:id', updatePersona);
router.delete('/:id', deletePersona);

export default router;
