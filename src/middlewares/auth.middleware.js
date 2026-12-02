import jwt from 'jsonwebtoken';

/**
 * Verifica el JWT compartido. El token del usuario se guarda en
 * req.token para reenviarlo al servicio de gestión de personal.
 */
export function verifyToken(req, res, next) {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Token de acceso no proporcionado',
      detalles: []
    });
  }

  const token = authorization.slice('Bearer '.length).trim();

  if (!process.env.JWT_SECRET) {
    console.error('Falta configurar JWT_SECRET');

    return res.status(500).json({
      error: 'Error de configuración del servidor',
      detalles: []
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256']
    });

    req.user = {
      id: decoded.sub,
      email: decoded.email
    };
    req.token = token;

    return next();
  } catch {
    return res.status(401).json({
      error: 'Token inválido o vencido',
      detalles: []
    });
  }
}
