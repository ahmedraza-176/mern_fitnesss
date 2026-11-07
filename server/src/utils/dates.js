const DAY_MS = 24 * 60 * 60 * 1000;

function dayKey(date = new Date(), timeZone = 'UTC') {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return null;
  try {
 
    return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

function isDayKey(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function addDays(key, amount) {
  return new Date(Date.parse(`${key}T00:00:00Z`) + amount * DAY_MS).toISOString().slice(0, 10);
}

const daysBetween = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / DAY_MS);

function weekStartKey(key) {
  const weekday = new Date(`${key}T00:00:00Z`).getUTCDay();
  return addDays(key, -((weekday + 6) % 7));
}

function rangeKeys(start, end) {
  const keys = [];
  for (let k = start; k <= end && keys.length < 400; k = addDays(k, 1)) keys.push(k);
  return keys;
}

const weekdayName = (key) => ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date(`${key}T00:00:00Z`).getUTCDay()];

const keyToDate = (key) => new Date(`${key}T00:00:00Z`);

module.exports = { dayKey, isDayKey, addDays, daysBetween, weekStartKey, rangeKeys, weekdayName, keyToDate, DAY_MS };
