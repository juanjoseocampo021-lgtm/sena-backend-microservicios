import { asyncHandler, AppError } from '../utils/errors.js';
import {
  startAuthorization,
  handleCallback,
  exchangeOAuthCode
} from '../services/oauth.service.js';
import { validateOAuthCodeInput } from '../validation/auth.validators.js';

function resolveRedirectBase() {
  const raw = process.env.APP_REDIRECT_URL || '/api/auth/oauth/resultado';

  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) {
    return raw;
  }

  const base =
    process.env.PUBLIC_BASE_URL ||
    `http://localhost:${process.env.PORT || 3001}`;

  return new URL(raw, base).toString();
}

function buildRedirectTarget(params) {
  const url = new URL(resolveRedirectBase());

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, String(value));
    }
  }

  return url.toString();
}

function startController(provider) {
  return asyncHandler(async (req, res) => {
    const authorizeUrl = await startAuthorization(provider);
    return res.redirect(authorizeUrl);
  });
}

function callbackController(provider) {
  return asyncHandler(async (req, res) => {
    try {
      const { code, state, error, error_description: errorDescription } =
        req.query;

      const result = await handleCallback(provider, {
        code,
        state,
        error: error || errorDescription
      });

      return res.redirect(buildRedirectTarget({ codigo: result.code }));
    } catch (caught) {
      if (caught instanceof AppError) {
        return res.redirect(buildRedirectTarget({ error: caught.message }));
      }

      throw caught;
    }
  });
}

export const googleStart = startController('google');
export const googleCallback = callbackController('google');
export const facebookStart = startController('facebook');
export const facebookCallback = callbackController('facebook');

export const oauthToken = asyncHandler(async (req, res) => {
  const { code } = validateOAuthCodeInput(req.body);
  const data = await exchangeOAuthCode(code);

  return res.status(200).json({
    status: 'OK',
    message: 'Token emitido correctamente',
    data
  });
});

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function oauthResult(req, res) {
  const codigo = req.query.codigo;
  const error = req.query.error;

  const bloqueContenido = error
    ? `<p class="error">No se pudo completar el ingreso: ${escapeHtml(error)}</p>`
    : codigo
      ? `<p>Código de un solo uso recibido:</p>
         <pre>${escapeHtml(codigo)}</pre>
         <p>Envíalo a <code>POST /api/auth/oauth/token</code> (campo <code>codigo</code>) para obtener el JWT. Vence en 5 minutos y solo se puede usar una vez.</p>`
      : '<p>No se recibió ningún código.</p>';

  res.type('html').status(error ? 400 : 200).send(`<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Resultado OAuth - srv-autenticacion</title>
    <style>
      body { font-family: system-ui, sans-serif; max-width: 640px; margin: 48px auto; padding: 0 16px; color: #1f2937; }
      h1 { font-size: 1.4rem; }
      pre { background: #f3f4f6; padding: 12px; border-radius: 8px; word-break: break-all; white-space: pre-wrap; }
      code { background: #f3f4f6; padding: 2px 4px; border-radius: 4px; }
      .error { color: #b91c1c; font-weight: 600; }
      .hint { color: #6b7280; font-size: 0.9rem; }
    </style>
  </head>
  <body>
    <h1>Resultado del ingreso OAuth</h1>
    ${bloqueContenido}
    <p class="hint">Esta ruta existe para probar el flujo desde el navegador. En producción la app móvil recibe el código mediante su enlace profundo.</p>
  </body>
</html>`);
}
