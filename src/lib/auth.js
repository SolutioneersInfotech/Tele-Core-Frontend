const AUTH_STORAGE_KEY = 'telecore_oidc_session';
const PKCE_STATE_KEY = 'telecore_pkce_state';
const USED_CODES_KEY = 'telecore_used_auth_codes';

let refreshInFlight = null;
const AUTH_GENERATION_KEY = 'telecore_auth_generation';
export const getAuthGeneration = () => sessionStorage.getItem(AUTH_GENERATION_KEY);
function notifySessionChange() {
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new Event('telecore:session-change'));
  }
}
function invalidateGeneration() {
  sessionStorage.setItem(AUTH_GENERATION_KEY, randomString());
  refreshInFlight = null;
}
function writeSession(session) {
  sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  notifySessionChange();
}

export function getAuthConfig() {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173';
  return {
    issuer: (import.meta.env?.VITE_AUTH_ISSUER || 'https://auth.solutioneers.in').replace(/\/+$/, ''),
    clientId: import.meta.env?.VITE_AUTH_CLIENT_ID || 'tele-core-web',
    audience: import.meta.env?.VITE_AUTH_AUDIENCE || 'https://api.tele-core.solutioneers.internal',
    redirectUri: import.meta.env?.VITE_AUTH_REDIRECT_URI || `${origin}/auth/callback`,
    postLogoutRedirectUri: import.meta.env?.VITE_AUTH_POST_LOGOUT_REDIRECT_URI || `${origin}/login`,
    scope: import.meta.env?.VITE_AUTH_SCOPE || 'openid profile email offline_access',
  };
}

function base64UrlEncode(bytes) {
  let str = '';
  for (const b of bytes) str += String.fromCharCode(b);
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeJwtPayload(token) {
  try {
    const parts = String(token || '').split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const pad = base64.length % 4 === 0 ? '' : '='.repeat(4 - (base64.length % 4));
    return JSON.parse(atob(base64 + pad));
  } catch {
    return null;
  }
}

export function randomString(bytesLength = 24) {
  const bytes = new Uint8Array(bytesLength);
  crypto.getRandomValues(bytes);
  return base64UrlEncode(bytes);
}

export async function generatePkcePair() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  const codeVerifier = base64UrlEncode(bytes);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(codeVerifier));
  const codeChallenge = base64UrlEncode(new Uint8Array(digest));
  return { codeVerifier, codeChallenge };
}

export async function startOidcLogin() {
  clearSession();
  const generation = getAuthGeneration();
  const cfg = getAuthConfig();
  const { codeVerifier, codeChallenge } = await generatePkcePair();
  const state = randomString(24);
  const nonce = randomString(24);
  if (generation !== getAuthGeneration()) throw new Error('Login request was superseded.');

  sessionStorage.setItem(
    PKCE_STATE_KEY,
    JSON.stringify({ codeVerifier, state, nonce, createdAt: Date.now() }),
  );

  const url = new URL(`${cfg.issuer}/oauth/auth`);
  url.searchParams.set('client_id', cfg.clientId);
  url.searchParams.set('redirect_uri', cfg.redirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', cfg.scope);
  url.searchParams.set('state', state);
  url.searchParams.set('nonce', nonce);
  url.searchParams.set('code_challenge', codeChallenge);
  url.searchParams.set('code_challenge_method', 'S256');
  url.searchParams.set('resource', cfg.audience);

  window.location.assign(url.toString());
}

function markCodeUsed(code) {
  try {
    const raw = sessionStorage.getItem(USED_CODES_KEY);
    const list = raw ? JSON.parse(raw) : [];
    if (list.includes(code)) return false;
    const next = [...list.slice(-19), code];
    sessionStorage.setItem(USED_CODES_KEY, JSON.stringify(next));
    return true;
  } catch {
    return true;
  }
}

export async function handleOidcCallback(searchParams, fetchImpl = fetch) {
  const generation = getAuthGeneration();
  const error = searchParams.get('error');
  if (error) {
    throw new Error(searchParams.get('error_description') || `Authentication failed: ${error}`);
  }

  const code = searchParams.get('code');
  const returnedState = searchParams.get('state');
  if (!code || !returnedState) {
    throw new Error('Missing authorization code or state in callback.');
  }

  if (!markCodeUsed(code)) {
    throw new Error('Authorization code has already been processed (replay blocked).');
  }

  const rawPkce = sessionStorage.getItem(PKCE_STATE_KEY);
  sessionStorage.removeItem(PKCE_STATE_KEY);
  if (!rawPkce) {
    throw new Error('PKCE session expired or missing. Please sign in again.');
  }
  const pkce = JSON.parse(rawPkce);

  if (pkce.createdAt && Date.now() - pkce.createdAt > 10 * 60 * 1000) {
    throw new Error('Login request expired. Please sign in again.');
  }

  if (pkce.state !== returnedState) {
    throw new Error('OAuth state mismatch. Possible CSRF detected.');
  }

  const cfg = getAuthConfig();
  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: cfg.clientId,
    redirect_uri: cfg.redirectUri,
    code,
    code_verifier: pkce.codeVerifier,
    resource: cfg.audience,
  });

  const res = await fetchImpl(`${cfg.issuer}/oauth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Token exchange failed (${res.status}): ${text || res.statusText}`);
  }

  const tokenData = await res.json();
  if (!tokenData.access_token) {
    throw new Error('Token response missing access_token.');
  }

  if (tokenData.id_token) {
    const idClaims = decodeJwtPayload(tokenData.id_token);
    if (!idClaims || idClaims.nonce !== pkce.nonce) {
      throw new Error('OIDC id_token nonce mismatch.');
    }
    if (idClaims.iss && idClaims.iss.replace(/\/+$/, '') !== cfg.issuer) {
      throw new Error('OIDC id_token issuer mismatch.');
    }
  }

  const session = {
    accessToken: tokenData.access_token,
    refreshToken: tokenData.refresh_token || null,
    idToken: tokenData.id_token || null,
    expiresAt: Date.now() + Number(tokenData.expires_in || 900) * 1000,
  };
  if (generation !== getAuthGeneration()) throw new Error('Login request was superseded.');
  saveSession(session);
  return session;
}

export async function refreshAccessToken(fetchImpl = fetch) {
  const generation = getAuthGeneration();
  if (refreshInFlight?.generation === generation) return refreshInFlight.promise;

  const current = getSession({ allowExpiredWithRefresh: true });
  if (!current?.refreshToken) {
    clearSession();
    return null;
  }

  const task = { generation, promise: null };
  refreshInFlight = task;
  const isCurrent = () => generation === getAuthGeneration() && refreshInFlight === task;
  task.promise = (async () => {
    try {
      const cfg = getAuthConfig();
      const body = new URLSearchParams({
        grant_type: 'refresh_token',
        client_id: cfg.clientId,
        refresh_token: current.refreshToken,
        resource: cfg.audience,
      });

      const res = await fetchImpl(`${cfg.issuer}/oauth/token`, {
        signal: AbortSignal.timeout(10000),
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      });

      if (!isCurrent()) return null;
      if (!res.ok) {
        clearSession();
        return null;
      }

      const tokenData = await res.json();
      if (!isCurrent()) return null;
      if (!tokenData.access_token) {
        clearSession();
        return null;
      }

      const updated = {
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token || current.refreshToken,
        idToken: tokenData.id_token || current.idToken || null,
        expiresAt: Date.now() + Number(tokenData.expires_in || 900) * 1000,
      };
      if (!isCurrent()) return null;
      writeSession(updated);
      return updated;
    } catch {
      if (isCurrent()) clearSession();
      return null;
    } finally {
      if (refreshInFlight === task) refreshInFlight = null;
    }
  })();

  return task.promise;
}

export async function getValidAccessToken(fetchImpl = fetch) {
  const session = getSession({ allowExpiredWithRefresh: true });
  if (!session) return null;

  const skewMs = 30 * 1000;
  if (!session.expiresAt || Date.now() + skewMs < session.expiresAt) {
    return session.accessToken;
  }

  if (session.refreshToken) {
    const refreshed = await refreshAccessToken(fetchImpl);
    return refreshed?.accessToken || null;
  }

  clearSession();
  return null;
}

export function saveSession(session) {
  invalidateGeneration();
  writeSession(session);
}

export function getSession(opts = {}) {
  try {
    const raw = sessionStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.accessToken) return null;
    if (parsed.expiresAt && Date.now() >= parsed.expiresAt) {
      if (opts.allowExpiredWithRefresh && parsed.refreshToken) {
        return parsed;
      }
      // A route or public-page read must not destroy a refreshable session.
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearSession() {
  invalidateGeneration();
  sessionStorage.removeItem(AUTH_STORAGE_KEY);
  sessionStorage.removeItem(PKCE_STATE_KEY);
  localStorage.removeItem('auth_token');
  localStorage.removeItem('user_data');
  sessionStorage.removeItem('telecore.phone.reference');
  notifySessionChange();
}

export async function logout({ redirectToIdp = true, fetchImpl = fetch } = {}) {
  const current = getSession({ allowExpiredWithRefresh: true });
  const cfg = getAuthConfig();
  clearSession();
  const generation = getAuthGeneration();

  if (current?.refreshToken) {
    try {
      await fetchImpl(`${cfg.issuer}/oauth/token/revocation`, {
        signal: AbortSignal.timeout(3000),
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          token: current.refreshToken,
          token_type_hint: 'refresh_token',
          client_id: cfg.clientId,
        }),
      });
    } catch {
      // best-effort revocation
    }
  }

  // Never navigate a subsequently established session away.
  if (generation !== getAuthGeneration()) return;
  if (typeof window !== 'undefined') {
    if (redirectToIdp && current?.idToken) {
      const url = new URL(`${cfg.issuer}/oauth/session/end`);
      url.searchParams.set('id_token_hint', current.idToken);
      url.searchParams.set('client_id', cfg.clientId);
      url.searchParams.set('post_logout_redirect_uri', cfg.postLogoutRedirectUri);
      window.location.replace(url.toString());
      return;
    }
    if (window.location.pathname !== '/login') window.location.replace('/login');
  }
}
