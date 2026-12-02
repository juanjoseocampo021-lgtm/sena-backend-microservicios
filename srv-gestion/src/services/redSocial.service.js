import { AppError } from '../utils/errors.js';
import { translateDbError } from '../utils/dbErrors.js';
import { RedSocial } from '../domain/redSocial.js';
import * as redSocialModel from '../models/redSocial.model.js';
import { validateId, validateRedSocialInput } from '../validation/validators.js';

function map(row) {
  return new RedSocial(row).toJSON();
}

export async function listRedesSociales() {
  const rows = await redSocialModel.findAll();

  return rows.map(map);
}

export async function createRedSocial(input) {
  const data = validateRedSocialInput(input);

  try {
    const row = await redSocialModel.create(data);

    return map(row);
  } catch (error) {
    throw translateDbError(error);
  }
}

export async function updateRedSocial(idRaw, input) {
  const id = validateId(idRaw);
  const current = await redSocialModel.findById(id);

  if (!current) {
    throw new AppError('Red social no encontrada', 404);
  }

  const partial = validateRedSocialInput(input, { partial: true });
  const nombre = partial.nombre ?? current.nombre;

  try {
    const row = await redSocialModel.update(id, { nombre });

    if (!row) {
      throw new AppError('Red social no encontrada', 404);
    }

    return map(row);
  } catch (error) {
    throw translateDbError(error);
  }
}

export async function deleteRedSocial(idRaw) {
  const id = validateId(idRaw);
  const current = await redSocialModel.findById(id);

  if (!current) {
    throw new AppError('Red social no encontrada', 404);
  }

  const total = await redSocialModel.countProfiles(id);

  if (total > 0) {
    throw new AppError(
      'No se puede eliminar una red social que tiene perfiles asociados',
      409,
      [{ campo: 'id', mensaje: `Perfiles asociados: ${total}` }]
    );
  }

  try {
    const row = await redSocialModel.remove(id);

    if (!row) {
      throw new AppError('Red social no encontrada', 404);
    }

    return { id, message: 'Red social eliminada' };
  } catch (error) {
    throw translateDbError(error, { operation: 'delete' });
  }
}
