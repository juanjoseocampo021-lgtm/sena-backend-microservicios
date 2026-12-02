# srv-reportes

Microservicio de reportes (puerto local 3002). Consulta por HTTPS al servicio de
gestión y genera un PDF con todo el personal activo. No se conecta a la base de
datos.

## Requisitos

- Node.js 20.12 o superior.
- `srv-gestion` desplegado y accesible por HTTPS.

## Paquete para el PDF

Se usa **`pdfkit`** (instalado con `npm install pdfkit`, declarado en
`dependencies`). Permite tildes, eñes, paginación y generación en memoria.

## Instalación y ejecución

```bash
npm install
cp .env.example .env   # JWT_SECRET y GESTION_SERVICE_URL
npm start              # o npm run dev
```

`GET /` y `GET /health` confirman que el servicio está activo.

## Variables de entorno

| Variable | Descripción |
| --- | --- |
| `PORT` | Puerto (3002 en local). |
| `JWT_SECRET` | Igual al de autenticación y gestión. |
| `GESTION_SERVICE_URL` | URL pública HTTPS de `srv-gestion`. |
| `GESTION_TIMEOUT_MS` | Tiempo de espera (por defecto 15000). |
| `CORS_ORIGIN` | Orígenes permitidos o `*`. |

## Endpoint

| Método y ruta | Descripción |
| --- | --- |
| `GET /api/reportes/personas` | Devuelve `application/pdf` con `Content-Disposition: attachment`. Exige JWT. |

Comportamiento:

- Sin token válido: `401` en JSON.
- Si gestión no responde: `502` o `503` en JSON (nunca un PDF incompleto).
- Si no hay personas: PDF que lo indica.
- Nombre del archivo: `reporte_personas_AAAA-MM-DD.pdf`.

## Patrones usados

- **Facade**: `src/services/reporte.service.js` (`generarReportePersonas`).
- **Adapter**: `src/services/gestion.client.js` adapta el contrato HTTP de gestión.
- **Decorator (reintento)**: el cliente reintenta una vez ante 502/503.

## Respuestas de error

```json
{ "error": "mensaje", "detalles": [] }
```
