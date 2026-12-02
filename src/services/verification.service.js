import { randomInt, createHmac } from 'node:crypto';
import { AppError } from '../utils/errors.js';
import { createVerification } from '../models/verification.model.js';
import { sendVerificationEmail } from './email.service.js';

/**
 * Calcula el hash del código de verificación. El código nunca se
 * guarda en texto plano: solo su HMAC-SHA256.
 */
export function hashVerificationCode(code) {
  if (!process.env.JWT_SECRET) {
    throw new Error('Falta configurar JWT_SECRET');
  }

  return createHmac('sha256', process.env.JWT_SECRET)
    .update(code)
    .digest('hex');
}

/**
 * Genera un código aleatorio de 6 dígitos, invalida los códigos
 * anteriores de la cuenta y envía el correo con EmailJS.
 * Si el envío falla, la cuenta ya existe y se informa un 503.
 */
export async function requestVerification(account) {
  const code = String(randomInt(100000, 1000000));
  const tokenHash = hashVerificationCode(code);
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  await createVerification({
    accountId: account.id,
    tokenHash,
    expiresAt
  });

  try {
    await sendVerificationEmail({
      email: account.email,
      name: account.name,
      code
    });
  } catch (error) {
    console.error('Error enviando correo con EmailJS:', error);

    throw new AppError(
      'La cuenta se creó, pero no se pudo enviar el correo. Solicita un nuevo código.',
      503
    );
  }
}
