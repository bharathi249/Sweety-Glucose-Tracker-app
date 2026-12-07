export function getLocalTodayString(now = new Date()) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTimeBasedGreeting(name, now = new Date()) {
  const hour = now.getHours();
  const displayName = name && name.trim() ? name.trim() : 'Sweety';
  if (hour < 12) return `Good morning, ${displayName}!`;
  if (hour < 17) return `Good afternoon, ${displayName}!`;
  return `Good evening, ${displayName}!`;
}

export function formatDisplayDate(dateStr) {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return dateStr;
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  return utcDate.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatFullDate(now = new Date()) {
  return now.toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function getGlucoseIndicator(value) {
  if (value < 70) {
    return {
      label: 'Low',
      badgeClass: 'bg-[#FDECE9] text-[#9C3524] border border-[#E56B55]',
    };
  }
  if (value <= 140) {
    return {
      label: 'In Range',
      badgeClass: 'bg-[#E4F5F0] text-[#22322F] border border-[#4CC9A7]',
    };
  }
  if (value <= 180) {
    return {
      label: 'Moderate',
      badgeClass: 'bg-[#F0F6F6] text-[#17544D] border border-[#D5E8E4]',
    };
  }
  return {
    label: 'High',
    badgeClass: 'bg-[#FDECE9] text-[#9C3524] border border-[#E56B55]',
  };
}
