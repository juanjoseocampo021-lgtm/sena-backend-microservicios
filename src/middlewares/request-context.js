import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';

/**
 * Contexto por petición. Permite correlacionar todos los logs de una
 * misma solicitud mediante un requestId, sin pasarlo como parámetro
 * por todas las capas. Si el cliente envía X-Request-Id se respeta.
 */
const storage = new AsyncLocalStorage();

export function requestContext(req, res, next) {
  const header = req.get('X-Request-Id');
  const requestId =
    header && header.trim()
      ? header.trim().slice(0, 128)
      : randomUUID();

  res.setHeader('X-Request-Id', requestId);
  storage.run({ requestId }, next);
}

export function getRequestId() {
  return storage.getStore()?.requestId ?? null;
}
