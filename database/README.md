# Base de datos

El proyecto usa **PostgreSQL en Supabase** (solo como base de datos, sin Supabase
Auth). Ejecuta los scripts en el **SQL Editor** de Supabase en este orden:

1. `01_create_schemas.sql` — crea los esquemas `authentication` y
   `personal_management`.
2. `02_authentication.sql` — tablas de cuentas, identidades OAuth, verificación de
   correo, `oauth_states` y `oauth_codes`.
3. `03_personal_management.sql` — tablas de personas, teléfonos, redes sociales y
   perfiles sociales.
4. `04_seed_test_data.sql` — datos ficticios de ejemplo. Es idempotente: se puede
   ejecutar varias veces sin duplicar personas ni relaciones.

Notas:

- Todos los scripts usan `IF NOT EXISTS` / `ON CONFLICT` para poder ejecutarse
  sobre una base existente.
- Las tablas tienen **RLS activado**. El backend accede con la cadena
  `DATABASE_URL` del pooler de Supabase (rol con permisos), no desde el cliente.
- `srv-autenticacion` solo usa el esquema `authentication`; `srv-gestion` solo usa
  `personal_management`. `srv-reportes` no se conecta a la base: consulta a
  gestión por HTTPS.
- No incluyas credenciales reales en estos archivos. La conexión se configura en
  el `.env` de cada servicio (ver `.env.example`).
