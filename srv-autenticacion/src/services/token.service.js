import jwt from 'jsonwebtoken';
import { AppError } from '../utils/errors.js';

/**
 * Firma el JWT propio del sistema (HS256). Todos los métodos de
 * ingreso (correo, Google y Facebook) entregan exactamente este tipo
 * de token. La duración se configura con JWT_EXPIRES_IN.
 */
export function signAccessToken(account) {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new AppError('Error de configuración del servidor', 500);
  }

  const expiresIn = process.env.JWT_EXPIRES_IN || '1h';

  return jwt.sign(
    {
      sub: String(account.id),
      email: account.email
    },
    secret,
    {
      algorithm: 'HS256',
      expiresIn
    }
  );
}
