import { AppError } from '../utils/errors.js';
import { translateDbError } from '../utils/dbErrors.js';
import { PerfilSocial } from '../domain/perfilSocial.js';
import * as perfilModel from '../models/perfilSocial.model.js';
import * as personaModel from '../models/persona.model.js';
import * as redSocialModel from '../models/redSocial.model.js';
import {
  validateId,
  validatePerfilSocialInput
} from '../validation/validators.js';

function map(row) {
  return new PerfilSocial(row).toJSON();
}

export async function listPerfilesSociales() {
  const rows = await perfilModel.findAll();

  return rows.map(map);
}

export async function listPerfilesByUsuario(usuarioIdRaw) {
  const usuarioId = validateId(usuarioIdRaw, 'usuarioId');
  const persona = await personaModel.findActiveById(usuarioId);

  if (!persona) {
    throw new AppError('La persona no existe o está inactiva', 404);
  }

  const rows = await perfilModel.findByUsuario(usuarioId);

  return rows.map(map);
}

export async function createPerfilSocial(input) {
  const data = validatePerfilSocialInput(input);

  const persona = await personaModel.findActiveById(data.usuarioId);

  if (!persona) {
    throw new AppError('Datos inválidos', 400, [
      { campo: 'usuario_id', mensaje: 'La persona no existe o está inactiva' }
    ]);
  }

  const red = await redSocialModel.findById(data.redSocialId);

  if (!red) {
    throw new AppError('Datos inválidos', 400, [
      { campo: 'red_social_id', mensaje: 'La red social no existe' }
    ]);
  }

  const existing = await perfilModel.findOne(data.redSocialId, data.usuarioId);

  if (existing) {
    throw new AppError(
      'La persona ya tiene un perfil en esa red social',
      409
    );
  }

  try {
    await perfilModel.create(data);
    const row = await perfilModel.findOne(data.redSocialId, data.usuarioId);

    return map(row);
  } catch (error) {
    throw translateDbError(error);
  }
}

export async function updatePerfilSocial(
  redSocialIdRaw,
  usuarioIdRaw,
  input
) {
  const redSocialId = validateId(redSocialIdRaw, 'redSocialId');
  const usuarioId = validateId(usuarioIdRaw, 'usuarioId');

  const current = await perfilModel.findOne(redSocialId, usuarioId);

  if (!current) {
    throw new AppError('Perfil social no encontrado', 404);
  }

  const partial = validatePerfilSocialInput(input, { partial: true });
  const urlPerfil = partial.urlPerfil ?? current.url_perfil;

  try {
    const row = await perfilModel.update(redSocialId, usuarioId, { urlPerfil });

    if (!row) {
      throw new AppError('Perfil social no encontrado', 404);
    }

    const updated = await perfilModel.findOne(redSocialId, usuarioId);

    return map(updated);
  } catch (error) {
    throw translateDbError(error);
  }
}

export async function deletePerfilSocial(redSocialIdRaw, usuarioIdRaw) {
  const redSocialId = validateId(redSocialIdRaw, 'redSocialId');
  const usuarioId = validateId(usuarioIdRaw, 'usuarioId');

  const row = await perfilModel.remove(redSocialId, usuarioId);

  if (!row) {
    throw new AppError('Perfil social no encontrado', 404);
  }

  return {
    redSocialId,
    usuarioId,
    message: 'Perfil social eliminado'
  };
}
