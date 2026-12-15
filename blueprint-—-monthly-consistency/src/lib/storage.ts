import { supabase } from './supabase';
import { getTodayKey, pad2 } from './dateUtils';
import type { PerformanceLevel, PerformanceMap } from '../types/performance';

const DEMO_STORAGE_KEY = 'blueprint_demo_daily_performance_v1';
const DEMO_SEEDED_KEY = 'blueprint_demo_seeded_v1';

const VALID_LEVELS = new Set<PerformanceLevel>(['great', 'average', 'no_progress']);

function buildInitialDemoData(): PerformanceMap {
  // Seed sample entries in December 2026 up through Dec 13 (leaving Dec 14 unselected if today is Dec 14)
  const samplePattern: Array<[number, PerformanceLevel]> = [
    [1, 'great'],
    [2, 'great'],
    [3, 'average'],
    [4, 'great'],
    [5, 'no_progress'],
    [6, 'average'],
    [7, 'great'],
    [8, 'great'],
    [9, 'great'],
    [10, 'average'],
    [11, 'great'],
    [12, 'great'],
    [13, 'average'],
  ];

  const todayKey = getTodayKey();
  const seeded: PerformanceMap = {};

  for (const [day, level] of samplePattern) {
    const key = `2026-12-${pad2(day)}`;
    if (key < todayKey || !todayKey.startsWith('2026-12')) {
      seeded[key] = level;
    }
  }

  return seeded;
}

export function loadDemoRecords(): PerformanceMap {
  try {
    const alreadySeeded = window.localStorage.getItem(DEMO_SEEDED_KEY);
    if (!alreadySeeded) {
      const initial = buildInitialDemoData();
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(initial));
      window.localStorage.setItem(DEMO_SEEDED_KEY, '1');
      return initial;
    }

    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) {
      return {};
    }

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return {};
    }

    const clean: PerformanceMap = {};
    for (const [key, val] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof val === 'string' && VALID_LEVELS.has(val as PerformanceLevel)) {
        clean[key] = val as PerformanceLevel;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveDemoRecords(records: PerformanceMap): void {
  try {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(records));
    window.localStorage.setItem(DEMO_SEEDED_KEY, '1');
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function resetDemoRecords(withSamples: boolean): PerformanceMap {
  const next = withSamples ? buildInitialDemoData() : {};
  saveDemoRecords(next);
  return next;
}

export async function fetchSupabaseRecords(userId: string): Promise<PerformanceMap> {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  const { data, error } = await supabase
    .from('daily_performance')
    .select('date, performance_level')
    .eq('user_id', userId);

  if (error) {
    throw new Error(error.message);
  }

  const map: PerformanceMap = {};
  for (const row of data ?? []) {
    if (
      typeof row.date === 'string' &&
      typeof row.performance_level === 'string' &&
      VALID_LEVELS.has(row.performance_level as PerformanceLevel)
    ) {
      map[row.date] = row.performance_level as PerformanceLevel;
    }
  }
  return map;
}

export async function upsertSupabaseRecord(
  userId: string,
  dateKey: string,
  level: PerformanceLevel,
): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  const { error } = await supabase.from('daily_performance').upsert(
    {
      user_id: userId,
      date: dateKey,
      performance_level: level,
    },
    { onConflict: 'user_id,date' },
  );

  if (error) {
    throw new Error(error.message);
  }
}

export async function deleteSupabaseRecord(userId: string, dateKey: string): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  const { error } = await supabase
    .from('daily_performance')
    .delete()
    .eq('user_id', userId)
    .eq('date', dateKey);

  if (error) {
    throw new Error(error.message);
  }
}
