/**
 * Bus de eventos compartido (Singleton).
 * Implementa el patrón Observer: los servicios publican eventos de
 * dominio y los listeners reaccionan sin acoplarse directamente.
 * Soporta listeners asíncronos y espera su resultado.
 */
class EventBus {
  static #instance = null;

  #listeners = new Map();

  static getInstance() {
    if (!EventBus.#instance) {
      EventBus.#instance = new EventBus();
    }

    return EventBus.#instance;
  }

  on(event, handler) {
    if (!this.#listeners.has(event)) {
      this.#listeners.set(event, []);
    }

    this.#listeners.get(event).push(handler);

    return () => this.off(event, handler);
  }

  off(event, handler) {
    const handlers = this.#listeners.get(event);

    if (!handlers) {
      return;
    }

    this.#listeners.set(
      event,
      handlers.filter((registered) => registered !== handler)
    );
  }

  async emit(event, payload) {
    const handlers = this.#listeners.get(event) || [];

    for (const handler of handlers) {
      await handler(payload);
    }
  }
}

const eventBus = EventBus.getInstance();

export default eventBus;
