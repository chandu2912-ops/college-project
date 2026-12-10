const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const TOKEN_KEY = 'findit_ai_token';

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setAuthToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function checkBackendHealth() {
  try {
    const data = await request('/health');
    return {
      online: true,
      dbConnected: data.database === 'connected',
    };
  } catch {
    return { online: false, dbConnected: false };
  }
}

// Auth APIs
export async function registerUser(payload) {
  const data = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setAuthToken(data.token);
  return data;
}

export async function loginUser(payload) {
  const data = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setAuthToken(data.token);
  return data;
}

export async function fetchCurrentUser() {
  return request('/auth/me');
}

// Item APIs
export async function fetchItems(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return request(`/items${qs ? `?${qs}` : ''}`);
}

export async function createItemApi(itemPayload) {
  return request('/items', {
    method: 'POST',
    body: JSON.stringify(itemPayload),
  });
}

export async function seedItemsApi(items, reset = false) {
  return request('/items/seed', {
    method: 'POST',
    body: JSON.stringify({ items, reset }),
  });
}

export async function updateItemStatusApi(id, status) {
  return request(`/items/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

// Claim APIs
export async function fetchClaimsApi() {
  return request('/claims');
}

export async function createClaimApi(claimPayload) {
  return request('/claims', {
    method: 'POST',
    body: JSON.stringify(claimPayload),
  });
}

export async function reviewClaimApi(claimId, decision, recoveryStatus) {
  return request(`/claims/${encodeURIComponent(claimId)}/review`, {
    method: 'PATCH',
    body: JSON.stringify({ decision, recoveryStatus }),
  });
}

// Notification APIs
export async function fetchNotificationsApi() {
  return request('/notifications');
}

export async function markNotificationReadApi(id) {
  return request(`/notifications/${encodeURIComponent(id)}/read`, {
    method: 'PATCH',
  });
}

export async function markAllNotificationsReadApi() {
  return request('/notifications/read-all', {
    method: 'PATCH',
  });
}
