import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const dotenv = require('dotenv');

dotenv.config({
  path: fileURLToPath(new URL('../.env', import.meta.url))
});

const enabled =
  process.env.RUN_DB_TESTS === '1' && Boolean(process.env.DATABASE_URL);

const sha256 = (value) => createHash('sha256').update(value).digest('hex');

function jsonResponse(body, status) {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify(body)
  };
}

/**
 * Sustituye fetch global para simular Google/Facebook, dejando pasar
 * las peticiones que van al servidor de prueba local.
 */
function installProviderMock({ runId, realFetch }) {
  const state = { calls: { token: 0, profile: 0 }, fail: false };

  globalThis.fetch = async (url, options) => {
    const target = String(url);

    if (target.startsWith('http://127.0.0.1') || target.startsWith('http://localhost')) {
      return realFetch(url, options);
    }

    if (state.fail) {
      return jsonResponse(
        { error: { message: 'invalid code (mock)' } },
        400
      );
    }

    if (
      target.includes('/oauth/access_token') ||
      target.includes('oauth2.googleapis.com/token')
    ) {
      state.calls.token += 1;
      return jsonResponse({ access_token: 'mock-access-token' }, 200);
    }

    if (target.includes('graph.facebook.com/me')) {
      state.calls.profile += 1;
      return jsonResponse(
        {
          id: `fb-${runId}`,
          name: 'Facebook Test',
          email: `fb-${runId}@example.test`
        },
        200
      );
    }

    if (target.includes('openidconnect.googleapis.com')) {
      state.calls.profile += 1;
      return jsonResponse(
        {
          sub: `google-${runId}`,
          name: 'Google Test',
          email: `google-${runId}@example.test`,
          email_verified: true
        },
        200
      );
    }

    return jsonResponse({ error: 'unexpected url' }, 404);
  };

  return state;
}

test('OAuth callback: idempotencia, proveedor guardado y login', { skip: !enabled }, async (t) => {
  process.env.JWT_SECRET ||= 'test-secret';
  process.env.GOOGLE_CLIENT_ID ||= 'test-google-id';
  process.env.GOOGLE_CLIENT_SECRET ||= 'test-google-secret';
  process.env.GOOGLE_CALLBACK_URL ||=
    'http://localhost/api/auth/google/callback';
  process.env.FACEBOOK_APP_ID ||= 'test-facebook-id';
  process.env.FACEBOOK_APP_SECRET ||= 'test-facebook-secret';
  process.env.FACEBOOK_CALLBACK_URL ||=
    'http://localhost/api/auth/facebook/callback';

  const { default: sql } = await import('../src/config/database.js');
  const { default: app } = await import('../src/app.js');
  const { startAuthorization } = await import('../src/services/oauth.service.js');

  const runId = `${Date.now().toString(36)}${Math.random()
    .toString(36)
    .slice(2, 8)}`;

  const stateHashes = [];
  const emails = new Set([
    `fb-${runId}@example.test`,
    `google-${runId}@example.test`,
    `login-${runId}@example.test`
  ]);

  const realFetch = globalThis.fetch;

  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));

  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  process.env.PUBLIC_BASE_URL = baseUrl;

  t.after(async () => {
    await new Promise((resolve) => {
      server.close(() => resolve());

      if (typeof server.closeAllConnections === 'function') {
        server.closeAllConnections();
      }
    });

    globalThis.fetch = realFetch;

    for (const email of emails) {
      await sql`DELETE FROM authentication.accounts WHERE email = ${email}`;
    }

    for (const hash of stateHashes) {
      await sql`DELETE FROM authentication.oauth_states WHERE state_hash = ${hash}`;
    }

    await sql.end({ timeout: 5 });
  });

  async function createState(provider) {
    const authorizeUrl = await startAuthorization(provider);
    const state = new URL(authorizeUrl).searchParams.get('state');

    assert.ok(state, 'el proveedor debe generar un state');

    stateHashes.push(sha256(state));

    return state;
  }

  function callback(provider, params) {
    const url = new URL(`${baseUrl}/api/auth/${provider}/callback`);

    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, value);
    }

    return realFetch(url, { redirect: 'manual' });
  }

  function redirectParams(response) {
    const location = response.headers.get('location');

    assert.ok(location, 'la respuesta debe incluir Location');

    return new URL(location).searchParams;
  }

  await t.test(
    'Facebook: el state se consume una sola vez y el duplicado devuelve el mismo código',
    async () => {
      const mock = installProviderMock({ runId, realFetch });
      const state = await createState('facebook');
      const code = `fb-code-${runId}`;

      const first = await callback('facebook', { code, state });

      assert.equal(first.status, 302);

      const firstParams = redirectParams(first);
      const firstCode = firstParams.get('codigo');

      assert.ok(firstCode, `esperaba codigo, obtuve: ${firstParams.get('error')}`);
      assert.deepEqual(mock.calls, { token: 1, profile: 1 });

      const second = await callback('facebook', { code, state });

      assert.equal(second.status, 302);

      const secondParams = redirectParams(second);
      const secondCode = secondParams.get('codigo');

      assert.equal(
        secondCode,
        firstCode,
        'el duplicado debe devolver el mismo código de un solo uso'
      );
      assert.deepEqual(
        mock.calls,
        { token: 1, profile: 1 },
        'el duplicado no debe volver a canjear con el proveedor'
      );

      const [row] = await sql`
        SELECT used_at
        FROM authentication.oauth_states
        WHERE state_hash = ${sha256(state)}
      `;

      assert.ok(row.used_at, 'el state debe quedar marcado como usado');
    }
  );

  await t.test(
    'State reutilizado con otro código del proveedor se rechaza',
    async () => {
      installProviderMock({ runId, realFetch });
      const state = await createState('facebook');

      const first = await callback('facebook', {
        code: `fb-a-${runId}`,
        state
      });

      assert.ok(redirectParams(first).get('codigo'));

      const reuse = await callback('facebook', {
        code: `fb-b-${runId}`,
        state
      });

      const params = redirectParams(reuse);

      assert.equal(params.get('codigo'), null);
      assert.match(params.get('error') || '', /ya fue utilizado/i);
    }
  );

  await t.test(
    'Facebook funciona con el proveedor guardado aunque la ruta sea Google',
    async () => {
      installProviderMock({ runId, realFetch });
      const state = await createState('facebook');

      const response = await callback('google', {
        code: `fb-via-google-${runId}`,
        state
      });

      const params = redirectParams(response);

      assert.ok(
        params.get('codigo'),
        `esperaba codigo, obtuve: ${params.get('error')}`
      );
    }
  );

  await t.test('Google sigue funcionando', async () => {
    installProviderMock({ runId, realFetch });
    const state = await createState('google');

    const response = await callback('google', {
      code: `google-code-${runId}`,
      state
    });

    const params = redirectParams(response);

    assert.ok(
      params.get('codigo'),
      `esperaba codigo, obtuve: ${params.get('error')}`
    );
  });

  await t.test(
    'El error del canje se muestra y el state se libera para reintentar',
    async () => {
      const mock = installProviderMock({ runId, realFetch });
      const state = await createState('facebook');
      const code = `bad-${runId}`;

      mock.fail = true;

      const failed = await callback('facebook', { code, state });
      const failedParams = redirectParams(failed);

      assert.equal(failedParams.get('codigo'), null);
      assert.match(failedParams.get('error') || '', /rechaz/i);

      const [row] = await sql`
        SELECT used_at
        FROM authentication.oauth_states
        WHERE state_hash = ${sha256(state)}
      `;

      assert.equal(row.used_at, null, 'el state debe liberarse tras el fallo');

      mock.fail = false;

      const retry = await callback('facebook', { code, state });
      const retryParams = redirectParams(retry);

      assert.ok(
        retryParams.get('codigo'),
        `el reintento debe emitir código, obtuve: ${retryParams.get('error')}`
      );
    }
  );

  await t.test(
    'El código de un solo uso se canjea por JWT una sola vez',
    async () => {
      installProviderMock({ runId, realFetch });
      const state = await createState('facebook');

      const response = await callback('facebook', {
        code: `one-time-${runId}`,
        state
      });

      const code = redirectParams(response).get('codigo');

      assert.ok(code, 'debe emitirse un código de un solo uso');

      const tokenResponse = await realFetch(`${baseUrl}/api/auth/oauth/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigo: code })
      });

      assert.equal(tokenResponse.status, 200);

      const tokenBody = await tokenResponse.json();

      assert.ok(tokenBody.data.token);

      const again = await realFetch(`${baseUrl}/api/auth/oauth/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigo: code })
      });

      assert.equal(again.status, 401);
    }
  );

  await t.test('El login tradicional sigue funcionando', async () => {
    const bcrypt = (await import('bcrypt')).default;
    const email = `login-${runId}@example.test`;
    const password = 'Password123';
    const passwordHash = await bcrypt.hash(password, 12);

    await sql`
      INSERT INTO authentication.accounts (email, name, password_hash, verified_at)
      VALUES (${email}, 'Login Test', ${passwordHash}, NOW())
    `;

    const response = await realFetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    assert.equal(response.status, 200);

    const body = await response.json();

    assert.ok(body.data.token);
  });
});
