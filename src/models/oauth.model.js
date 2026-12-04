import sql from '../config/database.js';

/**
 * Repositorio de los datos OAuth. Aísla el SQL del resto de capas.
 * Todo el estado (state y códigos de un solo uso) vive en la base
 * de datos, no en memoria, para soportar múltiples instancias.
 */

export async function createState({ provider, stateHash, expiresAt }) {
  const rows = await sql`
    INSERT INTO authentication.oauth_states (provider, state_hash, expires_at)
    VALUES (${provider}, ${stateHash}, ${expiresAt})
    RETURNING id
  `;

  return rows[0];
}

export async function consumeState({ stateHash }) {
  const rows = await sql`
    UPDATE authentication.oauth_states
    SET used_at = NOW()
    WHERE state_hash = ${stateHash}
      AND used_at IS NULL
      AND expires_at > NOW()
    RETURNING id, provider
  `;

  return rows[0] ?? null;
}

export async function findStateByHash(stateHash) {
  const rows = await sql`
    SELECT id, provider, used_at, expires_at
    FROM authentication.oauth_states
    WHERE state_hash = ${stateHash}
    LIMIT 1
  `;

  return rows[0] ?? null;
}

export async function releaseState(stateId) {
  await sql`
    UPDATE authentication.oauth_states
    SET used_at = NULL
    WHERE id = ${stateId}
      AND used_at IS NOT NULL
  `;
}

export async function findIdentity(provider, providerUserId) {
  const rows = await sql`
    SELECT id, account_id, provider, provider_user_id
    FROM authentication.oauth_identities
    WHERE provider = ${provider}
      AND provider_user_id = ${providerUserId}
    LIMIT 1
  `;

  return rows[0] ?? null;
}

export async function createIdentity({ accountId, provider, providerUserId }) {
  const rows = await sql`
    INSERT INTO authentication.oauth_identities
      (account_id, provider, provider_user_id)
    VALUES
      (${accountId}, ${provider}, ${providerUserId})
    RETURNING id, account_id, provider, provider_user_id
  `;

  return rows[0];
}

export async function findOAuthCodeByHash(codeHash) {
  const rows = await sql`
    SELECT id, account_id, used_at, expires_at
    FROM authentication.oauth_codes
    WHERE code_hash = ${codeHash}
    LIMIT 1
  `;

  return rows[0] ?? null;
}

export async function createOAuthCode({ accountId, codeHash, expiresAt }) {
  const rows = await sql`
    INSERT INTO authentication.oauth_codes (account_id, code_hash, expires_at)
    VALUES (${accountId}, ${codeHash}, ${expiresAt})
    RETURNING id, expires_at
  `;

  return rows[0];
}

export async function consumeOAuthCode(codeHash) {
  const rows = await sql`
    UPDATE authentication.oauth_codes
    SET used_at = NOW()
    WHERE code_hash = ${codeHash}
      AND used_at IS NULL
      AND expires_at > NOW()
    RETURNING account_id
  `;

  return rows[0] ?? null;
}
