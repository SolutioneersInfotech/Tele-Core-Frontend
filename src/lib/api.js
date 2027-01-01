import { clearSession, getAuthGeneration, getSession, getValidAccessToken, refreshAccessToken } from './auth.js';

export function getApiBaseUrl() {
  return (import.meta.env?.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/+$/, '');
}

export class ApiError extends Error {
  constructor(status, code, message, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

function handleExpiredSession() {
  clearSession();
  if (typeof window !== 'undefined' && window.location && !window.location.pathname.startsWith('/login')) {
    window.location.replace('/login?reason=session_expired');
  }
}

export async function apiRequest(path, options = {}) {
  const fetchImpl = options.fetchImpl || fetch;
  const generation = getAuthGeneration();
  const requireCurrent = () => {
    if (!options.skipAuth && generation !== getAuthGeneration()) {
      throw new ApiError(401, 'session_changed', 'Your session changed. Please retry from the current page.');
    }
  };
  const doFetch = async (token) => {
    requireCurrent();
    const headers = {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {}),
    };
    if (token && !options.skipAuth) {
      headers.Authorization = `Bearer ${token}`;
    }
    return fetchImpl(`${getApiBaseUrl()}${path}`, {
      method: options.method || 'GET',
      ...(path.startsWith('/api/v1/telephony/') ? { redirect: 'error', cache: 'no-store' } : {}),
      headers,
      ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
    });
  };

  let token = options.skipAuth ? null : await getValidAccessToken(fetchImpl);
  requireCurrent();
  if (!options.skipAuth && !token) {
    handleExpiredSession();
    throw new ApiError(401, 'unauthorized', 'Sign in to continue.');
  }
  let res = await doFetch(token);
  requireCurrent();

  if (res.status === 401 && !options.skipAuth) {
    const current = getSession({ allowExpiredWithRefresh: true });
    // Reuse a rotation by a concurrent same-session request; never borrow a different login.
    const refreshed = current?.accessToken !== token && current?.accessToken
      ? current
      : current?.refreshToken ? await refreshAccessToken(fetchImpl) : null;
    requireCurrent();
    if (refreshed?.accessToken) {
      res = await doFetch(refreshed.accessToken);
      requireCurrent();
    }
  }

  if (res.status === 204) {
    return null;
  }

  const data = await res.json().catch(() => ({}));
  requireCurrent();

  if (!res.ok) {
    if (res.status === 401 && !options.skipAuth) {
      handleExpiredSession();
    }
    throw new ApiError(
      res.status,
      data.code || 'api_error',
      data.message || `Request failed with status ${res.status}`,
      data,
    );
  }

  return data;
}

async function exportCsv(path) {
  const generation = getAuthGeneration();
  const requireCurrent = () => {
    if (generation !== getAuthGeneration()) throw new ApiError(401, 'session_changed', 'Your session changed. Please retry from the current page.');
  };
  const token = await getValidAccessToken(fetch);
  requireCurrent();
  if (!token) throw new ApiError(401, 'unauthorized', 'Sign in to continue.');
  const res = await fetch(`${getApiBaseUrl()}${path}`, { headers: { Authorization: `Bearer ${token}` } });
  requireCurrent();
  if (!res.ok) throw new ApiError(res.status, 'export_failed', 'Failed to export CSV');
  const csv = await res.text();
  requireCurrent();
  return csv;
}

export const teleCoreApi = {
  getHealth: () => apiRequest('/api/v1/health', { skipAuth: true }),
  getReadiness: () => apiRequest('/api/v1/ready', { skipAuth: true }),
  getMe: () => apiRequest('/api/v1/me'),
  getTtsProviders: () => apiRequest('/api/v1/tts/providers'),
  getDashboardSummary: () => apiRequest('/api/v1/dashboard/summary'),

  listAgents: () => apiRequest('/api/v1/agents'),
  createAgent: (payload) => apiRequest('/api/v1/agents', { method: 'POST', body: payload }),
  updateAgent: (id, payload) => apiRequest(`/api/v1/agents/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  deleteAgent: (id) => apiRequest(`/api/v1/agents/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  listContacts: () => apiRequest('/api/v1/contacts'),
  createContact: (payload) => apiRequest('/api/v1/contacts', { method: 'POST', body: payload }),
  updateContact: (id, payload) => apiRequest(`/api/v1/contacts/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  deleteContact: (id) => apiRequest(`/api/v1/contacts/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  listTemplates: () => apiRequest('/api/v1/templates'),
  createTemplate: (payload) => apiRequest('/api/v1/templates', { method: 'POST', body: payload }),
  updateTemplate: (id, payload) => apiRequest(`/api/v1/templates/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  deleteTemplate: (id) => apiRequest(`/api/v1/templates/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  listSessions: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''),
    ).toString();
    return apiRequest(`/api/v1/sessions${qs ? `?${qs}` : ''}`);
  },
  createBrowserSession: (body) => apiRequest('/api/v1/sessions', { method: 'POST', body }),
  streamCredentials: (id) => apiRequest(`/api/v1/sessions/${encodeURIComponent(id)}/credentials`, { method: 'POST' }),
  getSession: (id, cost = false) => apiRequest(`/api/v1/sessions/${encodeURIComponent(id)}${cost ? "?refreshCost=1" : ""}`),
  getTranscript: (id) => apiRequest(`/api/v1/sessions/${encodeURIComponent(id)}/transcript`),
  terminateSession: (id) => apiRequest(`/api/v1/sessions/${encodeURIComponent(id)}/terminate`, { method: 'POST' }),
  initiateTestCall: (payload, idempotencyKey) =>
    apiRequest('/api/v1/calls/test', {
      method: 'POST',
      body: payload,
      headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {},
    }),
  initiateCall: (payload, idempotencyKey) =>
    apiRequest('/api/v1/calls', {
      method: 'POST',
      body: payload,
      headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {},
    }),

  listTelephonyAccounts: () => apiRequest('/api/v1/telephony/accounts', { method: 'POST', body: {} }),

  // TC-04 Campaigns, Contact Import & Suppressions
  previewContactImport: (payload) => apiRequest('/api/v1/contacts/import/preview', { method: 'POST', body: payload }),
  commitContactImport: (payload) => apiRequest('/api/v1/contacts/import/commit', { method: 'POST', body: payload }),

  listSuppressions: () => apiRequest('/api/v1/suppressions'),
  addSuppression: (payload) => apiRequest('/api/v1/suppressions', { method: 'POST', body: payload }),
  removeSuppression: (id) => apiRequest(`/api/v1/suppressions/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  listCampaigns: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''),
    ).toString();
    return apiRequest(`/api/v1/campaigns${qs ? `?${qs}` : ''}`);
  },
  createCampaign: (payload) => apiRequest('/api/v1/campaigns', { method: 'POST', body: payload }),
  getCampaign: (id) => apiRequest(`/api/v1/campaigns/${encodeURIComponent(id)}`),
  updateCampaign: (id, payload) => apiRequest(`/api/v1/campaigns/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  deleteCampaign: (id) => apiRequest(`/api/v1/campaigns/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  getCampaignPreflight: (id) => apiRequest(`/api/v1/campaigns/${encodeURIComponent(id)}/preflight`),
  startCampaign: (id) => apiRequest(`/api/v1/campaigns/${encodeURIComponent(id)}/start`, { method: 'POST', body: {} }),
  pauseCampaign: (id) => apiRequest(`/api/v1/campaigns/${encodeURIComponent(id)}/pause`, { method: 'POST', body: {} }),
  resumeCampaign: (id) => apiRequest(`/api/v1/campaigns/${encodeURIComponent(id)}/resume`, { method: 'POST', body: {} }),
  cancelCampaign: (id) => apiRequest(`/api/v1/campaigns/${encodeURIComponent(id)}/cancel`, { method: 'POST', body: {} }),
  duplicateCampaign: (id) => apiRequest(`/api/v1/campaigns/${encodeURIComponent(id)}/duplicate`, { method: 'POST', body: {} }),
  listCampaignRecipients: (id, params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''),
    ).toString();
    return apiRequest(`/api/v1/campaigns/${encodeURIComponent(id)}/recipients${qs ? `?${qs}` : ''}`);
  },
  reconcileCampaignRecipient: (campaignId, recipientId, resolution) =>
    apiRequest(`/api/v1/campaigns/${encodeURIComponent(campaignId)}/recipients/${encodeURIComponent(recipientId)}/reconcile`, {
      method: 'POST',
      body: { resolution },
    }),
  exportCampaignCsv: (id) => exportCsv(`/api/v1/campaigns/${encodeURIComponent(id)}/export.csv`),

  // TC-05 Call Intelligence, Analytics, Leads & Follow-ups
  getSessionIntelligence: (id) => apiRequest(`/api/v1/sessions/${encodeURIComponent(id)}/intelligence`),
  updateSessionIntelligence: (id, payload) =>
    apiRequest(`/api/v1/sessions/${encodeURIComponent(id)}/intelligence`, { method: 'PUT', body: payload }),
  exportCallHistoryCsv: async (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''),
    ).toString();
    return exportCsv(`/api/v1/sessions/export.csv${qs ? `?${qs}` : ''}`);
  },
  getAnalytics: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''),
    ).toString();
    return apiRequest(`/api/v1/analytics${qs ? `?${qs}` : ''}`);
  },
  listLeads: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''),
    ).toString();
    return apiRequest(`/api/v1/leads${qs ? `?${qs}` : ''}`);
  },
  getLead: (id) => apiRequest(`/api/v1/leads/${encodeURIComponent(id)}`),
  updateLead: (id, payload) => apiRequest(`/api/v1/leads/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  addLeadNote: (id, text) => apiRequest(`/api/v1/leads/${encodeURIComponent(id)}/notes`, { method: 'POST', body: { text } }),
  listFollowUps: (includeCompleted = false) =>
    apiRequest(`/api/v1/follow-ups${includeCompleted ? '?includeCompleted=true' : ''}`),

  // TC-06 Developer API Keys, Webhooks & OpenAPI
  getOpenApiSpec: () => apiRequest('/api/v1/openapi.json', { skipAuth: true }),
  listApiKeys: () => apiRequest('/api/v1/api-keys'),
  createApiKey: (payload) => apiRequest('/api/v1/api-keys', { method: 'POST', body: payload }),
  rotateApiKey: (id) => apiRequest(`/api/v1/api-keys/${encodeURIComponent(id)}/rotate`, { method: 'POST', body: {} }),
  revokeApiKey: (id) => apiRequest(`/api/v1/api-keys/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  listWebhooks: () => apiRequest('/api/v1/webhooks'),
  createWebhook: (payload) => apiRequest('/api/v1/webhooks', { method: 'POST', body: payload }),
  updateWebhook: (id, payload) => apiRequest(`/api/v1/webhooks/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  deleteWebhook: (id) => apiRequest(`/api/v1/webhooks/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  rotateWebhookSecret: (id) => apiRequest(`/api/v1/webhooks/${encodeURIComponent(id)}/rotate-secret`, { method: 'POST', body: {} }),
  testWebhook: (id, eventType = 'call.completed') =>
    apiRequest(`/api/v1/webhooks/${encodeURIComponent(id)}/test`, { method: 'POST', body: { eventType } }),
  listWebhookDeliveries: (id) => apiRequest(`/api/v1/webhooks/${encodeURIComponent(id)}/deliveries`),
  replayWebhookDelivery: (deliveryId) =>
    apiRequest(`/api/v1/webhooks/deliveries/${encodeURIComponent(deliveryId)}/replay`, { method: 'POST', body: {} }),

  // TC-07 Inbound Calling, IVR & Human Transfer
  getInboundCapabilities: () => apiRequest('/api/v1/inbound/capabilities'),
  listInboundNumbers: () => apiRequest('/api/v1/inbound/numbers'),
  createInboundNumber: (payload) => apiRequest('/api/v1/inbound/numbers', { method: 'POST', body: payload }),
  updateInboundNumber: (id, payload) => apiRequest(`/api/v1/inbound/numbers/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  deleteInboundNumber: (id) => apiRequest(`/api/v1/inbound/numbers/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  simulateInboundCall: (payload) => apiRequest('/api/v1/inbound/simulate', { method: 'POST', body: payload }),
  listInboundCalls: () => apiRequest('/api/v1/inbound/calls'),

  // TC-08 Call Recordings & Private Storage
  getRecordingSettings: () => apiRequest('/api/v1/recordings/settings'),
  updateRecordingSettings: (payload) => apiRequest('/api/v1/recordings/settings', { method: 'PUT', body: payload }),
  verifyRecordingStorage: () => apiRequest('/api/v1/recordings/settings/verify', { method: 'POST', body: {} }),
  getSessionRecording: (id, download = false) =>
    apiRequest(`/api/v1/sessions/${encodeURIComponent(id)}/recording${download ? '?download=true' : ''}`),
  setRecordingConsent: (id, payload) =>
    apiRequest(`/api/v1/sessions/${encodeURIComponent(id)}/recording/consent`, { method: 'POST', body: payload }),
  deleteSessionRecording: (id) =>
    apiRequest(`/api/v1/sessions/${encodeURIComponent(id)}/recording`, { method: 'DELETE' }),

  // TC-09 Subscriptions, Billing & Usage Ledger
  getBillingSummary: (period) =>
    apiRequest(`/api/v1/billing/summary${period ? `?period=${encodeURIComponent(period)}` : ''}`),
  updateSubscription: (payload) => apiRequest('/api/v1/billing/subscription', { method: 'PUT', body: payload }),
  cancelSubscription: () => apiRequest('/api/v1/billing/subscription/cancel', { method: 'POST', body: {} }),
  updateBillingDetails: (payload) => apiRequest('/api/v1/billing/details', { method: 'PUT', body: payload }),
  createTestCheckout: (payload) => apiRequest('/api/v1/billing/checkout', { method: 'POST', body: payload }),
  listInvoices: () => apiRequest('/api/v1/billing/invoices'),

  // TC-10 CRM & Communication Integrations + Workflow Automation
  getIntegrationCatalog: () => apiRequest('/api/v1/integrations/catalog'),
  listIntegrationConnections: () => apiRequest('/api/v1/integrations/connections'),
  createIntegrationConnection: (payload) => apiRequest('/api/v1/integrations/connections', { method: 'POST', body: payload }),
  updateIntegrationConnection: (id, payload) =>
    apiRequest(`/api/v1/integrations/connections/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  deleteIntegrationConnection: (id) =>
    apiRequest(`/api/v1/integrations/connections/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  verifyIntegrationConnection: (id) =>
    apiRequest(`/api/v1/integrations/connections/${encodeURIComponent(id)}/verify`, { method: 'POST', body: {} }),
  syncIntegrationConnection: (id, payload) =>
    apiRequest(`/api/v1/integrations/connections/${encodeURIComponent(id)}/sync`, { method: 'POST', body: payload }),
  listIntegrationSyncRuns: (id) =>
    apiRequest(`/api/v1/integrations/connections/${encodeURIComponent(id)}/sync-runs`),
  listCommTemplates: (channel) =>
    apiRequest(`/api/v1/integrations/templates${channel ? `?channel=${encodeURIComponent(channel)}` : ''}`),
  createCommTemplate: (payload) => apiRequest('/api/v1/integrations/templates', { method: 'POST', body: payload }),

  getWorkflowMeta: () => apiRequest('/api/v1/workflows/meta'),
  listWorkflows: () => apiRequest('/api/v1/workflows'),
  createWorkflow: (payload) => apiRequest('/api/v1/workflows', { method: 'POST', body: payload }),
  updateWorkflow: (id, payload) => apiRequest(`/api/v1/workflows/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  deleteWorkflow: (id) => apiRequest(`/api/v1/workflows/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  duplicateWorkflow: (id) => apiRequest(`/api/v1/workflows/${encodeURIComponent(id)}/duplicate`, { method: 'POST', body: {} }),
  testWorkflow: (id, payload) => apiRequest(`/api/v1/workflows/${encodeURIComponent(id)}/test`, { method: 'POST', body: { payload } }),
  listWorkflowExecutions: (workflowId) =>
    apiRequest(`/api/v1/workflows/executions${workflowId ? `?workflowId=${encodeURIComponent(workflowId)}` : ''}`),
  approveWorkflowExecution: (id) =>
    apiRequest(`/api/v1/workflows/executions/${encodeURIComponent(id)}/approve`, { method: 'POST', body: {} }),
  retryWorkflowExecution: (id) =>
    apiRequest(`/api/v1/workflows/executions/${encodeURIComponent(id)}/retry`, { method: 'POST', body: {} }),
  cancelWorkflowExecution: (id) =>
    apiRequest(`/api/v1/workflows/executions/${encodeURIComponent(id)}/cancel`, { method: 'POST', body: {} }),

  // TC-11 Organizations, Teams, RBAC & Audit Logs
  getRbacRoles: () => apiRequest('/api/v1/rbac/roles'),
  getMyRbacAccess: () => apiRequest('/api/v1/rbac/me'),
  getOrgProfile: () => apiRequest('/api/v1/org/profile'),
  updateOrgProfile: (payload) => apiRequest('/api/v1/org/profile', { method: 'PUT', body: payload }),
  listOrgMembers: () => apiRequest('/api/v1/org/members'),
  updateOrgMember: (id, payload) => apiRequest(`/api/v1/org/members/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  transferOrgOwnership: (targetMemberId) =>
    apiRequest('/api/v1/org/transfer-ownership', { method: 'POST', body: { targetMemberId } }),
  listOrgInvitations: () => apiRequest('/api/v1/org/invitations'),
  createOrgInvitation: (payload) => apiRequest('/api/v1/org/invitations', { method: 'POST', body: payload }),
  revokeOrgInvitation: (id) => apiRequest(`/api/v1/org/invitations/${encodeURIComponent(id)}/revoke`, { method: 'POST', body: {} }),
  listTeams: () => apiRequest('/api/v1/teams'),
  createTeam: (payload) => apiRequest('/api/v1/teams', { method: 'POST', body: payload }),
  deleteTeam: (id) => apiRequest(`/api/v1/teams/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  listAuditLogs: (params = {}) => {
    const q = new URLSearchParams();
    if (params.action) q.set('action', params.action);
    if (params.resourceType) q.set('resourceType', params.resourceType);
    return apiRequest(`/api/v1/audit-logs${q.toString() ? `?${q.toString()}` : ''}`);
  },

  // TC-12 Observability, System Health & Privacy Controls
  getSystemHealthDetails: () => apiRequest('/api/v1/system/health-details'),
  exportPrivacyData: () => apiRequest('/api/v1/privacy/export', { method: 'POST', body: {} }),
  deletePrivacyData: (confirm) => apiRequest('/api/v1/privacy/delete', { method: 'POST', body: { confirm } }),

  // TC-13B Guided Onboarding
  getOnboarding: () => apiRequest('/api/v1/onboarding'),
  updateOnboarding: (payload) => apiRequest('/api/v1/onboarding', { method: 'PUT', body: payload }),

  // TC-14A Readiness Center & TC-14B Telephony Providers Guide
  getReadinessCenter: () => apiRequest('/api/v1/readiness/center'),
  getTelephonyProvidersGuide: () => apiRequest('/api/v1/telephony/providers-guide'),

  // TC-15A Controlled Beta, Feedback & Product Analytics
  getBetaConfig: () => apiRequest('/api/v1/beta/config'),
  updateBetaConfig: (payload) => apiRequest('/api/v1/beta/config', { method: 'PUT', body: payload }),
  listBetaInvites: () => apiRequest('/api/v1/beta/invites'),
  createBetaInvite: (payload) => apiRequest('/api/v1/beta/invites', { method: 'POST', body: payload }),
  listFeedback: (params = {}) => {
    const q = new URLSearchParams();
    if (params.scope) q.set('scope', params.scope);
    if (params.status) q.set('status', params.status);
    if (params.category) q.set('category', params.category);
    return apiRequest(`/api/v1/feedback${q.toString() ? `?${q.toString()}` : ''}`);
  },
  submitFeedback: (payload) => apiRequest('/api/v1/feedback', { method: 'POST', body: payload }),
  updateFeedbackAdmin: (id, payload) => apiRequest(`/api/v1/feedback/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  recordProductEvent: (payload) => apiRequest('/api/v1/product-analytics/events', { method: 'POST', body: payload }),
  getProductAnalyticsSummary: () => apiRequest('/api/v1/product-analytics/summary'),
};
