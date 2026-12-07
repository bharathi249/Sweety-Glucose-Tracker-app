const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function isValidDateString(dateStr) {
  if (typeof dateStr !== 'string' || !DATE_REGEX.test(dateStr)) {
    return false;
  }

  const [year, month, day] = dateStr.split('-').map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day));

  return (
    utcDate.getUTCFullYear() === year &&
    utcDate.getUTCMonth() === month - 1 &&
    utcDate.getUTCDate() === day
  );
}

export function toUtcDate(dateStr) {
  return new Date(`${dateStr}T00:00:00.000Z`);
}

export function formatDateOnly(dateObj) {
  if (!dateObj) return null;
  if (typeof dateObj === 'string') return dateObj.slice(0, 10);
  return dateObj.toISOString().slice(0, 10);
}

export function getLocalTodayString(now = new Date()) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isFutureDate(dateStr, now = new Date()) {
  return dateStr > getLocalTodayString(now);
}

export function getMonthToDateRange(dateStr) {
  const [year, month] = dateStr.split('-');
  return {
    startDate: `${year}-${month}-01`,
    endDate: dateStr,
  };
}

export function getPreviousMonthRange(dateStr) {
  const [yearNum, monthNum] = dateStr.split('-').map(Number);

  let prevYear = yearNum;
  let prevMonth = monthNum - 1;

  if (prevMonth === 0) {
    prevYear -= 1;
    prevMonth = 12;
  }

  // Day 0 of `prevMonth` in 0-indexed JS months gives the last day of `prevMonth` (1-indexed)
  const lastDay = new Date(Date.UTC(prevYear, prevMonth, 0)).getUTCDate();
  const monthStr = String(prevMonth).padStart(2, '0');
  const lastDayStr = String(lastDay).padStart(2, '0');

  return {
    startDate: `${prevYear}-${monthStr}-01`,
    endDate: `${prevYear}-${monthStr}-${lastDayStr}`,
  };
}
