import { AppError } from '../utils/errors.js';

export const TIPOS_TELEFONO = ['Celular', 'Fijo', 'Trabajo', 'Otro'];

/**
 * Entidad de dominio Teléfono con encapsulamiento y validación en
 * setters. El tipo siempre pertenece a la lista permitida.
 */
export class Telefono {
  #id;
  #usuarioId;
  #numero;
  #tipo;
  #activo;

  constructor(row = {}) {
    this.#id = row.id_telefono !== undefined ? Number(row.id_telefono) : null;
    this.#usuarioId = Number(row.usuario_id ?? row.usuarioId);
    this.#numero = row.numero;
    this.#tipo = row.tipo;
    this.#activo = row.activo ?? true;
  }

  get id() {
    return this.#id;
  }

  get usuarioId() {
    return this.#usuarioId;
  }

  get numero() {
    return this.#numero;
  }

  set numero(value) {
    const text = typeof value === 'string' ? value.trim() : '';

    if (!/^\+?\d{7,15}$/.test(text)) {
      throw new AppError(
        'El teléfono debe tener entre 7 y 15 dígitos (admite + inicial)',
        400
      );
    }

    this.#numero = text;
  }

  get tipo() {
    return this.#tipo;
  }

  set tipo(value) {
    if (!TIPOS_TELEFONO.includes(value)) {
      throw new AppError(
        `El tipo debe ser uno de: ${TIPOS_TELEFONO.join(', ')}`,
        400
      );
    }

    this.#tipo = value;
  }

  get activo() {
    return this.#activo;
  }

  set activo(value) {
    this.#activo = Boolean(value);
  }

  toJSON() {
    return {
      id: this.#id,
      usuarioId: this.#usuarioId,
      numero: this.#numero,
      tipo: this.#tipo,
      activo: this.#activo
    };
  }
}
