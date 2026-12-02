# Backend SENA — Microservicios, OAuth 2.0 y reportes PDF

Backend en Node.js con arquitectura de microservicios para administrar personal
(personas, teléfonos, redes sociales y perfiles sociales), autenticar usuarios
con correo verificado, Google y Facebook, y generar un reporte PDF. Pensado para
ser consumido por una app React Native mediante `Authorization: Bearer <token>`.

Fichas 3406204 y 3406211 · Instructor Mauricio Rivero · SENA 2026.

---

## 1. Arquitectura

```text
                        Cliente (React Native / Postman)
                                     |
                     HTTPS + JWT (Authorization: Bearer)
                                     |
        +----------------------------+----------------------------+
        |                            |                            |
        v                            v                            v
+-------------------+       +--------------------+       +--------------------+
| srv-autenticacion |       |    srv-gestion     |       |    srv-reportes    |
|   puerto 3001     |       |    puerto 3000     |       |    puerto 3002     |
|  firma el JWT     |       |  verifica el JWT   |       |  verifica el JWT   |
+---------+---------+       +---------+----------+       +---------+----------+
          |                           |                            |
          | SQL (esquema             | SQL (esquema              | HTTPS (fetch)
          |  authentication)          |  personal_management)      |
          v                           v                            v
   Supabase PostgreSQL        Supabase PostgreSQL          srv-gestion
   authentication             personal_management         /api/usuarios/completo
          |
          +--> EmailJS (correo de verificación)
          +--> Google OAuth 2.0
          +--> Facebook OAuth 2.0
```

Reglas:

- Cada servicio tiene su propio `package.json`, `.env`, `src/` y `npm start`.
- Ningún servicio consulta las tablas de otro. Reportes obtiene los datos por HTTPS.
- Los tres comparten `JWT_SECRET`: autenticación firma y los otros verifican.
- Formato de error uniforme: `{ "error": "mensaje", "detalles": [] }`.

---

## 2. Servicios y ramas

| Servicio | Rama | Puerto local | Despliegue | URL pública |
| --- | --- | --- | --- | --- |
| Autenticación | `srv-autenticacion` | 3001 | Render / Vercel | _(completar)_ |
| Gestión de personal | `srv-gestion` | 3000 | Render / Vercel | _(completar)_ |
| Reportes | `srv-reportes` | 3002 | Render / Vercel | _(completar)_ |

> Reemplaza `_(completar)_` con las direcciones HTTPS reales después del despliegue.

Ramas del repositorio:

- `main`: documentación, scripts SQL, colección Postman y evidencias.
- `srv-autenticacion`: solo el microservicio de autenticación (en la raíz).
- `srv-gestion`: solo el microservicio de gestión (en la raíz).
- `srv-reportes`: solo el microservicio de reportes (en la raíz).

---

## 3. Base de datos (Supabase, solo PostgreSQL)

Se usa Supabase únicamente como base de datos. **No** se usa Supabase Auth.

- Esquema `authentication`: `accounts`, `oauth_identities`, `email_verifications`,
  `oauth_states`, `oauth_codes`.
- Esquema `personal_management`: `usuario`, `telefono`, `red_social`, `perfil_social`.

Scripts en `database/`:

| Archivo | Contenido |
| --- | --- |
| `01_create_schemas.sql` | Crea los dos esquemas. |
| `02_authentication.sql` | Tablas de autenticación. |
| `03_personal_management.sql` | Tablas de personal. |
| `04_seed_test_data.sql` | Datos ficticios de ejemplo. |

Conexión:

- `postgres` (paquete) con `ssl: 'require'`, `prepare: false`.
- Render: Session Pooler, puerto `5432`.
- Vercel: Transaction Pooler, puerto `6543`, `{ prepare: false }`.

---

## 4. Instalación local

Requisitos: Node.js 20.12+ y npm.

```bash
# Autenticación
cd srv-autenticacion
npm install
cp .env.example .env      # completa DATABASE_URL, JWT_SECRET, EmailJS y OAuth
npm start                 # http://localhost:3001

# Gestión
cd ../srv-gestion
npm install
cp .env.example .env      # DATABASE_URL y JWT_SECRET
npm start                 # http://localhost:3000

# Reportes
cd ../srv-reportes
npm install
cp .env.example .env      # JWT_SECRET y GESTION_SERVICE_URL
npm start                 # http://localhost:3002
```

Cada servicio responde en `GET /` y `GET /health` que está activo.

---

## 5. Despliegue (Render o Vercel)

### Render (recomendado)

1. Crea un **Web Service** por microservicio.
2. Conecta el repositorio y selecciona la rama correspondiente
   (`srv-autenticacion`, `srv-gestion`, `srv-reportes`).
3. Build Command: `npm install`. Start Command: `npm start`.
4. En **Environment** agrega las variables de entorno (ver sección 6).
5. Copia la URL pública HTTPS de cada servicio y actualiza:
   - `GESTION_SERVICE_URL` en `srv-reportes`.
   - `GOOGLE_CALLBACK_URL` y `FACEBOOK_CALLBACK_URL` en `srv-autenticacion`.
   - `APP_REDIRECT_URL` y `PUBLIC_BASE_URL`.

### Vercel

1. Un proyecto por microservicio.
2. En *Settings → Environments → Production → Branch Tracking* selecciona la rama.
3. Usa el dominio de producción (las URLs de preview pueden pedir login).
4. Para Supabase usa el Transaction Pooler (puerto `6543`).

> Los servicios gratuitos de Render se suspenden tras 15 minutos sin tráfico y
> tardan en despertar. El servicio de reportes reintenta y usa un timeout amplio.

---

## 6. Variables de entorno

### srv-autenticacion

| Variable | Uso |
| --- | --- |
| `PORT` | Puerto. |
| `DATABASE_URL` | PostgreSQL (esquema `authentication`). |
| `JWT_SECRET` | Firma HS256 (compartido). |
| `JWT_EXPIRES_IN` | Duración del token (ej. `1h`). |
| `EMAILJS_SERVICE_ID` | EmailJS. |
| `EMAILJS_TEMPLATE_ID` | EmailJS. |
| `EMAILJS_PUBLIC_KEY` | EmailJS. |
| `EMAILJS_PRIVATE_KEY` | EmailJS. |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | OAuth Google. |
| `GOOGLE_CALLBACK_URL` | `https://TU-SERVICIO/api/auth/google/callback`. |
| `FACEBOOK_APP_ID` / `FACEBOOK_APP_SECRET` | OAuth Facebook. |
| `FACEBOOK_CALLBACK_URL` | `https://TU-SERVICIO/api/auth/facebook/callback`. |
| `APP_REDIRECT_URL` | Destino del callback (`/api/auth/oauth/resultado` o `miapp://auth`). |
| `PUBLIC_BASE_URL` | URL pública base. |
| `CORS_ORIGIN` | Orígenes permitidos o `*`. |

### srv-gestion

| Variable | Uso |
| --- | --- |
| `PORT` | Puerto. |
| `DATABASE_URL` | PostgreSQL (esquema `personal_management`). |
| `JWT_SECRET` | Igual al de autenticación. |
| `CORS_ORIGIN` | Orígenes permitidos o `*`. |

### srv-reportes

| Variable | Uso |
| --- | --- |
| `PORT` | Puerto. |
| `JWT_SECRET` | Igual al de autenticación. |
| `GESTION_SERVICE_URL` | URL HTTPS de `srv-gestion`. |
| `GESTION_TIMEOUT_MS` | Timeout de la llamada (por defecto 15000). |
| `CORS_ORIGIN` | Orígenes permitidos o `*`. |

Nunca subas `.env` ni claves reales al repositorio. Cada servicio incluye
`.env.example` sin secretos.

---

## 7. Configuración de terceros

### EmailJS (backend)

1. Crea cuenta en <https://www.emailjs.com/> y conecta un servicio de correo (Gmail).
2. Crea una plantilla con las variables `{{to_email}}` (en *To Email*), `{{name}}`
   y `{{verification_code}}`.
3. En *Account → Security* activa las peticiones de aplicaciones que no son navegador.
4. Copia Service ID, Template ID, Public Key y Private Key a `.env`.
5. El envío se hace desde el backend con `@emailjs/nodejs`.

### Google OAuth 2.0

1. Google Cloud Console → *APIs & Services → OAuth consent screen*.
2. *Credentials → Create credentials → OAuth client ID → Web application*.
3. *Authorized redirect URI*: `https://TU-SERVICIO/api/auth/google/callback`.
4. Copia Client ID y Client Secret a `.env`.
5. Agrega tu correo como usuario de prueba mientras la app está en pruebas.

### Facebook OAuth 2.0

1. Meta for Developers → *Create App* → producto *Facebook Login*.
2. *Facebook Login → Settings → Valid OAuth Redirect URIs*:
   `https://TU-SERVICIO/api/auth/facebook/callback`.
3. Copia App ID y App Secret a `.env`.
4. En modo desarrollo solo ingresan cuentas con un rol en la app.

> Si Facebook no entrega el correo, el servicio responde con un error claro.

---

## 8. Endpoints

### Autenticación (`/api/auth`)

| Método y ruta | Entrada | Resultado |
| --- | --- | --- |
| `POST /registro` | `name`, `email`, `password` | `201` y envío de verificación; `409` si existe. |
| `POST /verificar` o `GET /verificar` | `email`, `code` | `200`; `400` inválido/vencido; `429` intentos. |
| `POST /reenviar-verificacion` | `email` | `200`. |
| `POST /login` | `email`, `password` | `200` con token; `401`; `403` sin verificar. |
| `GET /google` · `/google/callback` | — | Redirección con código de un solo uso. |
| `GET /facebook` · `/facebook/callback` | — | Redirección con código de un solo uso. |
| `POST /oauth/token` | `codigo` | `200` con JWT; `401` si es inválido/usado/vencido. |
| `GET /oauth/resultado` | `codigo` | Página HTML de prueba. |
| `GET /perfil` | Bearer token | `200` con datos de la cuenta (sin datos sensibles). |

### Gestión de personal (`/api`, todas con Bearer token)

| Método y ruta | Descripción |
| --- | --- |
| `GET /usuarios` · `GET /usuarios/:id` | Lista / detalle (con teléfonos y perfiles). |
| `GET /usuarios/completo` | Personas activas con teléfonos y perfiles (para reportes). |
| `POST /usuarios` · `PUT /usuarios/:id` · `DELETE /usuarios/:id` | CRUD (borrado lógico). |
| `GET /telefonos` · `GET /telefonos/usuario/:usuarioId` | Listados. |
| `POST /telefonos` · `PUT /telefonos/:id` · `DELETE /telefonos/:id` | CRUD. |
| `GET /redes-sociales` · `POST` · `PUT /:id` · `DELETE /:id` | CRUD (409 si tiene perfiles). |
| `GET /perfiles-sociales` · `GET /perfiles-sociales/usuario/:usuarioId` | Listados. |
| `POST /perfiles-sociales` | Crea (409 si ya existe en la red). |
| `PUT /perfiles-sociales/:redSocialId/:usuarioId` · `DELETE` igual | Actualiza / elimina. |

### Reportes (`/api/reportes`)

| Método y ruta | Descripción |
| --- | --- |
| `GET /personas` | PDF (`application/pdf`, `attachment`). Exige Bearer token. |

Códigos de error: `400` datos inválidos, `401` sin sesión, `403` cuenta sin
verificar, `404` no encontrado, `409` duplicado/relacionado, `500` interno,
`502`/`503` dependencia no disponible.

---

## 9. Patrones de diseño

| Patrón | Servicio | Archivo | Problema que resuelve | Justificación |
| --- | --- | --- | --- | --- |
| Strategy | Autenticación | `src/services/oauth/providers.js` | Distintos proveedores OAuth con el mismo contrato. | Cada proveedor encapsula su URL, token y perfil. |
| Factory Method | Autenticación | `src/services/oauth/providers.js` (`createOAuthProvider`) | Crear la estrategia según el proveedor. | Evita condicionales dispersos. |
| Adapter | Autenticación | `normalizeProfile()` | Google y Facebook devuelven perfiles distintos. | Un formato canónico común. |
| Observer | Autenticación | `src/events/event-bus.js`, `listeners.js` | Desacoplar el registro del envío de correo. | El registro publica `account.registered`. |
| Repository | Autenticación y Gestión | `src/models/*.js` | Aislar el SQL de la lógica. | Cambios de datos sin tocar servicios. |
| Chain of Responsibility | Gestión | `src/validation/validators.js` | Encadenar validaciones de entrada. | Se acumulan errores por campo (400). |
| Facade | Reportes | `src/services/reporte.service.js` | Una sola operación consulta y dibuja el PDF. | El controlador queda simple. |
| Adapter | Reportes | `src/services/gestion.client.js` | Adaptar el contrato HTTP de gestión. | Desacopla reportes de gestión. |
| Decorator (reintento) | Reportes | `src/services/gestion.client.js` | Tolerar arranque en frío/caídas. | Reintenta una vez ante 502/503. |
| Singleton | Autenticación | `src/events/event-bus.js` | Un único bus de eventos. | Estado compartido controlado. |

---

## 10. Reporte PDF

- Paquete: **`pdfkit`** (declarado en `dependencies` de `srv-reportes`).
- Instalación: `npm install pdfkit` (ya incluido en `package.json`).
- Contenido: título, fecha/hora, correo del solicitante, total, y por persona:
  nombre completo, fecha de nacimiento, edad, ciudad, teléfonos y perfiles.
- “Sin registros” cuando no hay teléfonos o perfiles.
- Paginación “Página X de Y”, tildes y eñes correctas.
- PDF de ejemplo: `docs/reporte_ejemplo.pdf` (generado con
  `node scripts/generate-sample-pdf.mjs`).

---

## 11. Colección Postman

`postman/SENA-Microservicios.postman_collection.json`. Variables:
`authUrl`, `gestionUrl`, `reportesUrl`, `token`, `email`, `password`, `nombre`,
`codigo`, `personaId`, `telefonoId`, `redSocialId`.

Incluye casos correctos y de error (401, 404, 409). El login guarda el token
automáticamente en la variable `token`.

---

## 12. Evidencias y entrega

- Capturas en `docs/evidencias/` (ver `docs/evidencias/README.md`).
- PDF de ejemplo: `docs/reporte_ejemplo.pdf`.
- Cuenta de prueba verificada: se entrega por un medio privado (no en el repo).
- Historial de commits progresivo con mensajes descriptivos.
