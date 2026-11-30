-- Datos de prueba. Script idempotente: evita insertar de nuevo
-- las personas y relaciones de ejemplo si ya existen.

INSERT INTO personal_management.usuario
    (nombres, apellidos, fecha_nacimiento, ciudad)
SELECT v.nombres, v.apellidos, v.fecha_nacimiento::date, v.ciudad
FROM (VALUES
    ('Carlos Andrés', 'Pérez Gómez', '1998-04-15', 'Medellín'),
    ('María Fernanda', 'López Ruiz', '2001-09-22', 'Bogotá'),
    ('Daniel Felipe', 'Torres Castro', '1995-12-03', 'Cali')
) AS v(nombres, apellidos, fecha_nacimiento, ciudad)
WHERE NOT EXISTS (
    SELECT 1
    FROM personal_management.usuario u
    WHERE u.nombres = v.nombres
      AND u.apellidos = v.apellidos
      AND u.fecha_nacimiento = v.fecha_nacimiento::date
);

INSERT INTO personal_management.red_social (nombre)
VALUES ('Instagram'), ('Facebook'), ('LinkedIn'), ('X')
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO personal_management.telefono (usuario_id, numero, tipo)
SELECT u.id_usuario, '3001234567', 'Celular'
FROM personal_management.usuario u
WHERE u.nombres = 'Carlos Andrés'
  AND u.apellidos = 'Pérez Gómez'
  AND NOT EXISTS (
      SELECT 1 FROM personal_management.telefono t
      WHERE t.usuario_id = u.id_usuario AND t.numero = '3001234567'
  );

INSERT INTO personal_management.telefono (usuario_id, numero, tipo)
SELECT u.id_usuario, '6015551234', 'Fijo'
FROM personal_management.usuario u
WHERE u.nombres = 'María Fernanda'
  AND u.apellidos = 'López Ruiz'
  AND NOT EXISTS (
      SELECT 1 FROM personal_management.telefono t
      WHERE t.usuario_id = u.id_usuario AND t.numero = '6015551234'
  );

INSERT INTO personal_management.perfil_social (red_social_id, usuario_id, url_perfil)
SELECT r.id_red_social, u.id_usuario, 'https://www.instagram.com/carlos.ejemplo/'
FROM personal_management.red_social r
CROSS JOIN personal_management.usuario u
WHERE r.nombre = 'Instagram'
  AND u.nombres = 'Carlos Andrés'
  AND u.apellidos = 'Pérez Gómez'
ON CONFLICT (red_social_id, usuario_id) DO NOTHING;

INSERT INTO personal_management.perfil_social (red_social_id, usuario_id, url_perfil)
SELECT r.id_red_social, u.id_usuario, 'https://www.linkedin.com/in/maria-ejemplo/'
FROM personal_management.red_social r
CROSS JOIN personal_management.usuario u
WHERE r.nombre = 'LinkedIn'
  AND u.nombres = 'María Fernanda'
  AND u.apellidos = 'López Ruiz'
ON CONFLICT (red_social_id, usuario_id) DO NOTHING;
