import { AppError } from '../utils/errors.js';

/**
 * Patrón Adapter: adapta el contrato HTTP del servicio de gestión al
 * formato que consume el generador de reportes.
 * Incluye control de tiempo de espera y un reintento para tolerar el
 * arranque en frío del plan gratuito de Render.
 */

const DEFAULT_TIMEOUT_MS = 15000;

function buildUrl() {
  const base = process.env.GESTION_SERVICE_URL;

  if (!base) {
    throw new AppError(
      'El servicio de reportes no tiene configurada la URL de gestión de personal',
      500
    );
  }

  const normalized = base.endsWith('/') ? base : `${base}/`;

  return new URL('api/usuarios/completo', normalized).toString();
}

async function fetchOnce(url, token, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json'
      },
      signal: controller.signal
    });

    if (response.status === 401) {
      throw new AppError(
        'El token no es válido para consultar gestión de personal',
        401
      );
    }

    if (!response.ok) {
      throw new AppError(
        'El servicio de gestión de personal respondió con un error',
        502,
        [{ estado: response.status }]
      );
    }

    const body = await response.json();

    if (!body || !Array.isArray(body.data)) {
      throw new AppError(
        'La respuesta del servicio de gestión no tiene el formato esperado',
        502
      );
    }

    return body.data;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    if (error.name === 'AbortError') {
      throw new AppError(
        'El servicio de gestión de personal no respondió a tiempo',
        503
      );
    }

    throw new AppError(
      'No fue posible comunicarse con el servicio de gestión de personal',
      502
    );
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchPersonasCompletas(token) {
  const url = buildUrl();
  const timeoutMs = Number(process.env.GESTION_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS;

  try {
    return await fetchOnce(url, token, timeoutMs);
  } catch (error) {
    const shouldRetry =
      error instanceof AppError && [502, 503].includes(error.statusCode);

    if (!shouldRetry) {
      throw error;
    }

    return fetchOnce(url, token, timeoutMs);
  }
}
