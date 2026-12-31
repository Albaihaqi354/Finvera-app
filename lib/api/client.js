const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1';

// ── Token helpers ─────────────────────────────────────────────────────────────
// Auth uses the HttpOnly cookie (`finvera_token`) set by the backend so JWTs
// are never exposed to JavaScript (XSS protection).

export function setToken() {
  // No-op: backend sets the HttpOnly cookie on /auth/login.
  // Clear any legacy token previously stored in localStorage.
  if (typeof window !== 'undefined') {
    localStorage.removeItem('finvera_token');
  }
}

export function removeToken() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('finvera_token');
    localStorage.removeItem('finvera_user');
  }
}

// ── Core fetch wrapper ────────────────────────────────────────────────────────

const PUBLIC_ENDPOINTS = new Set(['/auth/login', '/auth/register', '/preset-categories']);

async function fetchApi(endpoint, options = {}) {
  const isPublic = PUBLIC_ENDPOINTS.has(endpoint);

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    credentials: 'include',
    ...options,
    headers,
  });

  // Parse response body
  let data = {};
  const raw = await response.text();
  if (raw) {
    try {
      data = JSON.parse(raw);
    } catch {
      data = { error: raw };
    }
  }

  if (!response.ok) {
    // 401 on a protected route → token expired or invalid
    const isAuthEndpointFailure = isPublic && (response.status === 401 || response.status === 400);
    if (response.status === 401 && !isAuthEndpointFailure) {
      removeToken();
      if (typeof window !== 'undefined') {
        const path = window.location.pathname;
        const onSignInPage = path === '/auth/signin' || path.startsWith('/auth/signin/');
        if (!onSignInPage) {
          window.location.href = '/auth/signin';
        }
      }
    }
    // Normalise error message — backend uses both `error` and `message` fields
    const errMsg = data?.error || data?.message || `Request failed with status ${response.status}`;
    throw new Error(errMsg);
  }

  // Backend wraps data in a `data` envelope — unwrap it
  return data?.data !== undefined ? data.data : data;
}

// ── API surface ───────────────────────────────────────────────────────────────

function toQueryString(params = {}) {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      sp.append(key, String(value));
    }
  }
  const str = sp.toString();
  return str ? `?${str}` : '';
}

export const api = {
  auth: {
    login:    (credentials) => fetchApi('/auth/login',    { method: 'POST', body: JSON.stringify(credentials) }),
    register: (userData)    => fetchApi('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
    logout:   ()            => fetchApi('/auth/logout',   { method: 'POST' }),
  },

  presetCategories: {
    // Public — no auth required
    getAll: () => fetchApi('/preset-categories'),
  },

  users: {
    getProfile:     ()     => fetchApi('/users/me'),
    updateProfile:  (data) => fetchApi('/users/me',          { method: 'PUT',   body: JSON.stringify(data) }),
    updateSettings: (data) => fetchApi('/users/me/settings', { method: 'PATCH', body: JSON.stringify(data) }),
    changePassword: (data) => fetchApi('/users/me/password', { method: 'PUT',   body: JSON.stringify(data) }),
  },

  accounts: {
    getAll:  (params = {}) => fetchApi(`/accounts${toQueryString(params)}`),
    create:  (data)     => fetchApi('/accounts',       { method: 'POST',   body: JSON.stringify(data) }),
    update:  (id, data) => fetchApi(`/accounts/${id}`, { method: 'PUT',    body: JSON.stringify(data) }),
    delete:  (id)       => fetchApi(`/accounts/${id}`, { method: 'DELETE' }),
  },

  categories: {
    getAll:  (params = {}) => fetchApi(`/categories${toQueryString(params)}`),
    create:  (data)     => fetchApi('/categories',       { method: 'POST',   body: JSON.stringify(data) }),
    update:  (id, data) => fetchApi(`/categories/${id}`, { method: 'PUT',    body: JSON.stringify(data) }),
    delete:  (id)       => fetchApi(`/categories/${id}`, { method: 'DELETE' }),
  },

  tags: {
    getAll:  (params = {}) => fetchApi(`/tags${toQueryString(params)}`),
    create:  (data)     => fetchApi('/tags',       { method: 'POST',   body: JSON.stringify(data) }),
    update:  (id, data) => fetchApi(`/tags/${id}`, { method: 'PUT',    body: JSON.stringify(data) }),
    delete:  (id)       => fetchApi(`/tags/${id}`, { method: 'DELETE' }),
  },

  transactions: {
    /**
     * Fetch transactions with server-side pagination.
     * Default page=1, limit=20 — no longer fetching 1000 records at once.
     * Pass { page, limit, type, accountId, search, startDate, endDate } to filter.
     */
    getAll: (params = {}) => {
      const defaults = { page: 1, limit: 20 };
      return fetchApi(`/transactions${toQueryString({ ...defaults, ...params })}`);
    },
    // Aggregation endpoints — computed in DB, no row transfer.
    summary:      (params = {}) => fetchApi(`/transactions/summary${toQueryString(params)}`),
    rangeSummary: (params = {}) => fetchApi(`/transactions/range-summary${toQueryString(params)}`),
    categoryAgg:  (params = {}) => fetchApi(`/transactions/category-agg${toQueryString(params)}`),
    create:  (data)     => fetchApi('/transactions',       { method: 'POST',   body: JSON.stringify(data) }),
    update:  (id, data) => fetchApi(`/transactions/${id}`, { method: 'PUT',    body: JSON.stringify(data) }),
    delete:  (id)       => fetchApi(`/transactions/${id}`, { method: 'DELETE' }),
  },

  templates: {
    getAll:  (params = {}) => fetchApi(`/templates${toQueryString(params)}`),
    create:  (data)        => fetchApi('/templates',       { method: 'POST',   body: JSON.stringify(data) }),
    update:  (id, data)    => fetchApi(`/templates/${id}`, { method: 'PUT',    body: JSON.stringify(data) }),
    delete:  (id)          => fetchApi(`/templates/${id}`, { method: 'DELETE' }),
  },

  scheduled: {
    getAll:  (params = {}) => fetchApi(`/scheduled${toQueryString(params)}`),
    create:  (data)     => fetchApi('/scheduled',       { method: 'POST',   body: JSON.stringify(data) }),
    update:  (id, data) => fetchApi(`/scheduled/${id}`, { method: 'PUT',    body: JSON.stringify(data) }),
    delete:  (id)       => fetchApi(`/scheduled/${id}`, { method: 'DELETE' }),
  },

  // ── Financial Goals ───────────────────────────────────────────────────────
  goals: {
    getAll:  (params = {}) => fetchApi(`/goals${toQueryString(params)}`),
    create:  (data)        => fetchApi('/goals',              { method: 'POST',  body: JSON.stringify(data) }),
    getByID: (id)          => fetchApi(`/goals/${id}`),
    update:  (id, data)    => fetchApi(`/goals/${id}`,        { method: 'PUT',   body: JSON.stringify(data) }),
    deposit: (id, data)    => fetchApi(`/goals/${id}/deposit`,{ method: 'PATCH', body: JSON.stringify(data) }),
    delete:  (id)          => fetchApi(`/goals/${id}`,        { method: 'DELETE' }),
  },

  // ── Budgets ───────────────────────────────────────────────────────────────
  budgets: {
    getAll:   (params = {}) => fetchApi(`/budgets${toQueryString(params)}`),
    summary:  (params = {}) => fetchApi(`/budgets/summary${toQueryString(params)}`),
    create:   (data)        => fetchApi('/budgets',       { method: 'POST',  body: JSON.stringify(data) }),
    update:   (id, data)    => fetchApi(`/budgets/${id}`, { method: 'PUT',   body: JSON.stringify(data) }),
    delete:   (id)          => fetchApi(`/budgets/${id}`, { method: 'DELETE' }),
  },

  // ── Financial Health ──────────────────────────────────────────────────────
  financialHealth: {
    get: (params = {}) => fetchApi(`/financial-health${toQueryString(params)}`),
  },

  // ── Custom Exchange Rates ─────────────────────────────────────────────────
  exchangeRates: {
    getAll: ()         => fetchApi('/exchange-rates'),
    create: (data)     => fetchApi('/exchange-rates',       { method: 'POST',   body: JSON.stringify(data) }),
    update: (id, data) => fetchApi(`/exchange-rates/${id}`, { method: 'PUT',    body: JSON.stringify(data) }),
    delete: (id)       => fetchApi(`/exchange-rates/${id}`, { method: 'DELETE' }),
  },
};
