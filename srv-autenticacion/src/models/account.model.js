import sql from '../config/database.js';

export async function findAccountByEmail(email) {
  const rows = await sql`
    SELECT id, email, name, password_hash, verified_at, created_at
    FROM authentication.accounts
    WHERE email = ${email}
    LIMIT 1
  `;

  return rows[0] ?? null;
}

export async function findAccountById(id) {
  const rows = await sql`
    SELECT id, email, name, password_hash, verified_at, created_at
    FROM authentication.accounts
    WHERE id = ${id}
    LIMIT 1
  `;

  return rows[0] ?? null;
}

export async function createAccount({ email, name, passwordHash }) {
  const rows = await sql`
    INSERT INTO authentication.accounts (email, name, password_hash)
    VALUES (${email}, ${name}, ${passwordHash})
    RETURNING id, email, name, created_at
  `;

  return rows[0];
}

export async function createOAuthAccount({ email, name }) {
  const rows = await sql`
    INSERT INTO authentication.accounts (email, name, password_hash, verified_at)
    VALUES (${email}, ${name}, NULL, NOW())
    RETURNING id, email, name, password_hash, verified_at, created_at
  `;

  return rows[0];
}

export async function markVerifiedWithoutPassword(accountId) {
  const rows = await sql`
    UPDATE authentication.accounts
    SET verified_at = COALESCE(verified_at, NOW()),
        password_hash = NULL,
        updated_at = NOW()
    WHERE id = ${accountId}
    RETURNING id, email, name, password_hash, verified_at, created_at
  `;

  return rows[0] ?? null;
}
