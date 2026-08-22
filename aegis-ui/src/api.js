const BASE_URL = '/api'

async function request(path, options = {}) {
  const token = localStorage.getItem('aegis_token')
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  })

  if (res.status === 401) {
    localStorage.removeItem('aegis_token')
    if (!path.includes('/auth/login') && !path.includes('/auth/register')) {
      window.location.href = '/login'
    }
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw { status: res.status, message: data.error || 'Request failed', data }
  }
  return data
}

export const api = {
  // Auth
  login: (username, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  register: (username, email, password) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify({ username, email, password }) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
  changePassword: (current_password, new_password) =>
    request('/auth/change-password', { method: 'POST', body: JSON.stringify({ current_password, new_password }) }),
  logoutAll: () => request('/auth/logout-all', { method: 'POST' }),

  // Events
  getEvents: () => request('/events'),
  getEvent: (id) => request(`/events/${id}`),
  createEvent: (data) => request('/events', { method: 'POST', body: JSON.stringify(data) }),
  runAnalysis: (eventId) => request(`/events/${eventId}/analyze`, { method: 'POST' }),
  getZoneDetail: (eventId, zoneId) => request(`/events/${eventId}/zones/${zoneId}`),

  // Admin
  getUsers: () => request('/admin/users'),
  updateUserRole: (userId, role) =>
    request(`/admin/users/${userId}/role`, { method: 'PUT', body: JSON.stringify({ role }) }),
  deactivateUser: (userId) =>
    request(`/admin/users/${userId}/deactivate`, { method: 'POST' }),
  getSecurity: () => request('/admin/security'),
  getAuditLogs: (limit = 50, offset = 0) =>
    request(`/admin/audit?limit=${limit}&offset=${offset}`),
  createUser: (data) =>
    request('/admin/users', { method: 'POST', body: JSON.stringify(data) }),

  // Health
  health: () => request('/health'),
}
