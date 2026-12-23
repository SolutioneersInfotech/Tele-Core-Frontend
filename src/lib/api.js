import { clearSession, getSession } from './auth.js';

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

export async function apiRequest(path, options = {}) {
  const session = getSession();
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  };

  if (session?.accessToken && !options.skipAuth) {
    headers.Authorization = `Bearer ${session.accessToken}`;
  }

  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    method: options.method || 'GET',
    headers,
    ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
  });

  if (res.status === 204) {
    return null;
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401 && !options.skipAuth) {
      clearSession();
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

export const teleCoreApi = {
  getHealth: () => apiRequest('/api/v1/health', { skipAuth: true }),
  getReadiness: () => apiRequest('/api/v1/ready', { skipAuth: true }),
  getMe: () => apiRequest('/api/v1/me'),
  getTtsProviders: () => apiRequest('/api/v1/tts/providers'),
  getDashboardSummary: () => apiRequest('/api/v1/dashboard/summary'),

  // Agents
  listAgents: () => apiRequest('/api/v1/agents'),
  createAgent: (payload) => apiRequest('/api/v1/agents', { method: 'POST', body: payload }),
  updateAgent: (id, payload) => apiRequest(`/api/v1/agents/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  deleteAgent: (id) => apiRequest(`/api/v1/agents/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Contacts
  listContacts: () => apiRequest('/api/v1/contacts'),
  createContact: (payload) => apiRequest('/api/v1/contacts', { method: 'POST', body: payload }),
  updateContact: (id, payload) => apiRequest(`/api/v1/contacts/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  deleteContact: (id) => apiRequest(`/api/v1/contacts/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Templates
  listTemplates: () => apiRequest('/api/v1/templates'),
  createTemplate: (payload) => apiRequest('/api/v1/templates', { method: 'POST', body: payload }),
  updateTemplate: (id, payload) => apiRequest(`/api/v1/templates/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  deleteTemplate: (id) => apiRequest(`/api/v1/templates/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Calls & Sessions
  listSessions: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''),
    ).toString();
    return apiRequest(`/api/v1/sessions${qs ? `?${qs}` : ''}`);
  },
  getSession: (id) => apiRequest(`/api/v1/sessions/${encodeURIComponent(id)}`),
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
};
