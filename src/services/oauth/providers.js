import { AppError } from '../../utils/errors.js';

/**
 * Patrón Strategy: cada proveedor OAuth implementa el mismo contrato
 * (construir URL, intercambiar código por token y obtener el perfil).
 * Patrón Factory Method: createOAuthProvider() decide qué estrategia
 * instanciar según el proveedor solicitado.
 * Patrón Adapter: normalizeProfile() convierte la respuesta particular
 * de Google o Facebook a un perfil canónico común.
 */

const REQUEST_TIMEOUT_MS = 15000;

async function requestJson(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });

    const text = await response.text();
    let data = null;

    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }

    if (!response.ok) {
      const providerMessage =
        data?.error_description ||
        data?.error?.message ||
        data?.error ||
        `HTTP ${response.status}`;

      throw new AppError(
        'El proveedor OAuth rechazó la solicitud',
        502,
        [String(providerMessage).slice(0, 200)]
      );
    }

    return data ?? {};
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    if (error.name === 'AbortError') {
      throw new AppError('El proveedor OAuth no respondió a tiempo', 502);
    }

    throw new AppError('No fue posible comunicarse con el proveedor OAuth', 502);
  } finally {
    clearTimeout(timer);
  }
}

function requireEnv(names) {
  const missing = names.filter((name) => !process.env[name]);

  if (missing.length > 0) {
    throw new AppError(
      'El proveedor OAuth no está configurado en el servidor',
      503,
      missing.map((name) => ({ campo: name, mensaje: 'Variable de entorno faltante' }))
    );
  }
}

class BaseOAuthProvider {
  get name() {
    throw new Error('El proveedor debe definir su nombre');
  }

  get scopes() {
    return [];
  }

  buildAuthorizeUrl() {
    throw new Error('El proveedor debe implementar buildAuthorizeUrl');
  }

  async exchangeCodeForToken() {
    throw new Error('El proveedor debe implementar exchangeCodeForToken');
  }

  async fetchProfile() {
    throw new Error('El proveedor debe implementar fetchProfile');
  }

  normalizeProfile() {
    throw new Error('El proveedor debe implementar normalizeProfile');
  }
}

export class GoogleOAuthProvider extends BaseOAuthProvider {
  constructor({ clientId, clientSecret, callbackUrl }) {
    super();
    this.clientId = clientId;
    this.clientSecret = clientSecret;
    this.callbackUrl = callbackUrl;
  }

  get name() {
    return 'google';
  }

  get scopes() {
    return ['openid', 'email', 'profile'];
  }

  buildAuthorizeUrl(state) {
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.callbackUrl,
      response_type: 'code',
      scope: this.scopes.join(' '),
      state,
      access_type: 'online',
      prompt: 'select_account'
    });

    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  async exchangeCodeForToken(code) {
    const body = new URLSearchParams({
      code,
      client_id: this.clientId,
      client_secret: this.clientSecret,
      redirect_uri: this.callbackUrl,
      grant_type: 'authorization_code'
    });

    const data = await requestJson('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString()
    });

    if (!data.access_token) {
      throw new AppError('Google no entregó un token de acceso', 502);
    }

    return data.access_token;
  }

  async fetchProfile(accessToken) {
    const data = await requestJson(
      'https://openidconnect.googleapis.com/v1/userinfo',
      {
        headers: { Authorization: `Bearer ${accessToken}` }
      }
    );

    return this.normalizeProfile(data);
  }

  normalizeProfile(raw) {
    return {
      provider: this.name,
      providerUserId: raw.sub ? String(raw.sub) : null,
      email: raw.email ? raw.email.trim().toLowerCase() : null,
      name: raw.name || raw.given_name || 'Usuario de Google',
      emailVerified: raw.email_verified === true
    };
  }
}

export class FacebookOAuthProvider extends BaseOAuthProvider {
  constructor({ clientId, clientSecret, callbackUrl }) {
    super();
    this.clientId = clientId;
    this.clientSecret = clientSecret;
    this.callbackUrl = callbackUrl;
  }

  get name() {
    return 'facebook';
  }

  get scopes() {
    return ['email', 'public_profile'];
  }

  buildAuthorizeUrl(state) {
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.callbackUrl,
      response_type: 'code',
      scope: this.scopes.join(','),
      state
    });

    return `https://www.facebook.com/v19.0/dialog/oauth?${params.toString()}`;
  }

  async exchangeCodeForToken(code) {
    const params = new URLSearchParams({
      client_id: this.clientId,
      client_secret: this.clientSecret,
      redirect_uri: this.callbackUrl,
      code
    });

    const data = await requestJson(
      `https://graph.facebook.com/v19.0/oauth/access_token?${params.toString()}`
    );

    if (!data.access_token) {
      throw new AppError('Facebook no entregó un token de acceso', 502);
    }

    return data.access_token;
  }

  async fetchProfile(accessToken) {
    const params = new URLSearchParams({
      fields: 'id,name,email',
      access_token: accessToken
    });

    const data = await requestJson(
      `https://graph.facebook.com/me?${params.toString()}`
    );

    return this.normalizeProfile(data);
  }

  normalizeProfile(raw) {
    return {
      provider: this.name,
      providerUserId: raw.id ? String(raw.id) : null,
      email: raw.email ? raw.email.trim().toLowerCase() : null,
      name: raw.name || 'Usuario de Facebook',
      // Facebook no expone un flag de verificación: si entrega el correo,
      // se considera válido porque la cuenta ya fue autenticada.
      emailVerified: Boolean(raw.email)
    };
  }
}

export function createOAuthProvider(provider) {
  const normalized = String(provider || '').toLowerCase();

  if (normalized === 'google') {
    requireEnv(['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'GOOGLE_CALLBACK_URL']);

    return new GoogleOAuthProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackUrl: process.env.GOOGLE_CALLBACK_URL
    });
  }

  if (normalized === 'facebook') {
    requireEnv([
      'FACEBOOK_APP_ID',
      'FACEBOOK_APP_SECRET',
      'FACEBOOK_CALLBACK_URL'
    ]);

    return new FacebookOAuthProvider({
      clientId: process.env.FACEBOOK_APP_ID,
      clientSecret: process.env.FACEBOOK_APP_SECRET,
      callbackUrl: process.env.FACEBOOK_CALLBACK_URL
    });
  }

  throw new AppError('Proveedor OAuth no soportado', 400);
}
