const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
function getSavedToken() {
  return (
    localStorage.getItem('qhse_token') ||
    sessionStorage.getItem('qhse_token') ||
    ''
  );
}

export function readStoredUser() {
  if (typeof window === 'undefined') return null;

  const keys = ['qhse_user', 'auth_user', 'user', 'currentUser'];
  for (const key of keys) {
    for (const storage of [window.localStorage, window.sessionStorage]) {
      try {
        const raw = storage.getItem(key);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        const candidate =
          parsed?.user && typeof parsed.user === 'object' ? parsed.user : parsed;
        if (
          candidate &&
          (candidate.name ||
            candidate.username ||
            candidate.email ||
            candidate.division ||
            candidate.department ||
            candidate.role)
        ) {
          return candidate;
        }
      } catch {
        // Ignore non-JSON values
      }
    }
  }
  return null;
}

export function clearAuthStorage() {
  localStorage.removeItem('qhse_token');
  sessionStorage.removeItem('qhse_token');
  localStorage.removeItem('qhse_user');
  sessionStorage.removeItem('qhse_user');
}

export function saveAuthSession({ token, user }, rememberMe = true) {
  clearAuthStorage();
  const storage = rememberMe ? localStorage : sessionStorage;
  if (token) storage.setItem('qhse_token', token);
  if (user) storage.setItem('qhse_user', JSON.stringify(user));
}

export function getAuthHeaders() {
  const token = getSavedToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}
async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  get: (path) => request(path, { method: 'GET' }),
  post: (path, body) =>
    request(path, { method: 'POST', body: JSON.stringify(body) }),
  put: (path, body) =>
    request(path, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (path) => request(path, { method: 'DELETE' }),
};

export default api;