# Evidencias — Backend SENA

Capturas del proyecto desplegado en Render. No se incluyen contraseñas, claves
privadas ni tokens vigentes. Los JWT que aparecen en algunas capturas son tokens
de prueba y ya están vencidos.

## Enlaces de los servicios

| Servicio | URL | Health |
| --- | --- | --- |
| Autenticación | <https://sena-auth-api.onrender.com> | <https://sena-auth-api.onrender.com/health> |
| Gestión | <https://sena-gestion-api.onrender.com> | <https://sena-gestion-api.onrender.com/health> |
| Reportes | <https://sena-reportes-api.onrender.com> | <https://sena-reportes-api.onrender.com/health> |

## 1. Despliegue de los tres servicios

| Archivo | Contenido |
| --- | --- |
| `despliegueApis.png` | Panel de Render con `sena-auth-api`, `sena-gestion-api` y `sena-reportes-api` en estado **Deployed**. |
| `srvGestiondesplegue.png` | `GET https://sena-gestion-api.onrender.com/health` → `200`. |
| `despligue_reportes10.png` | `GET https://sena-reportes-api.onrender.com` → `200`. |

## 2. Registro y verificación por correo

| Archivo | Contenido |
| --- | --- |
| `datosInvalidosDeRegistro.png` | `POST /api/auth/register` con datos incompletos → `400` con `detalles`. |
| `comprobacion_login5.png` | `POST /api/auth/login` → `200` con JWT y usuario verificado. |

Pendiente de adjuntar (si se desea completar esta evidencia):

- Captura del registro exitoso (`201`).
- Captura del correo real con el código de verificación.

## 3. Login tradicional, Google y Facebook

| Archivo | Contenido |
| --- | --- |
| `comprobacion_login5.png` | Login tradicional (`200`) con JWT. |
| `valuidacionTpken7.png` | `GET /api/auth/me` con el JWT → `200` (“Token válido”). |
| `evidenciaGogle1.png` | Selector de cuenta de Google. |
| `evidenciagogle2.png` | Callback con código de un solo uso (Google). |
| `utilizacionCodigoGoogle3.png` | `POST /api/auth/oauth/token` con el código de Google → JWT. |
| `validacionTokenGoogle4.png` | `GET /api/auth/me` con el JWT de Google → `200`. |
| `evidencia_login_facebook.png` | Callback con código de un solo uso (Facebook). |
| `facebookUtilizacionCodigo.png` | `POST /api/auth/oauth/token` con el código de Facebook → JWT. |
| `facebook_pruebaToken.png` | `GET /api/auth/me` con el JWT de Facebook → `200`. |

## 4. CRUD de personas, teléfonos, redes sociales y perfiles

| Archivo | Contenido |
| --- | --- |
| `GestionUsuariosPrueba.png` | `GET https://sena-gestion-api.onrender.com/api/usuarios` con Bearer → `200` con las personas. |

La colección Postman incluye las operaciones de creación, actualización y
eliminación de personas, teléfonos, redes sociales y perfiles sociales, además de
los casos `400`, `401`, `404` y `409`.

Pendiente de adjuntar (si se desea completar esta evidencia):

- `POST/PUT/DELETE` de personas.
- CRUD de teléfonos.
- CRUD de redes sociales (incluye `409` al eliminar una red con perfiles).
- CRUD de perfiles sociales (incluye `409` por duplicado).

## 5. Manejo de errores

| Archivo | Contenido |
| --- | --- |
| `datosInvalidosDeRegistro.png` | `400` por datos inválidos. |
| `tokenNoProrcionado.png` | `401` sin `Authorization`. |
| `tokenInvalidoOVencido.png` | `401` con token inválido o vencido. |

Pendiente de adjuntar (si se desea completar esta evidencia): `404` y `409`.

## 6. Generación y descarga del PDF

| Archivo | Contenido |
| --- | --- |
| `creacionDePDF.png` | `GET https://sena-reportes-api.onrender.com/api/reportes/personas` → `200` con el PDF renderizado. |
| [`../reporte_ejemplo.pdf`](../reporte_ejemplo.pdf) | PDF de ejemplo generado por el sistema (`scripts/generate-sample-pdf.mjs`). |
