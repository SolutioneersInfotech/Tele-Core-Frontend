const AUTH_STORAGE_KEY = 'telecore_oidc_session';
const PKCE_STATE_KEY = 'telecore_pkce_state';

export function getAuthConfig() {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173';
  return {
    issuer: (import.meta.env?.VITE_AUTH_ISSUER || 'https://auth.solutioneers.in').replace(/\/+$/, ''),
    clientId: import.meta.env?.VITE_AUTH_CLIENT_ID || 'tele-core-web',
    audience: import.meta.env?.VITE_AUTH_AUDIENCE || 'https://api.tele-core.solutioneers.internal',
    redirectUri: import.meta.env?.VITE_AUTH_REDIRECT_URI || `${origin}/auth/callback`,
    scope: import.meta.env?.VITE_AUTH_SCOPE || 'openid profile email offline_access',
  };
}

function base64UrlEncode(bytes) {
  let str = '';
  for (const b of bytes) str += String.fromCharCode(b);
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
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
  const cfg = getAuthConfig();
  const { codeVerifier, codeChallenge } = await generatePkcePair();
  const state = randomString(24);
  const nonce = randomString(24);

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

export async function handleOidcCallback(searchParams, fetchImpl = fetch) {
  const error = searchParams.get('error');
  if (error) {
    throw new Error(searchParams.get('error_description') || `Authentication failed: ${error}`);
  }

  const code = searchParams.get('code');
  const returnedState = searchParams.get('state');
  if (!code || !returnedState) {
    throw new Error('Missing authorization code or state in callback.');
  }

  const rawPkce = sessionStorage.getItem(PKCE_STATE_KEY);
  if (!rawPkce) {
    throw new Error('PKCE session expired or missing. Please sign in again.');
  }
  const pkce = JSON.parse(rawPkce);
  sessionStorage.removeItem(PKCE_STATE_KEY);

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

  const session = {
    accessToken: tokenData.access_token,
    refreshToken: tokenData.refresh_token || null,
    expiresAt: Date.now() + Number(tokenData.expires_in || 900) * 1000,
  };
  saveSession(session);
  return session;
}

export function saveSession(session) {
  sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
}

export function getSession() {
  try {
    const raw = sessionStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.accessToken) return null;
    if (parsed.expiresAt && Date.now() >= parsed.expiresAt) {
      clearSession();
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearSession() {
  sessionStorage.removeItem(AUTH_STORAGE_KEY);
  sessionStorage.removeItem(PKCE_STATE_KEY);
  localStorage.removeItem('auth_token');
  localStorage.removeItem('user_data');
}

export function logout() {
  clearSession();
  window.location.assign('/login');
}
