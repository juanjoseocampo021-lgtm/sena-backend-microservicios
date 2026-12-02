import bcrypt from 'bcrypt';
import { timingSafeEqual } from 'node:crypto';

import { AppError } from '../utils/errors.js';
import { Account } from '../domain/account.js';
import {
  createAccount,
  findAccountByEmail,
  findAccountById
} from '../models/account.model.js';
import {
  findPendingVerification,
  registerFailedAttempt,
  expireVerification,
  completeEmailVerification
} from '../models/verification.model.js';
import {
  hashVerificationCode,
  requestVerification
} from './verification.service.js';
import { signAccessToken } from './token.service.js';
import eventBus from '../events/event-bus.js';

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

export async function registerAccount({ name, email, password }) {
  const normalizedName = name.trim();
  const normalizedEmail = normalizeEmail(email);

  const existingAccount = await findAccountByEmail(normalizedEmail);

  if (existingAccount) {
    throw new AppError('Ya existe una cuenta registrada con ese correo', 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  let account;

  try {
    account = await createAccount({
      name: normalizedName,
      email: normalizedEmail,
      passwordHash
    });
  } catch (error) {
    if (error.code === '23505') {
      throw new AppError(
        'Ya existe una cuenta registrada con ese correo',
        409
      );
    }

    throw error;
  }

  // Patrón Observer: el registro publica el evento y un listener se
  // encarga de generar y enviar el código de verificación.
  await eventBus.emit('account.registered', {
    account: {
      id: account.id,
      email: account.email,
      name: account.name
    }
  });

  return {
    id: account.id,
    email: account.email,
    name: account.name,
    created_at: account.created_at
  };
}

export async function verifyAccountEmail({ email, code }) {
  const normalizedEmail = normalizeEmail(email);

  const account = await findAccountByEmail(normalizedEmail);

  if (!account) {
    throw new AppError('Código inválido o vencido', 400);
  }

  if (account.verified_at) {
    throw new AppError('Esta cuenta ya está verificada', 409);
  }

  const verification = await findPendingVerification(account.id);

  if (!verification) {
    throw new AppError('No hay un código activo. Solicita uno nuevo.', 400);
  }

  if (new Date(verification.expires_at).getTime() <= Date.now()) {
    await expireVerification(verification.id);

    throw new AppError('El código ha vencido. Solicita uno nuevo.', 400);
  }

  if (Number(verification.attempts) >= 5) {
    await expireVerification(verification.id);

    throw new AppError(
      'Se agotaron los intentos. Solicita un nuevo código.',
      429
    );
  }

  const suppliedHash = Buffer.from(hashVerificationCode(code), 'hex');
  const storedHash = Buffer.from(verification.token_hash, 'hex');

  const matches =
    suppliedHash.length === storedHash.length &&
    timingSafeEqual(suppliedHash, storedHash);

  if (!matches) {
    const attempt = await registerFailedAttempt(verification.id);

    if (!attempt || Number(attempt.attempts) >= 5) {
      throw new AppError(
        'Se agotaron los intentos. Solicita un nuevo código.',
        429
      );
    }

    throw new AppError(
      `Código incorrecto. Intentos restantes: ${5 - Number(attempt.attempts)}`,
      400
    );
  }

  const completed = await completeEmailVerification(
    account.id,
    verification.id
  );

  if (!completed) {
    throw new AppError(
      'El código ya no es válido. Solicita uno nuevo.',
      400
    );
  }

  return {
    id: account.id,
    name: account.name,
    email: account.email,
    verified: true
  };
}

export async function resendVerificationCode({ email }) {
  const normalizedEmail = normalizeEmail(email);

  const account = await findAccountByEmail(normalizedEmail);

  if (!account || account.verified_at) {
    return;
  }

  await requestVerification(account);
}

export async function loginAccount({ email, password }) {
  const normalizedEmail = normalizeEmail(email);

  const account = await findAccountByEmail(normalizedEmail);

  if (!account || !account.password_hash) {
    throw new AppError('Correo o contraseña incorrectos', 401);
  }

  const passwordMatches = await bcrypt.compare(password, account.password_hash);

  if (!passwordMatches) {
    throw new AppError('Correo o contraseña incorrectos', 401);
  }

  if (!account.verified_at) {
    throw new AppError(
      'Debes verificar tu correo antes de iniciar sesión',
      403
    );
  }

  const domainAccount = new Account(account);

  return {
    token: signAccessToken(domainAccount),
    user: domainAccount.toSafeJSON()
  };
}

export async function getAccountProfile(accountId) {
  const row = await findAccountById(accountId);

  if (!row) {
    throw new AppError('Cuenta no encontrada', 404);
  }

  return new Account(row).toSafeJSON();
}
