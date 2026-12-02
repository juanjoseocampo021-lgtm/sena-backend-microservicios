import { AppError } from './errors.js';

/**
 * Traduce los códigos de error de PostgreSQL a respuestas HTTP.
 * Evita que el cliente reciba detalles internos de la base de datos.
 */
export function translateDbError(error, { operation = 'write' } = {}) {
  if (!error || !error.code) {
    return error;
  }

  switch (error.code) {
    case '23505':
      return new AppError(
        'El registro ya existe o viola una restricción de unicidad',
        409
      );

    case '23503':
      if (operation === 'delete') {
        return new AppError(
          'No se puede eliminar porque el registro tiene datos asociados',
          409
        );
      }

      return new AppError(
        'La referencia indicada no existe (persona o red social inválida)',
        400
      );

    case '23514':
    case '22P02':
    case '22007':
    case '22008':
      return new AppError(
        'Los datos enviados no son válidos para la base de datos',
        400
      );

    default:
      return error;
  }
}
