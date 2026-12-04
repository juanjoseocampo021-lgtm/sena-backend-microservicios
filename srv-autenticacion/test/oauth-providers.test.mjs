import test from 'node:test';
import assert from 'node:assert/strict';

import { createOAuthProvider } from '../src/services/oauth/providers.js';

process.env.GOOGLE_CLIENT_ID = 'google-client-id';
process.env.GOOGLE_CLIENT_SECRET = 'google-secret';
process.env.GOOGLE_CALLBACK_URL =
  'https://example.test/api/auth/google/callback';
process.env.FACEBOOK_APP_ID = 'facebook-app-id';
process.env.FACEBOOK_APP_SECRET = 'facebook-secret';
process.env.FACEBOOK_CALLBACK_URL =
  'https://example.test/api/auth/facebook/callback';

test('Google: la URL de autorización conserva el state exacto', () => {
  const provider = createOAuthProvider('google');
  const state = 'a'.repeat(64);
  const url = new URL(provider.buildAuthorizeUrl(state));

  assert.equal(url.origin, 'https://accounts.google.com');
  assert.equal(url.searchParams.get('state'), state);
  assert.equal(
    url.searchParams.get('redirect_uri'),
    process.env.GOOGLE_CALLBACK_URL
  );
  assert.equal(url.searchParams.get('response_type'), 'code');
  assert.equal(url.searchParams.get('scope'), 'openid email profile');
  assert.equal(url.searchParams.get('client_id'), process.env.GOOGLE_CLIENT_ID);
});

test('Facebook: la URL de autorización conserva el state exacto', () => {
  const provider = createOAuthProvider('facebook');
  const state = 'b'.repeat(64);
  const url = new URL(provider.buildAuthorizeUrl(state));

  assert.equal(url.origin, 'https://www.facebook.com');
  assert.equal(url.pathname, '/v19.0/dialog/oauth');
  assert.equal(url.searchParams.get('state'), state);
  assert.equal(
    url.searchParams.get('redirect_uri'),
    process.env.FACEBOOK_CALLBACK_URL
  );
  assert.equal(url.searchParams.get('scope'), 'email,public_profile');
  assert.equal(
    url.searchParams.get('client_id'),
    process.env.FACEBOOK_APP_ID
  );
});

test('Un proveedor no soportado se rechaza', () => {
  assert.throws(() => createOAuthProvider('twitter'), /no soportado/i);
});
