export type PerformanceLevel = 'great' | 'average' | 'no_progress';

export interface DailyPerformanceRecord {
  id: string;
  user_id: string;
  date: string;
  performance_level: PerformanceLevel;
  created_at: string;
  updated_at: string;
}

export type PerformanceMap = Record<string, PerformanceLevel>;

export interface MonthlyStats {
  greatCount: number;
  averageCount: number;
  noProgressCount: number;
  recordedCount: number;
  totalDaysInMonth: number;
  consistencyPercent: number;
  currentStreak: number;
}

export interface CalendarCell {
  dateKey: string | null;
  day: number | null;
  weekdayIndex: number; // 0 = Monday ... 6 = Sunday
}
