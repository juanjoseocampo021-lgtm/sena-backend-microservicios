import { Router } from 'express';

import {
  listPerfilesSociales,
  listPerfilesByUsuario,
  createPerfilSocial,
  updatePerfilSocial,
  deletePerfilSocial
} from '../controllers/perfilSocial.controller.js';

const router = Router();

router.get('/', listPerfilesSociales);
router.get('/usuario/:usuarioId', listPerfilesByUsuario);
router.post('/', createPerfilSocial);
router.put('/:redSocialId/:usuarioId', updatePerfilSocial);
router.delete('/:redSocialId/:usuarioId', deletePerfilSocial);

export default router;
