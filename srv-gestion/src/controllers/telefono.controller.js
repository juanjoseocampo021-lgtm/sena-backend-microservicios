import { asyncHandler } from '../utils/errors.js';
import * as telefonoService from '../services/telefono.service.js';

export const listTelefonos = asyncHandler(async (req, res) => {
  const data = await telefonoService.listTelefonos();

  return res.status(200).json({ status: 'OK', data });
});

export const listTelefonosByUsuario = asyncHandler(async (req, res) => {
  const data = await telefonoService.listTelefonosByUsuario(
    req.params.usuarioId
  );

  return res.status(200).json({ status: 'OK', data });
});

export const createTelefono = asyncHandler(async (req, res) => {
  const data = await telefonoService.createTelefono(req.body);

  return res.status(201).json({
    status: 'OK',
    message: 'Teléfono registrado correctamente',
    data
  });
});

export const updateTelefono = asyncHandler(async (req, res) => {
  const data = await telefonoService.updateTelefono(req.params.id, req.body);

  return res.status(200).json({
    status: 'OK',
    message: 'Teléfono actualizado correctamente',
    data
  });
});

export const deleteTelefono = asyncHandler(async (req, res) => {
  const data = await telefonoService.deleteTelefono(req.params.id);

  return res.status(200).json({
    status: 'OK',
    message: 'Teléfono eliminado correctamente',
    data
  });
});
