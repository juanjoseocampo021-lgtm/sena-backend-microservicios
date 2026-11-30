-- Tablas del microservicio de gestion de personal
-- Ejecutar despues de 01_create_schemas.sql

CREATE TABLE IF NOT EXISTS personal_management.usuario (
    id_usuario BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    fecha_nacimiento DATE NOT NULL CHECK (fecha_nacimiento <= CURRENT_DATE),
    ciudad VARCHAR(100) NOT NULL,
    estado SMALLINT NOT NULL DEFAULT 1 CHECK (estado IN (0, 1)),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS personal_management.telefono (
    id_telefono BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    usuario_id BIGINT NOT NULL
        REFERENCES personal_management.usuario(id_usuario) ON DELETE RESTRICT,
    numero VARCHAR(20) NOT NULL,
    tipo VARCHAR(20) NOT NULL
        CHECK (tipo IN ('Celular', 'Fijo', 'Trabajo', 'Otro')),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS personal_management.red_social (
    id_red_social BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(60) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS personal_management.perfil_social (
    red_social_id BIGINT NOT NULL
        REFERENCES personal_management.red_social(id_red_social) ON DELETE RESTRICT,
    usuario_id BIGINT NOT NULL
        REFERENCES personal_management.usuario(id_usuario) ON DELETE RESTRICT,
    url_perfil VARCHAR(500) NOT NULL
        CHECK (url_perfil ~ '^https?://'),
    PRIMARY KEY (red_social_id, usuario_id)
);

CREATE INDEX IF NOT EXISTS idx_telefono_usuario_id
    ON personal_management.telefono(usuario_id);
CREATE INDEX IF NOT EXISTS idx_perfil_social_usuario_id
    ON personal_management.perfil_social(usuario_id);
CREATE INDEX IF NOT EXISTS idx_perfil_social_red_social_id
    ON personal_management.perfil_social(red_social_id);

-- RLS activado. El backend accederá mediante conexión PostgreSQL.
ALTER TABLE personal_management.usuario ENABLE ROW LEVEL SECURITY;
ALTER TABLE personal_management.telefono ENABLE ROW LEVEL SECURITY;
ALTER TABLE personal_management.red_social ENABLE ROW LEVEL SECURITY;
ALTER TABLE personal_management.perfil_social ENABLE ROW LEVEL SECURITY;
