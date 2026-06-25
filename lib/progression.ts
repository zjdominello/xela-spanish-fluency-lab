import { START_DATE } from './plan-data';

export type DayStatus = {
  date: string;
  completed: boolean;
  unlocked: boolean;
  isCurrent: boolean;
  isFuture: boolean;
};

export function addDaysIso(dateIso: string, days: number) {
  const d = new Date(dateIso + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function daysBetween(start: string, end: string) {
  return Math.floor((new Date(end + 'T00:00:00').getTime() - new Date(start + 'T00:00:00').getTime()) / 86400000);
}

export function todayIsoLocal() {
  // Server UTC is okay for app progression; date query can override.
  return new Date().toISOString().slice(0, 10);
}

export function buildStudyCalendar(completedDates: Set<string>, startDate = START_DATE, today = todayIsoLocal(), visibleDays = 42) {
  const daysSinceStart = Math.max(0, daysBetween(startDate, today));
  const totalDays = Math.max(visibleDays, daysSinceStart + 21);

  let firstIncomplete = startDate;
  for (let i = 0; i <= totalDays + 365; i++) {
    const date = addDaysIso(startDate, i);
    if (!completedDates.has(date)) {
      firstIncomplete = date;
      break;
    }
  }

  const calendar: DayStatus[] = [];
  for (let i = 0; i < totalDays; i++) {
    const date = addDaysIso(startDate, i);
    const completed = completedDates.has(date);
    const unlocked = completed || date === firstIncomplete;
    calendar.push({
      date,
      completed,
      unlocked,
      isCurrent: date === firstIncomplete,
      isFuture: daysBetween(today, date) > 0
    });
  }

  return { firstIncomplete, calendar };
}

export function getDateLabel(dateIso: string) {
  const d = new Date(dateIso + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', weekday: 'short' });
}
