# srv-autenticacion

Microservicio de autenticación (puerto local 3001). Registra cuentas, verifica
el correo con EmailJS, permite ingreso con Google y Facebook (OAuth 2.0
Authorization Code) y emite el JWT propio del sistema (HS256).

## Requisitos

- Node.js 20.12 o superior.
- Una base PostgreSQL (Supabase) con el esquema `authentication`.
- Credenciales de EmailJS.
- Credenciales OAuth de Google y Facebook (opcionales hasta configurarlas).

## Instalación y ejecución

```bash
npm install
cp .env.example .env   # completa los valores reales
npm start              # o npm run dev
```

`GET /` y `GET /health` confirman que el servicio está activo.

## Variables de entorno

Ver `.env.example`. Las principales:

| Variable | Descripción |
| --- | --- |
| `PORT` | Puerto (3001 en local). |
| `DATABASE_URL` | Cadena de conexión PostgreSQL (pooler de Supabase). |
| `JWT_SECRET` | Clave compartida por los tres servicios. |
| `JWT_EXPIRES_IN` | Duración del token (por ejemplo `1h`). |
| `EMAILJS_*` | Service ID, Template ID, Public Key y Private Key. |
| `GOOGLE_CLIENT_ID/SECRET/CALLBACK_URL` | Credenciales OAuth de Google. |
| `FACEBOOK_APP_ID/SECRET/CALLBACK_URL` | Credenciales OAuth de Facebook. |
| `APP_REDIRECT_URL` | Destino del callback con el código de un solo uso. |
| `PUBLIC_BASE_URL` | URL pública base del servicio. |
| `CORS_ORIGIN` | Orígenes permitidos (separados por coma) o `*`. |

## Endpoints

| Método y ruta | Descripción |
| --- | --- |
| `POST /api/auth/registro` (alias `/register`) | Registro y envío del código. |
| `POST /api/auth/verificar` / `GET /api/auth/verificar` | Verificación por código. |
| `POST /api/auth/reenviar-verificacion` | Reenvío (anula el anterior). |
| `POST /api/auth/login` | Login por correo, entrega el JWT. |
| `GET /api/auth/google` · `/google/callback` | OAuth con Google. |
| `GET /api/auth/facebook` · `/facebook/callback` | OAuth con Facebook. |
| `POST /api/auth/oauth/token` | Canjea el código de un solo uso por el JWT. |
| `GET /api/auth/oauth/resultado` | Página de prueba que muestra el código. |
| `GET /api/auth/perfil` | Perfil de la cuenta autenticada (sin datos sensibles). |

## Patrones usados

- **Strategy**: `src/services/oauth/providers.js` (Google y Facebook).
- **Factory Method**: `createOAuthProvider()` en el mismo archivo.
- **Adapter**: `normalizeProfile()` convierte cada perfil a un formato común.
- **Observer**: `src/events/event-bus.js` + `listeners.js` (evento de registro → correo).
- **Repository**: `src/models/*.js` aíslan el SQL.

## Respuestas de error

Formato uniforme en todos los servicios:

```json
{ "error": "mensaje", "detalles": [] }
```
