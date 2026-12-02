import sql from '../config/database.js';

export async function findAll() {
  return sql`
    SELECT ps.red_social_id, ps.usuario_id, ps.url_perfil, rs.nombre AS red_social
    FROM personal_management.perfil_social ps
    JOIN personal_management.red_social rs
      ON rs.id_red_social = ps.red_social_id
    JOIN personal_management.usuario u
      ON u.id_usuario = ps.usuario_id
    WHERE u.estado = 1
    ORDER BY rs.nombre, ps.usuario_id
  `;
}

export async function findByUsuario(usuarioId) {
  return sql`
    SELECT ps.red_social_id, ps.usuario_id, ps.url_perfil, rs.nombre AS red_social
    FROM personal_management.perfil_social ps
    JOIN personal_management.red_social rs
      ON rs.id_red_social = ps.red_social_id
    JOIN personal_management.usuario u
      ON u.id_usuario = ps.usuario_id
    WHERE ps.usuario_id = ${usuarioId}
      AND u.estado = 1
    ORDER BY rs.nombre
  `;
}

export async function findOne(redSocialId, usuarioId) {
  const rows = await sql`
    SELECT ps.red_social_id, ps.usuario_id, ps.url_perfil, rs.nombre AS red_social
    FROM personal_management.perfil_social ps
    JOIN personal_management.red_social rs
      ON rs.id_red_social = ps.red_social_id
    WHERE ps.red_social_id = ${redSocialId}
      AND ps.usuario_id = ${usuarioId}
    LIMIT 1
  `;

  return rows[0] ?? null;
}

export async function create({ redSocialId, usuarioId, urlPerfil }) {
  const rows = await sql`
    INSERT INTO personal_management.perfil_social
      (red_social_id, usuario_id, url_perfil)
    VALUES
      (${redSocialId}, ${usuarioId}, ${urlPerfil})
    RETURNING red_social_id, usuario_id, url_perfil
  `;

  return rows[0];
}

export async function update(redSocialId, usuarioId, { urlPerfil }) {
  const rows = await sql`
    UPDATE personal_management.perfil_social
    SET url_perfil = ${urlPerfil}
    WHERE red_social_id = ${redSocialId}
      AND usuario_id = ${usuarioId}
    RETURNING red_social_id, usuario_id, url_perfil
  `;

  return rows[0] ?? null;
}

export async function remove(redSocialId, usuarioId) {
  const rows = await sql`
    DELETE FROM personal_management.perfil_social
    WHERE red_social_id = ${redSocialId}
      AND usuario_id = ${usuarioId}
    RETURNING red_social_id, usuario_id
  `;

  return rows[0] ?? null;
}
