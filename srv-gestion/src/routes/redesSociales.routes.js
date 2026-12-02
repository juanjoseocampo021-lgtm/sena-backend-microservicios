import { Router } from 'express';

import {
  listRedesSociales,
  createRedSocial,
  updateRedSocial,
  deleteRedSocial
} from '../controllers/redSocial.controller.js';

const router = Router();

router.get('/', listRedesSociales);
router.post('/', createRedSocial);
router.put('/:id', updateRedSocial);
router.delete('/:id', deleteRedSocial);

export default router;
