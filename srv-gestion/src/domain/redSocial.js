import { AppError } from '../utils/errors.js';

export class RedSocial {
  #id;
  #nombre;

  constructor(row = {}) {
    this.#id = row.id_red_social !== undefined ? Number(row.id_red_social) : null;
    this.#nombre = row.nombre;
  }

  get id() {
    return this.#id;
  }

  get nombre() {
    return this.#nombre;
  }

  set nombre(value) {
    const text = typeof value === 'string' ? value.trim() : '';

    if (text.length < 1 || text.length > 60) {
      throw new AppError(
        'El nombre de la red social es obligatorio (máximo 60)',
        400
      );
    }

    this.#nombre = text;
  }

  toJSON() {
    return {
      id: this.#id,
      nombre: this.#nombre
    };
  }
}
