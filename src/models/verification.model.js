
import sql from '../config/database.js';

export async function createVerification({ accountId, tokenHash, expiresAt }) {
    return sql.begin(async (tx) => {
        await tx`
      UPDATE authentication.email_verifications
      SET used_at = NOW()
      WHERE account_id = ${accountId}
        AND used_at IS NULL
    `;

        const rows = await tx`
      INSERT INTO authentication.email_verifications
        (account_id, token_hash, expires_at)
      VALUES
        (${accountId}, ${tokenHash}, ${expiresAt})
      RETURNING id, account_id, expires_at, created_at
    `;

        return rows[0];
    });
}

export async function findPendingVerification(accountId) {
    const rows = await sql`
    SELECT id, account_id, token_hash, expires_at, attempts
    FROM authentication.email_verifications
    WHERE account_id = ${accountId}
      AND used_at IS NULL
    ORDER BY created_at DESC
    LIMIT 1
  `;

    return rows[0] ?? null;
}

export async function registerFailedAttempt(verificationId) {
    const rows = await sql`
    UPDATE authentication.email_verifications
    SET
      attempts = attempts + 1,
      used_at = CASE
        WHEN attempts + 1 >= 5 THEN NOW()
        ELSE used_at
      END
    WHERE id = ${verificationId}
      AND used_at IS NULL
      AND attempts < 5
    RETURNING attempts
  `;

    return rows[0] ?? null;
}

export async function expireVerification(verificationId) {
    await sql`
    UPDATE authentication.email_verifications
    SET used_at = NOW()
    WHERE id = ${verificationId}
      AND used_at IS NULL
  `;
}

export async function completeEmailVerification(accountId, verificationId) {
    return sql.begin(async (tx) => {
        const rows = await tx`
      SELECT id, used_at, expires_at, attempts
      FROM authentication.email_verifications
      WHERE id = ${verificationId}
        AND account_id = ${accountId}
      FOR UPDATE
    `;

        const verification = rows[0];

        if (
            !verification ||
            verification.used_at ||
            new Date(verification.expires_at).getTime() <= Date.now() ||
            Number(verification.attempts) >= 5
        ) {
            return false;
        }

        await tx`
      UPDATE authentication.email_verifications
      SET used_at = NOW()
      WHERE id = ${verificationId}
    `;

        await tx`
      UPDATE authentication.accounts
      SET verified_at = COALESCE(verified_at, NOW()),
          updated_at = NOW()
      WHERE id = ${accountId}
    `;

        return true;
    });
}