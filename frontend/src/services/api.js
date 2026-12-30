const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5050/api').replace(/\/$/, '');

class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const config = {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch {
    throw new ApiError(
      'Unable to reach the Secret Box server. Please check your connection and try again.',
      0,
      null
    );
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message =
      payload?.message ||
      (response.status === 401
        ? 'Please sign in to continue.'
        : 'Something went wrong. Please try again.');
    throw new ApiError(message, response.status, payload);
  }

  return payload;
}

export const api = {
  // Public: submit only
  submitMessage: (body) =>
    request('/messages', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  // Protected: live reveal (single admin session required)
  getLiveMessages: () => request('/messages/live'),
  getShuffledLive: () => request('/messages/live/shuffled'),
  getRandomLive: (excludeIds = []) => {
    const qs = excludeIds.length ? `?exclude=${encodeURIComponent(excludeIds.join(','))}` : '';
    return request(`/messages/live/random${qs}`);
  },
  getLiveCount: () => request('/messages/live/count'),

  // Auth
  login: (username, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),

  // Single Admin
  getStats: () => request('/admin/stats'),

  getAdminMessages: (filters = {}) => {
    const qs = new URLSearchParams();
    Object.entries(filters).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '' && val !== 'all') {
        qs.set(key, String(val));
      }
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request(`/admin/messages${suffix}`);
  },

  updateMessage: (id, body) =>
    request(`/admin/messages/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  deleteMessage: (id) =>
    request(`/admin/messages/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  deleteViewedMessages: () =>
    request('/admin/messages/viewed', {
      method: 'DELETE',
    }),
};

export { ApiError };
