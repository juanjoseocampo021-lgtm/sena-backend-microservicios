import { randomBytes, createHash } from 'node:crypto';
import { AppError } from '../utils/errors.js';
import { Account } from '../domain/account.js';
import { createOAuthProvider } from './oauth/providers.js';
import { signAccessToken } from './token.service.js';
import {
  createState,
  consumeState,
  findIdentity,
  createIdentity,
  createOAuthCode,
  consumeOAuthCode
} from '../models/oauth.model.js';
import {
  findAccountByEmail,
  findAccountById,
  createOAuthAccount,
  markVerifiedWithoutPassword
} from '../models/account.model.js';

function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}

/**
 * Inicia el flujo Authorization Code: genera un state aleatorio,
 * lo guarda hasheado en la base de datos y devuelve la URL del
 * proveedor para redirigir al usuario.
 */
export async function startAuthorization(providerName) {
  const provider = createOAuthProvider(providerName);

  const state = randomBytes(32).toString('hex');

  await createState({
    provider: provider.name,
    stateHash: sha256(state),
    expiresAt: new Date(Date.now() + 10 * 60 * 1000)
  });

  return provider.buildAuthorizeUrl(state);
}

/**
 * Procesa el callback: comprueba el state, intercambia el código por
 * un token, obtiene el perfil y entrega un código propio de un solo
 * uso (5 minutos) que el cliente cambiará por el JWT.
 */
export async function handleCallback(providerName, { code, state, error }) {
  const provider = createOAuthProvider(providerName);

  if (error) {
    throw new AppError('El usuario canceló o rechazó el ingreso con el proveedor', 400);
  }

  if (!code || !state) {
    throw new AppError('La respuesta del proveedor OAuth está incompleta', 400);
  }

  const consumed = await consumeState({
    provider: provider.name,
    stateHash: sha256(state)
  });

  if (!consumed) {
    throw new AppError('El parámetro state es inválido o venció', 400);
  }

  const accessToken = await provider.exchangeCodeForToken(code);
  const profile = await provider.fetchProfile(accessToken);

  if (!profile.providerUserId) {
    throw new AppError('El proveedor no entregó un identificador de usuario', 400);
  }

  if (!profile.email) {
    throw new AppError(
      'El proveedor no entregó un correo electrónico. No es posible iniciar sesión.',
      400
    );
  }

  const account = await findOrCreateOAuthAccount(profile);

  const oneTimeCode = randomBytes(32).toString('hex');

  await createOAuthCode({
    accountId: account.id,
    codeHash: sha256(oneTimeCode),
    expiresAt: new Date(Date.now() + 5 * 60 * 1000)
  });

  return { code: oneTimeCode, account };
}

async function findOrCreateOAuthAccount(profile) {
  let row = await findAccountByEmail(profile.email);

  if (!row) {
    row = await createOAuthAccount({
      email: profile.email,
      name: profile.name
    });
  } else if (!row.verified_at) {
    // Una cuenta sin verificar no puede conservar contraseña: evita que
    // alguien reclame un correo ajeno. La identidad del proveedor la verifica.
    row = (await markVerifiedWithoutPassword(row.id)) ?? {
      ...row,
      verified_at: new Date()
    };
  }

  const identity = await findIdentity(profile.provider, profile.providerUserId);

  if (identity) {
    if (Number(identity.account_id) !== Number(row.id)) {
      throw new AppError('Esta identidad ya está vinculada a otra cuenta', 409);
    }
  } else {
    try {
      await createIdentity({
        accountId: row.id,
        provider: profile.provider,
        providerUserId: profile.providerUserId
      });
    } catch (error) {
      if (error.code !== '23505') {
        throw error;
      }
    }
  }

  return new Account(row);
}

/**
 * Canjea el código de un solo uso por el JWT. El código se marca como
 * usado, por lo que solo funciona una vez.
 */
export async function exchangeOAuthCode(code) {
  if (!code || typeof code !== 'string') {
    throw new AppError('Debes enviar el código de un solo uso', 400);
  }

  const consumed = await consumeOAuthCode(sha256(code));

  if (!consumed) {
    throw new AppError('El código es inválido, ya se usó o venció', 401);
  }

  const row = await findAccountById(consumed.account_id);

  if (!row) {
    throw new AppError('La cuenta asociada al código no existe', 401);
  }

  const account = new Account(row);

  return {
    token: signAccessToken(account),
    user: account.toSafeJSON()
  };
}
