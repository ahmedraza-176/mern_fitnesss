import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:5000/api/v1",
  withCredentials: true,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json"
  }
});

export function submitSupport(body) {
  return apiRequest('/support', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export default api ;