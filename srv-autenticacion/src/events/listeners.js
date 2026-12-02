import eventBus from './event-bus.js';
import { requestVerification } from '../services/verification.service.js';

let registered = false;

/**
 * Registro de listeners de dominio (Observer).
 * Cuando se crea una cuenta se dispara el envío del código de
 * verificación, sin que el registro conozca los detalles del correo.
 */
export function registerEventListeners() {
  if (registered) {
    return;
  }

  registered = true;

  eventBus.on('account.registered', async ({ account }) => {
    await requestVerification(account);
  });
}
