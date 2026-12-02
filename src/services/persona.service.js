import { AppError } from '../utils/errors.js';
import { translateDbError } from '../utils/dbErrors.js';
import { toISODate } from '../utils/date.js';
import { Persona } from '../domain/persona.js';
import { Telefono } from '../domain/telefono.js';
import { PerfilSocial } from '../domain/perfilSocial.js';
import * as personaModel from '../models/persona.model.js';
import { validateId, validatePersonaInput } from '../validation/validators.js';

function mapTelefono(row) {
  return new Telefono(row).toJSON();
}

function mapPerfil(row) {
  return new PerfilSocial(row).toJSON();
}

function mapPersona(row) {
  const persona = new Persona(row);

  persona.setTelefonos((row.telefonos || []).map(mapTelefono));
  persona.setPerfiles((row.perfiles || []).map(mapPerfil));

  return persona;
}

export async function listPersonas() {
  const rows = await personaModel.findAllActive();

  return rows.map((row) => mapPersona(row).toJSON());
}

export async function listPersonasCompletas() {
  const rows = await personaModel.findAllWithDetails();

  return rows.map((row) => mapPersona(row).toJSON());
}

export async function getPersona(idRaw) {
  const id = validateId(idRaw);
  const row = await personaModel.findWithDetails(id);

  if (!row) {
    throw new AppError('Persona no encontrada', 404);
  }

  return mapPersona(row).toJSON();
}

export async function createPersona(input) {
  const data = validatePersonaInput(input);
  const persona = Persona.fromInput(data);

  try {
    const row = await personaModel.create({
      nombres: persona.nombres,
      apellidos: persona.apellidos,
      fechaNacimiento: persona.fechaNacimiento,
      ciudad: persona.ciudad
    });

    return mapPersona(row).toJSON();
  } catch (error) {
    throw translateDbError(error);
  }
}

export async function updatePersona(idRaw, input) {
  const id = validateId(idRaw);
  const current = await personaModel.findActiveById(id);

  if (!current) {
    throw new AppError('Persona no encontrada', 404);
  }

  const partial = validatePersonaInput(input, { partial: true });

  const merged = {
    nombres: partial.nombres ?? current.nombres,
    apellidos: partial.apellidos ?? current.apellidos,
    fechaNacimiento:
      partial.fechaNacimiento ?? toISODate(current.fecha_nacimiento),
    ciudad: partial.ciudad ?? current.ciudad
  };

  try {
    const row = await personaModel.update(id, merged);

    if (!row) {
      throw new AppError('Persona no encontrada', 404);
    }

    return mapPersona(row).toJSON();
  } catch (error) {
    throw translateDbError(error);
  }
}

export async function deletePersona(idRaw) {
  const id = validateId(idRaw);
  const row = await personaModel.logicalDelete(id);

  if (!row) {
    throw new AppError('Persona no encontrada', 404);
  }

  return {
    id,
    estado: 0,
    message: 'Persona eliminada mediante borrado lógico'
  };
}
