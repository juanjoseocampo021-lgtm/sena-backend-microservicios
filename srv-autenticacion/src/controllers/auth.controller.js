import { asyncHandler } from '../utils/errors.js';
import {
  registerAccount,
  loginAccount,
  verifyAccountEmail,
  resendVerificationCode
} from '../services/auth.service.js';
import {
  validateRegisterInput,
  validateLoginInput,
  validateEmailInput,
  validateVerificationInput
} from '../validation/auth.validators.js';

function pick(source, ...keys) {
  for (const key of keys) {
    if (source && source[key] !== undefined && source[key] !== null) {
      return source[key];
    }
  }

  return undefined;
}

export const register = asyncHandler(async (req, res) => {
  const input = validateRegisterInput(req.body);
  const account = await registerAccount(input);

  return res.status(201).json({
    status: 'OK',
    message:
      'Cuenta creada. Revisa tu correo para obtener el código de verificación.',
    account
  });
});

export const login = asyncHandler(async (req, res) => {
  const input = validateLoginInput(req.body);
  const data = await loginAccount(input);

  return res.status(200).json({
    status: 'OK',
    message: 'Inicio de sesión exitoso',
    data
  });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const input = validateVerificationInput({
    email: pick(req.body, 'email') ?? pick(req.query, 'email', 'correo'),
    code: pick(req.body, 'code') ?? pick(req.query, 'code', 'codigo')
  });

  const account = await verifyAccountEmail(input);

  return res.status(200).json({
    status: 'OK',
    message: 'Correo verificado correctamente',
    account
  });
});

export const resendVerification = asyncHandler(async (req, res) => {
  const input = validateEmailInput({
    email: pick(req.body, 'email') ?? pick(req.query, 'email', 'correo')
  });

  await resendVerificationCode(input);

  return res.status(200).json({
    status: 'OK',
    message:
      'Si la cuenta existe y aún no está verificada, se enviará un nuevo código.'
  });
});
