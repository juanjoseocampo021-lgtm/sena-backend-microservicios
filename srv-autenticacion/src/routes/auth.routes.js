import { Router } from 'express';
import rateLimit from 'express-rate-limit';

import {
  register,
  login,
  verifyEmail,
  resendVerification
} from '../controllers/auth.controller.js';
import { getCurrentSession } from '../controllers/session.controller.js';
import { getProfile } from '../controllers/account.controller.js';
import {
  googleStart,
  googleCallback,
  facebookStart,
  facebookCallback,
  oauthToken,
  oauthResult
} from '../controllers/oauth.controller.js';
import { verifyToken } from '../middlewares/auth.middleware.js';

const router = Router();

const verificationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    error: 'Demasiadas solicitudes. Intenta nuevamente en 15 minutos.',
    detalles: []
  }
});

// Registro e inicio de sesión por correo
router.post('/register', register);
router.post('/registro', register);
router.post('/login', login);

// Verificación de correo (código por POST o enlace por GET)
router.post('/verify-email', verificationLimiter, verifyEmail);
router.post('/verificar', verificationLimiter, verifyEmail);
router.get('/verificar', verificationLimiter, verifyEmail);
router.post('/resend-verification', verificationLimiter, resendVerification);
router.post(
  '/reenviar-verificacion',
  verificationLimiter,
  resendVerification
);

// OAuth 2.0 (Authorization Code)
router.get('/google', googleStart);
router.get('/google/callback', googleCallback);
router.get('/facebook', facebookStart);
router.get('/facebook/callback', facebookCallback);
router.post('/oauth/token', verificationLimiter, oauthToken);
router.get('/oauth/resultado', oauthResult);

// Sesión
router.get('/perfil', verifyToken, getProfile);
router.get('/me', verifyToken, getCurrentSession);

export default router;
