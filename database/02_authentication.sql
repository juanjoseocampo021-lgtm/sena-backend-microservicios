-- Tablas del microservicio de autenticacion
-- Ejecutar despues de 01_create_schemas.sql

CREATE TABLE IF NOT EXISTS authentication.accounts (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    password_hash TEXT,
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS authentication.oauth_identities (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    account_id BIGINT NOT NULL REFERENCES authentication.accounts(id) ON DELETE CASCADE,
    provider VARCHAR(20) NOT NULL CHECK (provider IN ('google', 'facebook')),
    provider_user_id VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (provider, provider_user_id),
    UNIQUE (account_id, provider)
);

CREATE TABLE IF NOT EXISTS authentication.email_verifications (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    account_id BIGINT NOT NULL REFERENCES authentication.accounts(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    attempts SMALLINT NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 5),
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS authentication.oauth_states (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    provider VARCHAR(20) NOT NULL CHECK (provider IN ('google', 'facebook')),
    state_hash TEXT NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS authentication.oauth_codes (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    account_id BIGINT NOT NULL REFERENCES authentication.accounts(id) ON DELETE CASCADE,
    code_hash TEXT NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_oauth_identities_account_id
    ON authentication.oauth_identities(account_id);
CREATE INDEX IF NOT EXISTS idx_email_verifications_account_id
    ON authentication.email_verifications(account_id);
CREATE INDEX IF NOT EXISTS idx_email_verifications_expires_at
    ON authentication.email_verifications(expires_at);
CREATE INDEX IF NOT EXISTS idx_oauth_states_expires_at
    ON authentication.oauth_states(expires_at);
CREATE INDEX IF NOT EXISTS idx_oauth_codes_account_id
    ON authentication.oauth_codes(account_id);
CREATE INDEX IF NOT EXISTS idx_oauth_codes_expires_at
    ON authentication.oauth_codes(expires_at);

-- RLS activado. El backend accederá mediante conexión PostgreSQL.
ALTER TABLE authentication.accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE authentication.oauth_identities ENABLE ROW LEVEL SECURITY;
ALTER TABLE authentication.email_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE authentication.oauth_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE authentication.oauth_codes ENABLE ROW LEVEL SECURITY;
