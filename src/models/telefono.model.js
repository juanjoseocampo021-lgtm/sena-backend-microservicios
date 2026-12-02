import sql from '../config/database.js';

export async function findAllFromActiveUsers() {
  return sql`
    SELECT t.id_telefono, t.usuario_id, t.numero, t.tipo, t.activo
    FROM personal_management.telefono t
    JOIN personal_management.usuario u
      ON u.id_usuario = t.usuario_id
    WHERE u.estado = 1
    ORDER BY t.id_telefono
  `;
}

export async function findByUsuario(usuarioId) {
  return sql`
    SELECT t.id_telefono, t.usuario_id, t.numero, t.tipo, t.activo
    FROM personal_management.telefono t
    JOIN personal_management.usuario u
      ON u.id_usuario = t.usuario_id
    WHERE t.usuario_id = ${usuarioId}
      AND u.estado = 1
    ORDER BY t.id_telefono
  `;
}

export async function findById(id) {
  const rows = await sql`
    SELECT id_telefono, usuario_id, numero, tipo, activo
    FROM personal_management.telefono
    WHERE id_telefono = ${id}
    LIMIT 1
  `;

  return rows[0] ?? null;
}

export async function create({ usuarioId, numero, tipo, activo }) {
  const rows = await sql`
    INSERT INTO personal_management.telefono
      (usuario_id, numero, tipo, activo)
    VALUES
      (${usuarioId}, ${numero}, ${tipo}, ${activo})
    RETURNING id_telefono, usuario_id, numero, tipo, activo
  `;

  return rows[0];
}

export async function update(id, { numero, tipo, activo }) {
  const rows = await sql`
    UPDATE personal_management.telefono
    SET numero = ${numero},
        tipo = ${tipo},
        activo = ${activo}
    WHERE id_telefono = ${id}
    RETURNING id_telefono, usuario_id, numero, tipo, activo
  `;

  return rows[0] ?? null;
}

export async function remove(id) {
  const rows = await sql`
    DELETE FROM personal_management.telefono
    WHERE id_telefono = ${id}
    RETURNING id_telefono
  `;

  return rows[0] ?? null;
}
