import sql from '../config/database.js';

export async function findAll() {
  return sql`
    SELECT id_red_social, nombre
    FROM personal_management.red_social
    ORDER BY nombre
  `;
}

export async function findById(id) {
  const rows = await sql`
    SELECT id_red_social, nombre
    FROM personal_management.red_social
    WHERE id_red_social = ${id}
    LIMIT 1
  `;

  return rows[0] ?? null;
}

export async function create({ nombre }) {
  const rows = await sql`
    INSERT INTO personal_management.red_social (nombre)
    VALUES (${nombre})
    RETURNING id_red_social, nombre
  `;

  return rows[0];
}

export async function update(id, { nombre }) {
  const rows = await sql`
    UPDATE personal_management.red_social
    SET nombre = ${nombre}
    WHERE id_red_social = ${id}
    RETURNING id_red_social, nombre
  `;

  return rows[0] ?? null;
}

export async function remove(id) {
  const rows = await sql`
    DELETE FROM personal_management.red_social
    WHERE id_red_social = ${id}
    RETURNING id_red_social
  `;

  return rows[0] ?? null;
}

export async function countProfiles(id) {
  const rows = await sql`
    SELECT COUNT(*)::int AS total
    FROM personal_management.perfil_social
    WHERE red_social_id = ${id}
  `;

  return rows[0]?.total ?? 0;
}
