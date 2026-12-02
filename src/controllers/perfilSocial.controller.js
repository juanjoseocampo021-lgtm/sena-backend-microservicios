import { asyncHandler } from '../utils/errors.js';
import * as perfilSocialService from '../services/perfilSocial.service.js';

export const listPerfilesSociales = asyncHandler(async (req, res) => {
  const data = await perfilSocialService.listPerfilesSociales();

  return res.status(200).json({ status: 'OK', data });
});

export const listPerfilesByUsuario = asyncHandler(async (req, res) => {
  const data = await perfilSocialService.listPerfilesByUsuario(
    req.params.usuarioId
  );

  return res.status(200).json({ status: 'OK', data });
});

export const createPerfilSocial = asyncHandler(async (req, res) => {
  const data = await perfilSocialService.createPerfilSocial(req.body);

  return res.status(201).json({
    status: 'OK',
    message: 'Perfil social registrado correctamente',
    data
  });
});

export const updatePerfilSocial = asyncHandler(async (req, res) => {
  const data = await perfilSocialService.updatePerfilSocial(
    req.params.redSocialId,
    req.params.usuarioId,
    req.body
  );

  return res.status(200).json({
    status: 'OK',
    message: 'Perfil social actualizado correctamente',
    data
  });
});

export const deletePerfilSocial = asyncHandler(async (req, res) => {
  const data = await perfilSocialService.deletePerfilSocial(
    req.params.redSocialId,
    req.params.usuarioId
  );

  return res.status(200).json({
    status: 'OK',
    message: 'Perfil social eliminado correctamente',
    data
  });
});
