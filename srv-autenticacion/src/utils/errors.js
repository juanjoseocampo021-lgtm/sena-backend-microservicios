/**
 * Error de aplicación con código HTTP y detalles de validación.
 * El manejador central lo traduce a la respuesta JSON uniforme.
 */
export class AppError extends Error {
  constructor(message, statusCode = 500, detalles = []) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.detalles = Array.isArray(detalles) ? detalles : [detalles];
  }
}

/**
 * Envuelve un controlador async para que sus errores lleguen al
 * manejador central sin repetir try/catch en cada función.
 */
export function asyncHandler(handler) {
  return function wrapped(req, res, next) {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

export function notFoundHandler(req, res) {
  return res.status(404).json({
    error: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
    detalles: []
  });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      error: error.message,
      detalles: error.detalles
    });
  }

  if (error?.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'El cuerpo de la petición no es un JSON válido',
      detalles: []
    });
  }

  console.error('[srv-autenticacion] Error no controlado:', error);

  return res.status(500).json({
    error: 'Error interno del servidor',
    detalles: []
  });
}
