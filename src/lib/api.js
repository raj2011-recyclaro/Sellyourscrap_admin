const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

export class ApiError extends Error {
  constructor(message, status = 500, details = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export const getErrorMessage = (error) => {
  if (error instanceof ApiError && error.details?.length) {
    const msg = error.details.map((d) => d?.message).filter(Boolean).join(', ');
    if (msg) return msg;
  }
  return error?.message || 'Something went wrong.';
};

const buildUrl = (path, query) => {
  const url = new URL(`${BASE_URL.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`);
  if (query) {
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
    });
  }
  return url.toString();
};

const parseResponse = async (res) => {
  if (res.status === 204) return null;
  const text = await res.text();
  if (!text) return null;
  try { return JSON.parse(text); } catch { return { message: text }; }
};

export const rawRequest = async (path, { method = 'GET', body, query, token } = {}) => {
  const res = await fetch(buildUrl(path, query), {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const payload = await parseResponse(res);

  if (!res.ok) {
    throw new ApiError(
      payload?.message || `Request failed (${res.status})`,
      res.status,
      payload?.details || [],
    );
  }

  return payload;
};

/* ── Auth ── */
export const authApi = {
  firebaseLogin: (body) => rawRequest('auth/firebase-login', { method: 'POST', body }),
  refreshToken: (refreshToken) =>
    rawRequest('auth/refresh-token', { method: 'POST', body: { refreshToken } }),
};

/* ── Factory that injects token + handles refresh ── */
export const createRequest = (getSession, onRefreshed, onExpired) => async (path, options = {}) => {
  const session = getSession();
  if (!session?.accessToken) { onExpired(); throw new ApiError('Session expired', 401); }

  const attempt = (token) => rawRequest(path, { ...options, token });

  try {
    return await attempt(session.accessToken);
  } catch (err) {
    if (err.status !== 401 || !session.refreshToken) {
      if (err.status === 401) onExpired();
      throw err;
    }
    try {
      const refreshed = await authApi.refreshToken(session.refreshToken);
      const tokens = refreshed?.data || refreshed;
      onRefreshed(tokens.accessToken, tokens.refreshToken);
      return await attempt(tokens.accessToken);
    } catch {
      onExpired();
      throw new ApiError('Session expired. Please sign in again.', 401);
    }
  }
};

/* ── Admin endpoints ── */
export const adminApi = {
  stats: (req) => req('admin/stats'),
  listUsers: (req, query) => req('admin/users', { query }),
  acceptOnBehalf: (req, pickupId, buyerId) =>
    req(`admin/pickups/${pickupId}/accept-on-behalf`, { method: 'POST', body: { buyerId } }),
};

export const operationsApi = {
  listPickups: (req, query) => req('operations/pickups', { query }),
  getPickup: (req, id) => req(`operations/pickups/${id}`),
  takeover: (req, id, note) =>
    req(`operations/pickups/${id}/takeover`, { method: 'POST', body: { note } }),
  updateStatus: (req, id, status, note) =>
    req(`operations/pickups/${id}/status`, { method: 'PATCH', body: { status, note } }),
  listBuyers: (req, query) => req('operations/buyers', { query }),
};

export const userApi = {
  getMe: (req) => req('users/me'),
  updateMe: (req, body) => req('users/me', { method: 'PUT', body }),
};
