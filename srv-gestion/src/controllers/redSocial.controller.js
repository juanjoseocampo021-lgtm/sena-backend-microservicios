import { asyncHandler } from '../utils/errors.js';
import * as redSocialService from '../services/redSocial.service.js';

export const listRedesSociales = asyncHandler(async (req, res) => {
  const data = await redSocialService.listRedesSociales();

  return res.status(200).json({ status: 'OK', data });
});

export const createRedSocial = asyncHandler(async (req, res) => {
  const data = await redSocialService.createRedSocial(req.body);

  return res.status(201).json({
    status: 'OK',
    message: 'Red social registrada correctamente',
    data
  });
});

export const updateRedSocial = asyncHandler(async (req, res) => {
  const data = await redSocialService.updateRedSocial(req.params.id, req.body);

  return res.status(200).json({
    status: 'OK',
    message: 'Red social actualizada correctamente',
    data
  });
});

export const deleteRedSocial = asyncHandler(async (req, res) => {
  const data = await redSocialService.deleteRedSocial(req.params.id);

  return res.status(200).json({
    status: 'OK',
    message: 'Red social eliminada correctamente',
    data
  });
});
