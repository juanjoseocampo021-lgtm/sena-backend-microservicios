import sql from '../config/database.js';

const PERSONA_FIELDS =
  'id_usuario, nombres, apellidos, fecha_nacimiento, ciudad, estado, created_at';

export async function findAllActive() {
  return sql`
    SELECT id_usuario, nombres, apellidos, fecha_nacimiento, ciudad, estado, created_at
    FROM personal_management.usuario
    WHERE estado = 1
    ORDER BY apellidos, nombres
  `;
}

export async function findActiveById(id) {
  const rows = await sql`
    SELECT id_usuario, nombres, apellidos, fecha_nacimiento, ciudad, estado, created_at
    FROM personal_management.usuario
    WHERE id_usuario = ${id}
      AND estado = 1
    LIMIT 1
  `;

  return rows[0] ?? null;
}

export async function create({ nombres, apellidos, fechaNacimiento, ciudad }) {
  const rows = await sql`
    INSERT INTO personal_management.usuario
      (nombres, apellidos, fecha_nacimiento, ciudad)
    VALUES
      (${nombres}, ${apellidos}, ${fechaNacimiento}, ${ciudad})
    RETURNING id_usuario, nombres, apellidos, fecha_nacimiento, ciudad, estado, created_at
  `;

  return rows[0];
}

export async function update(
  id,
  { nombres, apellidos, fechaNacimiento, ciudad }
) {
  const rows = await sql`
    UPDATE personal_management.usuario
    SET nombres = ${nombres},
        apellidos = ${apellidos},
        fecha_nacimiento = ${fechaNacimiento},
        ciudad = ${ciudad},
        updated_at = NOW()
    WHERE id_usuario = ${id}
      AND estado = 1
    RETURNING id_usuario, nombres, apellidos, fecha_nacimiento, ciudad, estado, created_at
  `;

  return rows[0] ?? null;
}

export async function logicalDelete(id) {
  const rows = await sql`
    UPDATE personal_management.usuario
    SET estado = 0,
        updated_at = NOW()
    WHERE id_usuario = ${id}
      AND estado = 1
    RETURNING id_usuario
  `;

  return rows[0] ?? null;
}

async function attachDetails(personas) {
  if (personas.length === 0) {
    return [];
  }

  const ids = personas.map((persona) => persona.id_usuario);

  const telefonos = await sql`
    SELECT id_telefono, usuario_id, numero, tipo, activo
    FROM personal_management.telefono
    WHERE usuario_id IN ${sql(ids)}
    ORDER BY id_telefono
  `;

  const perfiles = await sql`
    SELECT ps.red_social_id, ps.usuario_id, ps.url_perfil, rs.nombre AS red_social
    FROM personal_management.perfil_social ps
    JOIN personal_management.red_social rs
      ON rs.id_red_social = ps.red_social_id
    WHERE ps.usuario_id IN ${sql(ids)}
    ORDER BY rs.nombre
  `;

  return personas.map((persona) => ({
    ...persona,
    telefonos: telefonos.filter(
      (telefono) => Number(telefono.usuario_id) === Number(persona.id_usuario)
    ),
    perfiles: perfiles.filter(
      (perfil) => Number(perfil.usuario_id) === Number(persona.id_usuario)
    )
  }));
}

export async function findAllWithDetails() {
  const personas = await sql`
    SELECT id_usuario, nombres, apellidos, fecha_nacimiento, ciudad, estado, created_at
    FROM personal_management.usuario
    WHERE estado = 1
    ORDER BY apellidos, nombres
  `;

  return attachDetails(personas);
}

export async function findWithDetails(id) {
  const rows = await sql`
    SELECT id_usuario, nombres, apellidos, fecha_nacimiento, ciudad, estado, created_at
    FROM personal_management.usuario
    WHERE id_usuario = ${id}
      AND estado = 1
    LIMIT 1
  `;

  if (!rows[0]) {
    return null;
  }

  const [persona] = await attachDetails(rows);

  return persona;
}

export { PERSONA_FIELDS };
