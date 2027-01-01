import { test, expect } from '@playwright/test';

function setupMockApi(page, options = {}) {
  const agents = [];
  const contacts = [];
  const templates = [];
  const sessions = [];
  let failedExotelStream;

  return page.route('http://localhost:8080/api/v1/**', async (route) => {
    const url = new URL(route.request().url());
    const method = route.request().method();
    const path = url.pathname;

    if (options.failAgents && path === '/api/v1/agents' && method === 'POST') {
      return route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ code: 'internal_error', message: 'Simulated backend failure' }),
      });
    }

    if (path === '/api/v1/me') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          flow: 'user',
          userId: 'user_1',
          clientId: 'tele-core-web',
          appId: 'tele-core',
          orgId: 'org_1',
          email: 'owner@acme.in',
          roles: ['admin'],
          permissions: ['telecore:calls.read', 'telecore:calls.write'],
        }),
      });
    }

    if (path === '/api/v1/tts/providers') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          defaultTtsProvider: 'google',
          tts: {
            google: { enabled: true, configured: true },
            sarvam: { enabled: true, configured: false },
            elevenlabs: { enabled: false, configured: false },
          },
          voices: [{ id: 'en-IN-Wavenet-C', name: 'en-IN-Wavenet-C', provider: 'google', modelTier: 'wavenet', languageCodes: ['en-IN'] }],
        }),
      });
    }

    if (path === '/api/v1/ready') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ready: true,
          checks: { mongodb: 'connected', auth: 'configured', streamSigningSecret: 'configured' },
          providers: { tts: { google: { configured: true }, sarvam: { configured: false }, elevenlabs: { enabled: false } } },
        }),
      });
    }

    if (path === '/api/v1/dashboard/summary') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          metrics: { totalCalls: sessions.length, completedCalls: sessions.length, successRate: 100, avgDurationSeconds: 32 },
          usage: {
            periodKey: '2026-12',
            callsCount: sessions.length,
            activeCallsCount: 0,
            ttsCharacters: 120,
            estimatedCostUsd: 0.01,
            limits: { maxConcurrentCallsPerTenant: 3, maxMonthlyCallsPerTenant: 500, maxCallDurationSeconds: 600, maxMonthlyCostUsdPerTenant: 50 },
          },
          recentCalls: sessions,
          providers: { tts: { google: { configured: true }, sarvam: { configured: false }, elevenlabs: { enabled: false } }, telephony: { twilioConfigured: true }, llm: { geminiConfigured: true } },
        }),
      });
    }

    if (path === '/api/v1/agents' && method === 'GET') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: agents }) });
    }
    if (path === '/api/v1/agents' && method === 'POST') {
      const body = JSON.parse(route.request().postData() || '{}');
      const created = { agentId: `ag_${agents.length + 1}`, version: 1, ...body };
      agents.push(created);
      return route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify(created) });
    }

    if (path === '/api/v1/contacts' && method === 'GET') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: contacts }) });
    }
    if (path === '/api/v1/contacts' && method === 'POST') {
      const body = JSON.parse(route.request().postData() || '{}');
      const created = { contactId: `ct_${contacts.length + 1}`, ...body };
      contacts.push(created);
      return route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify(created) });
    }

    if (path === '/api/v1/templates' && method === 'GET') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: templates }) });
    }

    if (path === '/api/v1/telephony/status') {
      return route.fulfill({ json: { configured: false } });
    }
    if (path === '/api/v1/telephony/connect') {
      const body=route.request().postDataJSON();
      if(body.provider==='exotel') {
        expect(body.streamPassword).toMatch(/^[a-f0-9]{64}$/);
        expect(body.accountSid).toBe('fixture-account');
        expect(body.apiKey).toBe('fixture-key');
        expect(body.authToken).toBe('fixture-token');
        expect(body.flowId).toBe('123');
        if(body.from==='invalid-phone') {
          failedExotelStream=body.streamPassword;
          return route.fulfill({status:400,json:{code:'invalid_provider',message:'Enter your assigned ExoPhone as a phone number.'}});
        }
        expect(body.from).toBe('+918000000000');
        expect(body.streamPassword).toBe(failedExotelStream);
        return route.fulfill({json:{configured:true,provider:'exotel',mode:'memory',masked:'••••0000',voicebot:true,ref:'fixture-exotel'}});
      }
      expect(body.mode).toBe('tab');
      return route.fulfill({ json: { configured: true, mode: 'tab', masked: '••••0006', ref: 'test-handle' } });
    }
    if (path === '/api/v1/calls/test' && method === 'POST') {
      const body = JSON.parse(route.request().postData() || '{}');
      const created = {
        voiceSessionId: 'vs_e2e_1',
        direction: 'outbound',
        isTestCall: true,
        callStatus: 'completed',
        status: 'ended',
        outcome: 'qualified',
        durationSeconds: 32,
        toNumber: '+919876543210',
        createdAt: new Date().toISOString(),
        ...body,
      };
      sessions.push(created);
      return route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify(created) });
    }

    if (path === '/api/v1/sessions' && method === 'POST') {
      expect(route.request().postDataJSON().consentGranted).toBe(true);
      return route.fulfill({ status: 201, json: { voiceSessionId: 'browser1' } });
    }
    if (path === '/api/v1/sessions/browser1/credentials') {
      return route.fulfill({ json: { token: 'test' } });
    }
    if (path === '/api/v1/sessions' && method === 'GET') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: sessions, total: sessions.length }) });
    }

    if (path === '/api/v1/sessions/vs_e2e_1') {
      return route.fulfill({ json: sessions[0] });
    }
    if (path === '/api/v1/sessions/vs_e2e_1/transcript') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          voiceSessionId: 'vs_e2e_1',
          status: 'ended',
          callStatus: 'completed',
          outcome: 'qualified',
          durationSeconds: 32,
          turns: [
            { turnId: 't1', sequence: 1, role: 'assistant', text: 'Hello! Calling from Acme.', intent: 'greeting' },
            { turnId: 't2', sequence: 2, role: 'user', text: 'Yes, I would like a demo.' },
          ],
        }),
      });
    }

    return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ code: 'not_found', message: 'Not found' }) });
  });
}

test('Landing page, legal navigation, and protected route redirect', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /AI Voice Agents for Lead Qualification/i })).toBeVisible();
  await page.getByRole('link', { name: 'Privacy Policy' }).click();
  await expect(page.getByRole('heading', { name: 'Privacy Policy' })).toBeVisible();

  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByRole('button', { name: /Continue with Secureflow by Solutioneers/i })).toBeVisible();
});

test('OIDC callback, agent/contact CRUD, guided test call, transcript viewing, and API error handling', async ({ page }) => {
  await setupMockApi(page);

  // Mock OIDC token endpoint
  await page.route('https://auth.solutioneers.in/oauth/token', async (route) => {
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ access_token: 'mock_access_jwt', refresh_token: 'mock_refresh', expires_in: 900 }),
    });
  });

  // Seed PKCE state before visiting /auth/callback
  await page.goto('/login');
  await page.evaluate(() => {
    sessionStorage.setItem(
      'telecore_pkce_state',
      JSON.stringify({ codeVerifier: 'ver_1', state: 'st_1', nonce: 'n_1', createdAt: Date.now() }),
    );
  });

  await page.goto('/auth/callback?code=code_123&state=st_1');
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

  // Create AI Agent
  await page.goto('/agents');
  await page.getByPlaceholder('e.g. Inbound Lead Qualifier').fill('E2E Qualifier');
  await page.getByPlaceholder(/Describe persona/i).fill('Qualify leads politely.');
  await page.getByRole('button', { name: /Voice & tone/ }).click();
  await page.getByLabel('Personality').fill('Friendly');
  await page.getByRole('button', { name: /Knowledge/ }).click();
  await page.getByLabel('Variable defaults').fill('company=Acme');
  await page.locator('input[type=file]').setInputFiles({
    name: 'guide.html', mimeType: 'text/html', buffer: Buffer.from('<script>bad()</script><p>Returns accepted</p>'),
  });
  await expect(page.getByLabel('Source text')).toHaveValue('Returns accepted');
  await page.getByRole('button', { name: 'Create Agent' }).click();
  await expect(page.getByText(/Created agent "E2E Qualifier"/i)).toBeVisible();

  await page.getByRole('button', { name: 'Test saved agent' }).click();
  await expect(page.getByRole('button', { name: 'Start browser test' })).toBeVisible();
  await page.getByRole('button', { name: 'Close playground' }).click();
  // Create Contact
  await page.goto('/contacts-management');
  await page.getByPlaceholder('Riya Sharma').fill('Aarav Mehta');
  await page.getByPlaceholder('+919876543210').fill('+919876543210');
  await page.getByRole('button', { name: 'Add Contact' }).click();
  await expect(page.getByText(/Added contact "Aarav Mehta"/i)).toBeVisible();

  // Guided Test Call & Transcript
  await page.goto('/start-call-campaign');
  await page.getByRole('button', { name: 'Browser test', exact: true }).click();
  await page.routeWebSocket('ws://localhost:8080/ws', ws => {
    ws.onMessage(msg => {
      expect(JSON.parse(msg)).toEqual({ type: 'text', text: 'bye' });
      ws.send(JSON.stringify({ type: 'bot_response', reply: 'Test complete', action: 'hangup' }));
    });
    ws.send(JSON.stringify({ type: 'bot_response', reply: 'Browser greeting' }));
  });
  const start = page.getByRole('button', { name: 'Start browser test' });
  await expect(start).toBeDisabled();
  await page.getByText(/I agree to transcript storage/).click();
  await start.click();
  await expect(page.getByText('Browser greeting')).toBeVisible();
  await page.getByPlaceholder('Type a reply').fill('bye');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.getByText('Test complete')).toBeVisible();
  await expect(start).toBeEnabled();
  await page.getByRole('button', { name: 'Phone call', exact: true }).click();
  await expect(page.getByText('No Telephony Provider configured')).toBeVisible();
  await expect(page.getByRole('button', { name: /Initiate Permitted Test Call/i })).toBeDisabled();
  await page.getByLabel('Telephony provider').selectOption('exotel');
  await expect(page.getByLabel('Hosted flow ID')).toBeVisible();
  await page.getByLabel(/Use the selected TeleAI agent via Exotel Voicebot/).check();
  await expect(page.getByRole('button', {name:'Copy private Voicebot URL'})).toBeVisible();
  await expect(page.getByRole('button', {name:'Verify and connect Exotel'})).toBeDisabled();
  await page.getByLabel(/I saved this URL/).check();
  await expect(page.getByRole('button', {name:'Verify and connect Exotel'})).toBeEnabled();
  await page.getByLabel('Account SID', {exact:true}).fill('fixture-account');
  await page.getByLabel('API key', {exact:true}).fill('fixture-key');
  await page.getByLabel('API token', {exact:true}).fill('fixture-token');
  await page.getByLabel('ExoPhone', {exact:true}).fill('invalid-phone');
  await page.getByLabel('Hosted flow ID', {exact:true}).fill('123');
  await page.getByRole('button', {name:'Verify and connect Exotel'}).click();
  await expect(page.getByText('Enter your assigned ExoPhone as a phone number.')).toBeVisible();
  await expect(page.getByLabel('Account SID', {exact:true})).toHaveValue('fixture-account');
  await expect(page.getByLabel('API token', {exact:true})).toHaveValue('fixture-token');
  await expect(page.getByLabel('Hosted flow ID', {exact:true})).toHaveValue('123');
  await expect(page.getByLabel(/I saved this URL/)).toBeChecked();
  expect(await page.evaluate(()=>sessionStorage.getItem('telecore.phone.reference'))).toBeNull();
  await page.getByLabel('ExoPhone', {exact:true}).fill('+918000000000');
  await page.getByRole('button', {name:'Verify and connect Exotel'}).click();
  await expect(page.getByText('Exotel · ••••0000')).toBeVisible();
  await expect(page.getByLabel('API token', {exact:true})).toHaveCount(0);
  await page.getByRole('button', {name:'Change connection'}).click();
  await page.getByLabel('Telephony provider').selectOption('plivo');
  await expect(page.getByLabel('Auth ID')).toBeVisible();
  await page.getByLabel('Telephony provider').selectOption('twilio');
  await page.getByLabel('Account SID', { exact: true }).fill('AC' + 'a'.repeat(32));
  await page.getByLabel(/Auth Token/).fill('b'.repeat(32));
  await page.getByLabel(/Voice-enabled Twilio number/).fill('+15005550006');
  await page.getByLabel('Remember connection').selectOption('tab');
  await page.getByRole('button', { name: 'Verify and connect Twilio' }).click();
  await expect(page.getByText('Twilio · ••••0006')).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.getItem('telecore.phone.reference'))).toBe('test-handle');
  await expect(page.getByText(/Consent granted and contact is not opted out/i)).toBeVisible();
  await page.getByRole('button', { name: /Initiate Permitted Test Call/i }).click();
  await expect(page.getByText('vs_e2e_1')).toBeVisible();
  await expect(page.getByText('Hello! Calling from Acme.')).toBeVisible();

  await page.route('**/api/v1/sessions/vs_e2e_1/transcript', route => route.fulfill({ status: 503, json: {} }), { times: 1 });
  await page.getByRole('button', { name: 'Refresh', exact: true }).click();
  await expect(page.getByText(/Transcript unavailable/)).toBeVisible();
  await expect(page.getByRole('button', { name: /Initiate Permitted Test Call/i })).toBeEnabled();

  // Call History & Transcript Modal
  await page.goto('/call-history');
  await page.getByRole('button', { name: 'View' }).click();
  await expect(page.getByText('Yes, I would like a demo.')).toBeVisible();
});

test('Displays actionable error banner on backend API failure', async ({ page }) => {
  await setupMockApi(page, { failAgents: true });
  await page.goto('/login');
  await page.evaluate(() => {
    sessionStorage.setItem(
      'telecore_oidc_session',
      JSON.stringify({ accessToken: 'tok_1', expiresAt: Date.now() + 60000 }),
    );
  });

  await page.goto('/agents');
  await page.getByPlaceholder('e.g. Inbound Lead Qualifier').fill('Broken Agent');
  await page.getByPlaceholder(/Describe persona/i).fill('Prompt');
  await page.getByRole('button', { name: 'Create Agent' }).click();
  await expect(page.getByRole('alert')).toContainText('Simulated backend failure');
});

test('expired refreshable session restores protected entry, and sign out blocks back navigation', async ({page}) => {
  await setupMockApi(page);
  let refreshes = 0;
  await page.route('https://auth.solutioneers.in/oauth/token', route => {
    refreshes += 1;
    expect(route.request().postData()).toContain('grant_type=refresh_token');
    return route.fulfill({status:200,json:{access_token:'renewed',refresh_token:'rotated-rt',expires_in:900}});
  });
  await page.route('https://auth.solutioneers.in/oauth/token/revocation', route => route.fulfill({status:200,body:''}));
  await page.goto('/');
  await page.evaluate(() => sessionStorage.setItem('telecore_oidc_session',JSON.stringify({
    accessToken:'expired',refreshToken:'recoverable',expiresAt:Date.now()-1
  })));
  await page.goto('/dashboard');
  await expect(page.getByRole('heading',{name:'Dashboard'})).toBeVisible();
  expect(refreshes).toBe(1);
  await page.goto('/user-profile');
  await expect(page.getByRole('heading',{name:'Account & Session'})).toBeVisible();
  const revoked = page.waitForResponse('https://auth.solutioneers.in/oauth/token/revocation');
  await page.getByRole('button',{name:'Sign Out',exact:true}).first().click();
  expect((await revoked).ok()).toBe(true);
  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByRole('button',{name:/Continue with Secureflow/})).toBeVisible();
  expect(await page.evaluate(()=>sessionStorage.getItem('telecore_oidc_session'))).toBeNull();
  await page.goBack();
  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByRole('button',{name:/Continue with Secureflow/})).toBeVisible();
});

test('near-expiry token without refresh cannot leave protected profile mounted', async ({page}) => {
  let meRequests = 0;
  await page.route('http://localhost:8080/api/v1/me', route => {
    meRequests += 1;
    return route.fulfill({status:401,json:{code:'unauthorized'}});
  });
  await page.goto('/');
  await page.evaluate(() => sessionStorage.setItem('telecore_oidc_session', JSON.stringify({
    accessToken:'expiring',expiresAt:Date.now()+15_000
  })));
  await page.goto('/user-profile');
  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByRole('button',{name:/Continue with Secureflow/})).toBeVisible();
  expect(await page.evaluate(()=>sessionStorage.getItem('telecore_oidc_session'))).toBeNull();
  expect(meRequests).toBe(0);
});
