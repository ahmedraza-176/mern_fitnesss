import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const apiOrigin = baseURL.replace(/\/api\/?$/, '');

export const api = axios.create({ baseURL, withCredentials: true, timeout: 20000 });

export function errorMessage(error) {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.code === 'ECONNABORTED') return 'The request took too long. Please try again.';
  if (error?.message === 'Network Error') return `Could not reach the server at ${baseURL}. Is the API running?`;
  return error?.message || 'Something went wrong. Please try again.';
}

export function assetUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return `${apiOrigin}${path.startsWith('/') ? '' : '/'}${path}`;
}

export async function uploadImage(url, file, extraFields = {}) {
  const formData = new FormData();
  formData.append('image', file);
  for (const [key, value] of Object.entries(extraFields)) formData.append(key, value);
  const { data } = await api.post(url, formData);
  return data;
}

export default api;
