/**
 * Utilidades de fecha. Se trabaja con fechas sin hora (AAAA-MM-DD)
 * para evitar desfases por zona horaria.
 */

export function toISODate(value) {
  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value === 'string') {
    return value.slice(0, 10);
  }

  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }

  return String(value).slice(0, 10);
}

export function parseDateOnly(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    return null;
  }

  const [year, month, day] = value.trim().split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  const isRealDate =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;

  if (!isRealDate) {
    return null;
  }

  return {
    date,
    iso: `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  };
}

export function isFutureDate(date) {
  const now = new Date();
  const today = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );

  return date.getTime() > today;
}

export function calculateAge(value, reference = new Date()) {
  const iso = toISODate(value);

  if (!iso) {
    return null;
  }

  const birth = new Date(`${iso}T00:00:00Z`);

  if (Number.isNaN(birth.getTime())) {
    return null;
  }

  const refYear = reference.getUTCFullYear();
  const refMonth = reference.getUTCMonth();
  const refDay = reference.getUTCDate();

  let age = refYear - birth.getUTCFullYear();
  const monthDiff = refMonth - birth.getUTCMonth();

  if (monthDiff < 0 || (monthDiff === 0 && refDay < birth.getUTCDate())) {
    age -= 1;
  }

  return Math.max(0, age);
}
