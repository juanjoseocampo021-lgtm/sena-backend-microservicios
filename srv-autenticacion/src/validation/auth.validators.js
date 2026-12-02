import { AppError } from '../utils/errors.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = {
  upper: /[A-Z]/,
  lower: /[a-z]/,
  number: /[0-9]/
};

function fail(detalles) {
  throw new AppError('Datos inválidos', 400, detalles);
}

export function validateRegisterInput(input = {}) {
  const errores = [];

  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const email =
    typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const password = typeof input.password === 'string' ? input.password : '';

  if (name.length < 2 || name.length > 150) {
    errores.push({
      campo: 'name',
      mensaje: 'El nombre debe tener entre 2 y 150 caracteres'
    });
  }

  if (!email || email.length > 255 || !EMAIL_REGEX.test(email)) {
    errores.push({
      campo: 'email',
      mensaje: 'El correo electrónico no es válido'
    });
  }

  if (password.length < 8 || password.length > 72) {
    errores.push({
      campo: 'password',
      mensaje: 'La contraseña debe tener entre 8 y 72 caracteres'
    });
  } else if (
    !PASSWORD_REGEX.upper.test(password) ||
    !PASSWORD_REGEX.lower.test(password) ||
    !PASSWORD_REGEX.number.test(password)
  ) {
    errores.push({
      campo: 'password',
      mensaje:
        'La contraseña debe incluir al menos una mayúscula, una minúscula y un número'
    });
  }

  if (errores.length > 0) {
    fail(errores);
  }

  return { name, email, password };
}

export function validateLoginInput(input = {}) {
  const errores = [];

  const email =
    typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const password = typeof input.password === 'string' ? input.password : '';

  if (!email || !EMAIL_REGEX.test(email)) {
    errores.push({ campo: 'email', mensaje: 'El correo electrónico no es válido' });
  }

  if (!password) {
    errores.push({ campo: 'password', mensaje: 'La contraseña es obligatoria' });
  }

  if (errores.length > 0) {
    fail(errores);
  }

  return { email, password };
}

export function validateEmailInput(input = {}, field = 'email') {
  const email =
    typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';

  if (!email || !EMAIL_REGEX.test(email)) {
    fail([{ campo: field, mensaje: 'El correo electrónico no es válido' }]);
  }

  return { email };
}

export function validateVerificationInput(input = {}) {
  const errores = [];

  const email =
    typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const code = typeof input.code === 'string' ? input.code.trim() : '';

  if (!email || !EMAIL_REGEX.test(email)) {
    errores.push({ campo: 'email', mensaje: 'El correo electrónico no es válido' });
  }

  if (!/^\d{6}$/.test(code)) {
    errores.push({
      campo: 'code',
      mensaje: 'El código debe tener exactamente 6 dígitos'
    });
  }

  if (errores.length > 0) {
    fail(errores);
  }

  return { email, code };
}

export function validateOAuthCodeInput(input = {}) {
  const code =
    typeof input.codigo === 'string'
      ? input.codigo
      : typeof input.code === 'string'
        ? input.code
        : '';

  if (!code) {
    fail([{ campo: 'codigo', mensaje: 'El código de un solo uso es obligatorio' }]);
  }

  return { code };
}
