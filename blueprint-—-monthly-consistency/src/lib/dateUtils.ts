import type { CalendarCell, MonthlyStats, PerformanceMap } from '../types/performance';

export const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatDateKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

export function parseDateKey(dateKey: string): { year: number; monthIndex: number; day: number } {
  const [y, m, d] = dateKey.split('-').map(Number);
  return { year: y, monthIndex: m - 1, day: d };
}

export function getTodayKey(): string {
  const now = new Date();
  return formatDateKey(now.getFullYear(), now.getMonth(), now.getDate());
}

export function getPreviousDateKey(dateKey: string): string {
  const { year, monthIndex, day } = parseDateKey(dateKey);
  const dt = new Date(year, monthIndex, day - 1);
  return formatDateKey(dt.getFullYear(), dt.getMonth(), dt.getDate());
}

export function getDaysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

/**
 * Returns 0 for Monday, 1 for Tuesday, ..., 6 for Sunday.
 */
export function getMondayFirstOffset(year: number, monthIndex: number): number {
  const jsDay = new Date(year, monthIndex, 1).getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat
  return (jsDay + 6) % 7;
}

export function buildMonthGrid(year: number, monthIndex: number): CalendarCell[] {
  const daysInMonth = getDaysInMonth(year, monthIndex);
  const leadingEmpty = getMondayFirstOffset(year, monthIndex);
  const cells: CalendarCell[] = [];

  for (let i = 0; i < leadingEmpty; i++) {
    cells.push({
      dateKey: null,
      day: null,
      weekdayIndex: i % 7,
    });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const index = leadingEmpty + (day - 1);
    cells.push({
      dateKey: formatDateKey(year, monthIndex, day),
      day,
      weekdayIndex: index % 7,
    });
  }

  const remainder = cells.length % 7;
  if (remainder !== 0) {
    const trailing = 7 - remainder;
    for (let i = 0; i < trailing; i++) {
      cells.push({
        dateKey: null,
        day: null,
        weekdayIndex: (cells.length) % 7,
      });
    }
  }

  return cells;
}

export function formatReadableDate(dateKey: string): string {
  const { year, monthIndex, day } = parseDateKey(dateKey);
  const dt = new Date(year, monthIndex, day);
  const weekday = WEEKDAY_LABELS[(dt.getDay() + 6) % 7];
  return `${weekday}, ${SHORT_MONTH_NAMES[monthIndex]} ${day}, ${year}`;
}

export function calculateCurrentStreak(records: PerformanceMap, todayKey: string): number {
  let cursor: string | null = null;
  if (records[todayKey]) {
    cursor = todayKey;
  } else {
    const yesterdayKey = getPreviousDateKey(todayKey);
    if (records[yesterdayKey]) {
      cursor = yesterdayKey;
    }
  }

  if (!cursor) {
    return 0;
  }

  let streak = 0;
  while (cursor && records[cursor]) {
    streak += 1;
    cursor = getPreviousDateKey(cursor);
  }
  return streak;
}

export function calculateMonthlyStats(
  records: PerformanceMap,
  year: number,
  monthIndex: number,
  todayKey: string,
): MonthlyStats {
  const totalDaysInMonth = getDaysInMonth(year, monthIndex);
  let greatCount = 0;
  let averageCount = 0;
  let noProgressCount = 0;

  for (let day = 1; day <= totalDaysInMonth; day++) {
    const key = formatDateKey(year, monthIndex, day);
    const level = records[key];
    if (level === 'great') {
      greatCount += 1;
    } else if (level === 'average') {
      averageCount += 1;
    } else if (level === 'no_progress') {
      noProgressCount += 1;
    }
  }

  const recordedCount = greatCount + averageCount + noProgressCount;
  const consistencyPercent =
    recordedCount === 0
      ? 0
      : Math.round(((greatCount * 1 + averageCount * 0.5) / recordedCount) * 100);

  const currentStreak = calculateCurrentStreak(records, todayKey);

  return {
    greatCount,
    averageCount,
    noProgressCount,
    recordedCount,
    totalDaysInMonth,
    consistencyPercent,
    currentStreak,
  };
}
