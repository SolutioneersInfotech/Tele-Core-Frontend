import test from 'node:test';
import assert from 'node:assert/strict';

const sessionMap = new Map();
const localMap = new Map();

globalThis.sessionStorage = {
  getItem: (k) => (sessionMap.has(k) ? sessionMap.get(k) : null),
  setItem: (k, v) => sessionMap.set(k, String(v)),
  removeItem: (k) => sessionMap.delete(k),
  clear: () => sessionMap.clear(),
};
globalThis.localStorage = {
  getItem: (k) => (localMap.has(k) ? localMap.get(k) : null),
  setItem: (k, v) => localMap.set(k, String(v)),
  removeItem: (k) => localMap.delete(k),
  clear: () => localMap.clear(),
};

const {
  generatePkcePair,
  handleOidcCallback,
  refreshAccessToken,
  getValidAccessToken,
  getSession,
  clearSession,
  saveSession,
  logout,
} = await import('../src/lib/auth.js');

const { teleCoreApi, ApiError, apiRequest } = await import('../src/lib/api.js');

function makeJwt(payload) {
  const header = btoa(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify(payload));
  return `${header}.${body}.sig`;
}

test.beforeEach(() => {
  sessionMap.clear();
  localMap.clear();
});

test('generatePkcePair produces valid S256 code_verifier and code_challenge', async () => {
  const { codeVerifier, codeChallenge } = await generatePkcePair();
  assert.ok(codeVerifier.length >= 43);
  assert.ok(codeChallenge.length >= 43);
  assert.notEqual(codeVerifier, codeChallenge);
});

test('handleOidcCallback validates state, nonce, issuer, and blocks code replay', async () => {
  sessionStorage.setItem(
    'telecore_pkce_state',
    JSON.stringify({ codeVerifier: 'verifier_123', state: 'expected_state', nonce: 'n1', createdAt: Date.now() }),
  );

  await assert.rejects(
    () => handleOidcCallback(new URLSearchParams({ code: 'abc_bad_state', state: 'wrong_state' })),
    /state mismatch/i,
  );

  sessionStorage.setItem(
    'telecore_pkce_state',
    JSON.stringify({ codeVerifier: 'verifier_123', state: 'expected_state', nonce: 'expected_nonce', createdAt: Date.now() }),
  );

  await assert.rejects(
    () =>
      handleOidcCallback(
        new URLSearchParams({ code: 'code_wrong_nonce', state: 'expected_state' }),
        async () => ({
          ok: true,
          status: 200,
          json: async () => ({
            access_token: 'at_1',
            id_token: makeJwt({ iss: 'https://auth.solutioneers.in', nonce: 'wrong_nonce' }),
            expires_in: 600,
          }),
        }),
      ),
    /nonce mismatch/i,
  );

  sessionStorage.setItem(
    'telecore_pkce_state',
    JSON.stringify({ codeVerifier: 'verifier_123', state: 'expected_state', nonce: 'expected_nonce', createdAt: Date.now() }),
  );

  const session = await handleOidcCallback(
    new URLSearchParams({ code: 'auth_code_1', state: 'expected_state' }),
    async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        access_token: 'at_jwt_123',
        refresh_token: 'rt_123',
        id_token: makeJwt({ iss: 'https://auth.solutioneers.in', nonce: 'expected_nonce' }),
        expires_in: 600,
      }),
    }),
  );

  assert.equal(session.accessToken, 'at_jwt_123');
  assert.equal(session.refreshToken, 'rt_123');
  assert.equal(getSession().accessToken, 'at_jwt_123');

  // Replaying same code is blocked
  await assert.rejects(
    () => handleOidcCallback(new URLSearchParams({ code: 'auth_code_1', state: 'expected_state' })),
    /replay blocked/i,
  );

  clearSession();
  assert.equal(getSession(), null);
});

test('refreshAccessToken rotates tokens and coalesces concurrent refreshes', async () => {
  saveSession({
    accessToken: 'expired_at',
    refreshToken: 'rt_old',
    expiresAt: Date.now() - 5000,
  });

  let refreshCalls = 0;
  const fakeFetch = async () => {
    refreshCalls += 1;
    return {
      ok: true,
      status: 200,
      json: async () => ({
        access_token: 'rotated_at',
        refresh_token: 'rt_new',
        expires_in: 900,
      }),
    };
  };

  const [t1, t2] = await Promise.all([
    getValidAccessToken(fakeFetch),
    getValidAccessToken(fakeFetch),
  ]);

  assert.equal(t1, 'rotated_at');
  assert.equal(t2, 'rotated_at');
  assert.equal(refreshCalls, 1);
  assert.equal(getSession().refreshToken, 'rt_new');
});

test('logout revokes refresh token and clears local/session storage', async () => {
  saveSession({
    accessToken: 'at_1',
    refreshToken: 'rt_revoke_me',
    expiresAt: Date.now() + 60000,
  });
  let revoked = false;
  await logout({
    redirectToIdp: false,
    fetchImpl: async (url) => {
      if (String(url).includes('/oauth/token/revocation')) {
        revoked = true;
      }
      return { ok: true, status: 200 };
    },
  });

  assert.equal(revoked, true);
  assert.equal(getSession(), null);
});

test('teleCoreApi sends Authorization header and clears session on 401', async () => {
  saveSession({ accessToken: 'valid_token', expiresAt: Date.now() + 60000 });
  let capturedAuth;

  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (_url, init) => {
    capturedAuth = init.headers.Authorization;
    return {
      ok: true,
      status: 200,
      json: async () => ({ metrics: { totalCalls: 3 } }),
    };
  };

  try {
    const summary = await teleCoreApi.getDashboardSummary();
    assert.equal(capturedAuth, 'Bearer valid_token');
    assert.equal(summary.metrics.totalCalls, 3);

    globalThis.fetch = async () => ({
      ok: false,
      status: 401,
      json: async () => ({ code: 'unauthorized', message: 'Expired token' }),
    });

    await assert.rejects(
      () => teleCoreApi.listAgents(),
      (err) => err instanceof ApiError && err.status === 401,
    );
    assert.equal(getSession(), null);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('late refresh cannot resurrect signed out session or replace new login', async () => {
  saveSession({ accessToken:'old', refreshToken:'old-rt', expiresAt:Date.now()+1000 });
  let resolve;
  const pending = refreshAccessToken(() => new Promise(r => { resolve = r; }));
  await logout({ redirectToIdp:false, fetchImpl:async()=>({ok:true}) });
  assert.equal(getSession(), null);
  saveSession({ accessToken:'new', refreshToken:'new-rt', expiresAt:Date.now()+60000 });
  resolve({ok:true,json:async()=>({access_token:'old-rotated',refresh_token:'old-rotated-rt',expires_in:900})});
  assert.equal(await pending,null);
  assert.equal(getSession().accessToken,'new');
});

test('late failed refresh cannot clear a new login', async () => {
  saveSession({ accessToken:'old', refreshToken:'old-rt', expiresAt:Date.now()+1000 });
  let resolve;
  const pending = refreshAccessToken(() => new Promise(r => { resolve = r; }));
  clearSession();
  saveSession({accessToken:'new',expiresAt:Date.now()+60000});
  resolve({ok:false,status:400});
  assert.equal(await pending,null);
  assert.equal(getSession().accessToken,'new');
});

test('old request 401 cannot refresh or replay a mutation using newer account', async () => {
  saveSession({ accessToken:'old', refreshToken:'old-rt', expiresAt:Date.now()+60000 });
  let respond, admitted;
  const entered = new Promise(r => { admitted = r; });
  const requests = [];
  const request = apiRequest('/api/v1/agents', {
    method:'POST',body:{name:'old-account-draft'},fetchImpl:async(url,init)=>{
      requests.push([url,init.headers.Authorization]);
      admitted();
      return new Promise(r => { respond = r; });
    }
  });
  await entered;
  clearSession();
  saveSession({accessToken:'new',refreshToken:'new-rt',expiresAt:Date.now()+60000});
  respond({status:401,ok:false,json:async()=>({})});
  await assert.rejects(request,e=>e.code==='session_changed');
  assert.equal(requests.length,1);
  assert.equal(requests[0][1],'Bearer old');
  assert.equal(getSession().accessToken,'new');
});

test('old successful API response cannot disclose data to newer account', async () => {
  saveSession({accessToken:'old',expiresAt:Date.now()+60000});
  let respond, admitted;
  const entered = new Promise(r => { admitted = r; });
  const request = apiRequest('/api/v1/me',{fetchImpl:async()=>{admitted();return new Promise(r=>{respond=r;});}});
  await entered;
  clearSession();
  saveSession({accessToken:'new',expiresAt:Date.now()+60000});
  respond({status:200,ok:true,json:async()=>({userId:'old'})});
  await assert.rejects(request,e=>e.code==='session_changed');
  assert.equal(getSession().accessToken,'new');
});

test('expired route lookups do not destroy a refreshable session', async () => {
  saveSession({accessToken:'expired',refreshToken:'recoverable',expiresAt:Date.now()-1});
  assert.equal(getSession(),null);
  assert.equal(getSession({allowExpiredWithRefresh:true}).refreshToken,'recoverable');
  const token = await getValidAccessToken(async()=>({ok:true,json:async()=>({access_token:'renewed',expires_in:900})}));
  assert.equal(token,'renewed');
});

test('pending token exchange cannot save a session after explicit logout', async () => {
  sessionStorage.setItem('telecore_pkce_state',JSON.stringify({codeVerifier:'v',state:'s',nonce:'n',createdAt:Date.now()}));
  let resolve;
  const pending = handleOidcCallback(new URLSearchParams({code:'new_callback',state:'s'}),()=>new Promise(r=>{resolve=r;}));
  await logout({redirectToIdp:false,fetchImpl:async()=>({ok:true})});
  resolve({ok:true,json:async()=>({access_token:'late',expires_in:900})});
  await assert.rejects(pending,/superseded/);
  assert.equal(getSession(),null);
});
