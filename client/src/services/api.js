import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json"
  }
});

export async function apiRequest(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const response = await fetch(`${API_URL}${path}`, { ...options, headers, credentials: 'include' });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && !['/auth/login', '/auth/register', '/auth/forgot-password', '/auth/reset-password'].some(p => path.startsWith(p))) {
      sessionStorage.removeItem('formwell_user');
      if (window.location.pathname.startsWith('/app') || window.location.pathname.startsWith('/admin') || window.location.pathname.startsWith('/onboarding')) window.location.assign('/login?expired=1');
    }
    throw new Error(data.message || 'The request could not be completed.');
  }
  return data;
}

export function authRequest(path, body) {
  return apiRequest(path, { method: 'POST', body: JSON.stringify(body) });
}

export function onboardingRequest(path, method = 'GET', body) {
  return apiRequest(path, { method, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
}


export function submitSupport(body) {
  return apiRequest('/support', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export default api ;