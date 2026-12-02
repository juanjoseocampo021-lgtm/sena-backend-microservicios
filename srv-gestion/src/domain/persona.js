import { AppError } from '../utils/errors.js';
import { calculateAge, toISODate } from '../utils/date.js';

/**
 * Entidad de dominio Persona. Usa campos privados (#) y getters/setters
 * que validan. La edad y el nombre completo se calculan en el servidor
 * y nunca se toman de lo que envíe el cliente.
 */
export class Persona {
  #id;
  #nombres;
  #apellidos;
  #fechaNacimiento;
  #ciudad;
  #estado;
  #createdAt;
  #telefonos;
  #perfiles;

  constructor(row = {}) {
    this.#id = Number(row.id_usuario ?? row.id);
    this.#nombres = row.nombres;
    this.#apellidos = row.apellidos;
    this.#fechaNacimiento = toISODate(
      row.fecha_nacimiento ?? row.fechaNacimiento
    );
    this.#ciudad = row.ciudad;
    this.#estado = Number(row.estado ?? 1);
    this.#createdAt = row.created_at ?? null;
    this.#telefonos = Array.isArray(row.telefonos) ? row.telefonos : [];
    this.#perfiles = Array.isArray(row.perfiles) ? row.perfiles : [];
  }

  static fromInput({ nombres, apellidos, fechaNacimiento, ciudad }) {
    const persona = new Persona({
      nombres,
      apellidos,
      fecha_nacimiento: fechaNacimiento,
      ciudad,
      estado: 1
    });

    persona.nombres = nombres;
    persona.apellidos = apellidos;
    persona.fechaNacimiento = fechaNacimiento;
    persona.ciudad = ciudad;

    return persona;
  }

  get id() {
    return this.#id;
  }

  get nombres() {
    return this.#nombres;
  }

  set nombres(value) {
    const text = typeof value === 'string' ? value.trim() : '';

    if (text.length < 1 || text.length > 100) {
      throw new AppError('Los nombres son obligatorios (máximo 100)', 400);
    }

    this.#nombres = text;
  }

  get apellidos() {
    return this.#apellidos;
  }

  set apellidos(value) {
    const text = typeof value === 'string' ? value.trim() : '';

    if (text.length < 1 || text.length > 100) {
      throw new AppError('Los apellidos son obligatorios (máximo 100)', 400);
    }

    this.#apellidos = text;
  }

  get fechaNacimiento() {
    return this.#fechaNacimiento;
  }

  set fechaNacimiento(value) {
    const iso = toISODate(value);

    if (!iso) {
      throw new AppError('La fecha de nacimiento no es válida', 400);
    }

    this.#fechaNacimiento = iso;
  }

  get ciudad() {
    return this.#ciudad;
  }

  set ciudad(value) {
    const text = typeof value === 'string' ? value.trim() : '';

    if (text.length < 1 || text.length > 100) {
      throw new AppError('La ciudad es obligatoria (máximo 100)', 400);
    }

    this.#ciudad = text;
  }

  get estado() {
    return this.#estado;
  }

  get edad() {
    return this.#fechaNacimiento ? calculateAge(this.#fechaNacimiento) : null;
  }

  get nombreCompleto() {
    return `${this.#nombres ?? ''} ${this.#apellidos ?? ''}`.trim();
  }

  setTelefonos(telefonos) {
    this.#telefonos = Array.isArray(telefonos) ? telefonos : [];
  }

  setPerfiles(perfiles) {
    this.#perfiles = Array.isArray(perfiles) ? perfiles : [];
  }

  toJSON() {
    return {
      id: this.#id,
      nombres: this.#nombres,
      apellidos: this.#apellidos,
      nombreCompleto: this.nombreCompleto,
      fechaNacimiento: this.#fechaNacimiento,
      edad: this.edad,
      ciudad: this.#ciudad,
      estado: this.#estado,
      createdAt: this.#createdAt,
      telefonos: this.#telefonos,
      perfiles: this.#perfiles
    };
  }
}
