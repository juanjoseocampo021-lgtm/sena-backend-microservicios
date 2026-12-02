import { AppError } from '../utils/errors.js';

const URL_REGEX = /^https?:\/\/.+/i;

export class PerfilSocial {
  #redSocialId;
  #usuarioId;
  #urlPerfil;
  #redSocial;

  constructor(row = {}) {
    this.#redSocialId = Number(row.red_social_id ?? row.redSocialId);
    this.#usuarioId = Number(row.usuario_id ?? row.usuarioId);
    this.#urlPerfil = row.url_perfil ?? row.urlPerfil;
    this.#redSocial = row.red_social ?? row.redSocial ?? null;
  }

  get redSocialId() {
    return this.#redSocialId;
  }

  get usuarioId() {
    return this.#usuarioId;
  }

  get urlPerfil() {
    return this.#urlPerfil;
  }

  set urlPerfil(value) {
    const text = typeof value === 'string' ? value.trim() : '';

    if (text.length < 1 || text.length > 500) {
      throw new AppError(
        'La URL del perfil es obligatoria (máximo 500 caracteres)',
        400
      );
    }

    if (!URL_REGEX.test(text)) {
      throw new AppError(
        'La URL del perfil debe empezar por http:// o https://',
        400
      );
    }

    this.#urlPerfil = text;
  }

  get redSocial() {
    return this.#redSocial;
  }

  toJSON() {
    return {
      redSocialId: this.#redSocialId,
      usuarioId: this.#usuarioId,
      redSocial: this.#redSocial,
      urlPerfil: this.#urlPerfil
    };
  }
}
