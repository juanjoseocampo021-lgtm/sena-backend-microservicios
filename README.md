# srv-gestion

Microservicio de gestión de personal (puerto local 3000). Administra personas,
teléfonos, redes sociales y perfiles sociales en el esquema
`personal_management` de PostgreSQL. Verifica el JWT por sí mismo.

## Requisitos

- Node.js 20.12 o superior.
- Base PostgreSQL (Supabase) con el esquema `personal_management`.

## Instalación y ejecución

```bash
npm install
cp .env.example .env   # DATABASE_URL y JWT_SECRET
npm start              # o npm run dev
```

`GET /` y `GET /health` confirman que el servicio está activo.

## Variables de entorno

| Variable | Descripción |
| --- | --- |
| `PORT` | Puerto (3000 en local). |
| `DATABASE_URL` | Cadena de conexión PostgreSQL. |
| `JWT_SECRET` | Igual al de autenticación. |
| `CORS_ORIGIN` | Orígenes permitidos o `*`. |

## Endpoints (todos exigen `Authorization: Bearer <token>`)

| Método y ruta | Descripción |
| --- | --- |
| `GET /api/usuarios` | Lista personas activas. |
| `GET /api/usuarios/completo` | Personas activas con teléfonos y perfiles (para reportes). |
| `GET /api/usuarios/:id` | Detalle con teléfonos y perfiles. |
| `POST /api/usuarios` | Crea persona. |
| `PUT /api/usuarios/:id` | Actualiza persona. |
| `DELETE /api/usuarios/:id` | Borrado lógico (`estado = 0`). |
| `GET /api/telefonos` | Lista teléfonos de personas activas. |
| `GET /api/telefonos/usuario/:usuarioId` | Teléfonos de una persona. |
| `POST /api/telefonos` | Crea teléfono. |
| `PUT /api/telefonos/:id` | Actualiza teléfono. |
| `DELETE /api/telefonos/:id` | Elimina teléfono. |
| `GET /api/redes-sociales` | Lista redes sociales. |
| `POST /api/redes-sociales` | Crea red social. |
| `PUT /api/redes-sociales/:id` | Actualiza red social. |
| `DELETE /api/redes-sociales/:id` | Elimina red (409 si tiene perfiles). |
| `GET /api/perfiles-sociales` | Lista perfiles. |
| `GET /api/perfiles-sociales/usuario/:usuarioId` | Perfiles de una persona. |
| `POST /api/perfiles-sociales` | Crea perfil (409 si ya existe). |
| `PUT /api/perfiles-sociales/:redSocialId/:usuarioId` | Actualiza perfil. |
| `DELETE /api/perfiles-sociales/:redSocialId/:usuarioId` | Elimina perfil. |

## Reglas de negocio

- Borrado lógico de personas y listados solo de activas.
- La edad se calcula en el servidor; la fecha no puede ser futura.
- Tipos de teléfono: `Celular`, `Fijo`, `Trabajo`, `Otro`.
- Una persona no puede tener dos perfiles en la misma red (409).
- No se elimina una red con perfiles asociados (409).

## Patrones usados

- **Repository**: `src/models/*.js`.
- **Chain of Responsibility**: validadores encadenados en `src/validation/validators.js`.
- **Encapsulamiento**: entidades con campos privados en `src/domain/*.js`.

## Respuestas de error

```json
{ "error": "mensaje", "detalles": [{ "campo": "campo", "mensaje": "detalle" }] }
```
