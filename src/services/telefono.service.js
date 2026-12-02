import { AppError } from '../utils/errors.js';
import { translateDbError } from '../utils/dbErrors.js';
import { Telefono } from '../domain/telefono.js';
import * as telefonoModel from '../models/telefono.model.js';
import * as personaModel from '../models/persona.model.js';
import { validateId, validateTelefonoInput } from '../validation/validators.js';

function map(row) {
  return new Telefono(row).toJSON();
}

export async function listTelefonos() {
  const rows = await telefonoModel.findAllFromActiveUsers();

  return rows.map(map);
}

export async function listTelefonosByUsuario(usuarioIdRaw) {
  const usuarioId = validateId(usuarioIdRaw, 'usuarioId');
  const persona = await personaModel.findActiveById(usuarioId);

  if (!persona) {
    throw new AppError('La persona no existe o está inactiva', 404);
  }

  const rows = await telefonoModel.findByUsuario(usuarioId);

  return rows.map(map);
}

export async function createTelefono(input) {
  const data = validateTelefonoInput(input);
  const persona = await personaModel.findActiveById(data.usuarioId);

  if (!persona) {
    throw new AppError('Datos inválidos', 400, [
      { campo: 'usuario_id', mensaje: 'La persona no existe o está inactiva' }
    ]);
  }

  try {
    const row = await telefonoModel.create(data);

    return map(row);
  } catch (error) {
    throw translateDbError(error);
  }
}

export async function updateTelefono(idRaw, input) {
  const id = validateId(idRaw);
  const current = await telefonoModel.findById(id);

  if (!current) {
    throw new AppError('Teléfono no encontrado', 404);
  }

  const partial = validateTelefonoInput(input, { partial: true });

  const merged = {
    numero: partial.numero ?? current.numero,
    tipo: partial.tipo ?? current.tipo,
    activo: partial.activo ?? current.activo
  };

  try {
    const row = await telefonoModel.update(id, merged);

    if (!row) {
      throw new AppError('Teléfono no encontrado', 404);
    }

    return map(row);
  } catch (error) {
    throw translateDbError(error);
  }
}

export async function deleteTelefono(idRaw) {
  const id = validateId(idRaw);
  const row = await telefonoModel.remove(id);

  if (!row) {
    throw new AppError('Teléfono no encontrado', 404);
  }

  return { id, message: 'Teléfono eliminado' };
}
