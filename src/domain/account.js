/**
 * Entidad de dominio de una cuenta.
 * Encapsula los datos sensibles con campos privados y expone
 * únicamente getters controlados. El hash de la contraseña nunca
 * se incluye en la serialización pública.
 */
export class Account {
  #id;
  #email;
  #name;
  #passwordHash;
  #verifiedAt;
  #createdAt;

  constructor({ id, email, name, password_hash, verified_at, created_at }) {
    this.#id = Number(id);
    this.#email = email;
    this.#name = name;
    this.#passwordHash = password_hash ?? null;
    this.#verifiedAt = verified_at ? new Date(verified_at) : null;
    this.#createdAt = created_at ? new Date(created_at) : null;
  }

  get id() {
    return this.#id;
  }

  get email() {
    return this.#email;
  }

  get name() {
    return this.#name;
  }

  get verified() {
    return this.#verifiedAt !== null;
  }

  get verifiedAt() {
    return this.#verifiedAt;
  }

  get createdAt() {
    return this.#createdAt;
  }

  get passwordHash() {
    return this.#passwordHash;
  }

  toSafeJSON() {
    return {
      id: this.#id,
      name: this.#name,
      email: this.#email,
      verified: this.verified,
      verifiedAt: this.#verifiedAt,
      createdAt: this.#createdAt
    };
  }
}
