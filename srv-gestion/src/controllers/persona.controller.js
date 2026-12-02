import { asyncHandler } from '../utils/errors.js';
import * as personaService from '../services/persona.service.js';

export const listPersonas = asyncHandler(async (req, res) => {
  const data = await personaService.listPersonas();

  return res.status(200).json({ status: 'OK', data });
});

export const listPersonasCompletas = asyncHandler(async (req, res) => {
  const data = await personaService.listPersonasCompletas();

  return res.status(200).json({ status: 'OK', data });
});

export const getPersona = asyncHandler(async (req, res) => {
  const data = await personaService.getPersona(req.params.id);

  return res.status(200).json({ status: 'OK', data });
});

export const createPersona = asyncHandler(async (req, res) => {
  const data = await personaService.createPersona(req.body);

  return res.status(201).json({
    status: 'OK',
    message: 'Persona registrada correctamente',
    data
  });
});

export const updatePersona = asyncHandler(async (req, res) => {
  const data = await personaService.updatePersona(req.params.id, req.body);

  return res.status(200).json({
    status: 'OK',
    message: 'Persona actualizada correctamente',
    data
  });
});

export const deletePersona = asyncHandler(async (req, res) => {
  const data = await personaService.deletePersona(req.params.id);

  return res.status(200).json({
    status: 'OK',
    message: 'Persona eliminada mediante borrado lógico',
    data
  });
});
