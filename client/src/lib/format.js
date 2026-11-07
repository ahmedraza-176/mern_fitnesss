
export function formatDate(dateKey, options = { month: 'short', day: 'numeric' }) {
  if (!dateKey) return '';
  const date = typeof dateKey === 'string' ? new Date(`${dateKey.slice(0, 10)}T00:00:00`) : new Date(dateKey);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(undefined, options);
}

export function formatDateTime(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export function relativeTime(value) {
  const diffMs = Date.now() - new Date(value).getTime();
  const minutes = Math.round(diffMs / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(value, { month: 'short', day: 'numeric', year: 'numeric' });
}

export const formatNumber = (value, decimals = 0) => (Number(value) || 0).toLocaleString(undefined, { maximumFractionDigits: decimals });

export function formatDuration(minutes) {
  const m = Math.round(Number(minutes) || 0);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

export const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const browserTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
