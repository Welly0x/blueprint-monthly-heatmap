import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { Check, ChevronLeft, ChevronRight, Info, LogOut } from 'lucide-react';
import { AuthGate } from './components/AuthGate';
import { CalendarGrid } from './components/CalendarGrid';
import { DemoInfoPanel } from './components/DemoInfoPanel';
import { StatsPanel } from './components/StatsPanel';
import { calculateMonthlyStats, getTodayKey, MONTH_NAMES } from './lib/dateUtils';
import {
  deleteSupabaseRecord,
  fetchSupabaseRecords,
  loadDemoRecords,
  resetDemoRecords,
  saveDemoRecords,
  upsertSupabaseRecord,
} from './lib/storage';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import type { PerformanceLevel, PerformanceMap } from './types/performance';

const INITIAL_YEAR = 2026;
const INITIAL_MONTH_INDEX = 11; // December 2026
const MIN_YEAR = 2026;
const MAX_YEAR = 2035;

export default function App() {
  const [year, setYear] = useState<number>(INITIAL_YEAR);
  const [monthIndex, setMonthIndex] = useState<number>(INITIAL_MONTH_INDEX);
  const [todayKey, setTodayKey] = useState<string>(() => getTodayKey());

  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(() => !isSupabaseConfigured);
  const [forceDemoMode, setForceDemoMode] = useState<boolean>(() => !isSupabaseConfigured);

  const [records, setRecords] = useState<PerformanceMap>({});
  const [loadingRecords, setLoadingRecords] = useState<boolean>(false);
  const [activeDateKey, setActiveDateKey] = useState<string | null>(null);
  const [showDemoInfo, setShowDemoInfo] = useState<boolean>(false);

  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const statusTimerRef = useRef<number | null>(null);

  const isDemoMode = !isSupabaseConfigured || forceDemoMode || !session;

  const yearOptions = useMemo(() => {
    const start = Math.min(MIN_YEAR, year);
    const end = Math.max(MAX_YEAR, year);
    const list: number[] = [];
    for (let y = start; y <= end; y++) {
      list.push(y);
    }
    return list;
  }, [year]);

  const flashStatus = useCallback((text: string) => {
    setStatusNote(text);
    if (statusTimerRef.current !== null) {
      window.clearTimeout(statusTimerRef.current);
    }
    statusTimerRef.current = window.setTimeout(() => {
      setStatusNote(null);
      statusTimerRef.current = null;
    }, 1800);
  }, []);

  // Keep todayKey fresh if embedded Notion tab stays open across midnight
  useEffect(() => {
    const syncToday = () => {
      const next = getTodayKey();
      setTodayKey((prev) => (prev === next ? prev : next));
    };
    window.addEventListener('focus', syncToday);
    document.addEventListener('visibilitychange', syncToday);
    return () => {
      window.removeEventListener('focus', syncToday);
      document.removeEventListener('visibilitychange', syncToday);
      if (statusTimerRef.current !== null) {
        window.clearTimeout(statusTimerRef.current);
      }
    };
  }, []);

  // Supabase Auth session subscription
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthReady(true);
      return;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        setSession(data.session ?? null);
        if (data.session) {
          setForceDemoMode(false);
        }
        setAuthReady(true);
      })
      .catch(() => {
        if (!mounted) return;
        setAuthReady(true);
      });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession ?? null);
      if (nextSession) {
        setForceDemoMode(false);
      }
    });

    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  // Load records from Supabase (authenticated) or localStorage (Demo Mode)
  useEffect(() => {
    if (!authReady) return;

    if (isSupabaseConfigured && session?.user?.id && !forceDemoMode) {
      let active = true;
      setLoadingRecords(true);
      setErrorBanner(null);

      fetchSupabaseRecords(session.user.id)
        .then((loaded) => {
          if (!active) return;
          setRecords(loaded);
        })
        .catch((err) => {
          if (!active) return;
          setErrorBanner(err instanceof Error ? err.message : 'Unable to load records.');
        })
        .finally(() => {
          if (active) setLoadingRecords(false);
        });

      return () => {
        active = false;
      };
    }

    if (isDemoMode) {
      setRecords(loadDemoRecords());
      setLoadingRecords(false);
    }
  }, [authReady, session, forceDemoMode, isDemoMode]);

  const stats = useMemo(
    () => calculateMonthlyStats(records, year, monthIndex, todayKey),
    [records, year, monthIndex, todayKey],
  );

  const handleSelectLevel = useCallback(
    async (dateKey: string, level: PerformanceLevel) => {
      setErrorBanner(null);
      const previous = records[dateKey];

      setRecords((prev) => {
        const next = { ...prev, [dateKey]: level };
        if (isDemoMode) {
          saveDemoRecords(next);
        }
        return next;
      });

      if (isDemoMode) {
        flashStatus('Saved');
        return;
      }

      if (!session?.user?.id) return;

      setStatusNote('Saving...');
      try {
        await upsertSupabaseRecord(session.user.id, dateKey, level);
        flashStatus('Saved');
      } catch (err) {
        setRecords((prev) => {
          const reverted = { ...prev };
          if (previous) {
            reverted[dateKey] = previous;
          } else {
            delete reverted[dateKey];
          }
          return reverted;
        });
        setStatusNote(null);
        setErrorBanner(err instanceof Error ? err.message : 'Failed to save selection.');
      }
    },
    [records, isDemoMode, session, flashStatus],
  );

  const handleClearDay = useCallback(
    async (dateKey: string) => {
      setErrorBanner(null);
      const previous = records[dateKey];
      if (!previous) return;

      setRecords((prev) => {
        const next = { ...prev };
        delete next[dateKey];
        if (isDemoMode) {
          saveDemoRecords(next);
        }
        return next;
      });

      if (isDemoMode) {
        flashStatus('Cleared');
        return;
      }

      if (!session?.user?.id) return;

      setStatusNote('Saving...');
      try {
        await deleteSupabaseRecord(session.user.id, dateKey);
        flashStatus('Cleared');
      } catch (err) {
        setRecords((prev) => ({ ...prev, [dateKey]: previous }));
        setStatusNote(null);
        setErrorBanner(err instanceof Error ? err.message : 'Failed to clear day.');
      }
    },
    [records, isDemoMode, session, flashStatus],
  );

  const handleSignOut = async () => {
    if (!supabase) return;
    setActiveDateKey(null);
    await supabase.auth.signOut();
    setRecords({});
  };

  const handlePrevMonth = () => {
    setActiveDateKey(null);
    if (monthIndex === 0) {
      setYear((y) => y - 1);
      setMonthIndex(11);
    } else {
      setMonthIndex((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    setActiveDateKey(null);
    if (monthIndex === 11) {
      setYear((y) => y + 1);
      setMonthIndex(0);
    } else {
      setMonthIndex((m) => m + 1);
    }
  };

  const handleJumpToToday = () => {
    const now = new Date();
    setActiveDateKey(null);
    setYear(now.getFullYear());
    setMonthIndex(now.getMonth());
    setTodayKey(getTodayKey());
  };

  const todayPrefix = todayKey.slice(0, 7);
  const currentMonthPrefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
  const isCurrentMonthToday = todayPrefix === currentMonthPrefix;
  const showAuthScreen = isSupabaseConfigured && authReady && !session && !forceDemoMode;

  return (
    <main style={{ width: "100%", height: "470px", display: "flex", alignItems: "center", justifyContent: "center", padding: "12px 16px", boxSizing: "border-box" }} className="bg-transparent text-neutral-100">
      <div style={{ width: "100%", maxWidth: "680px", margin: "0 auto", transform: "translateY(-80px)" }} className="relative bg-transparent border-0 rounded-none px-0 py-0 flex flex-col justify-between">
        {/* Compact Top Header */}
        <header className="flex flex-wrap items-center justify-between gap-2 pb-1.5 mb-2 border-b border-neutral-800/80">
          <div className="flex items-center gap-3 min-w-0">
            <div className="min-w-0">
              <h1 className="text-xs sm:text-[13px] font-bold tracking-[0.16em] text-white leading-none whitespace-nowrap">
                BLUEPRINT
              </h1>
              <p className="mt-1 text-[9px] font-medium tracking-[0.18em] text-neutral-400 leading-none whitespace-nowrap">
                MONTHLY CONSISTENCY
              </p>
            </div>

            {statusNote && (
              <span
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-1 text-[10px] font-mono text-neutral-300 whitespace-nowrap"
              >
                {statusNote !== 'Saving...' && <Check className="w-2.5 h-2.5 text-white" />}
                <span>{statusNote}</span>
              </span>
            )}
          </div>

          {/* Right Controls: Mode/Auth + Month & Year Selectors + Prev/Next */}
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {isDemoMode && !showAuthScreen && (
              <button
                type="button"
                onClick={() => setShowDemoInfo((v) => !v)}
                aria-expanded={showDemoInfo}
                className="inline-flex items-center gap-1 text-[10px] font-mono tracking-[0.1em] text-neutral-400 hover:text-white transition-colors whitespace-nowrap cursor-pointer px-1 py-0.5 rounded focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
              >
                <Info className="w-2.5 h-2.5" />
                <span>DEMO MODE</span>
              </button>
            )}

            {isDemoMode && !showAuthScreen && isSupabaseConfigured && (
              <button
                type="button"
                onClick={() => {
                  setShowDemoInfo(false);
                  setForceDemoMode(false);
                }}
                className="text-[10px] font-medium text-neutral-300 hover:text-white underline underline-offset-4 whitespace-nowrap cursor-pointer px-1"
              >
                Sign In
              </button>
            )}

            {isSupabaseConfigured && session && !forceDemoMode && (
              <button
                type="button"
                onClick={handleSignOut}
                title={session.user.email ?? 'Sign out'}
                className="inline-flex items-center gap-1 text-[10px] font-medium text-neutral-400 hover:text-white transition-colors whitespace-nowrap cursor-pointer px-1.5 py-0.5 rounded focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
              >
                <LogOut className="w-3 h-3" />
                <span>Sign out</span>
              </button>
            )}

            {!showAuthScreen && (
              <div className="flex items-center gap-1 pl-1 border-l border-neutral-800/80">
                <label htmlFor="blueprint-month-select" className="sr-only">
                  Select Month
                </label>
                <select
                  id="blueprint-month-select"
                  value={monthIndex}
                  onChange={(e) => {
                    setActiveDateKey(null);
                    setMonthIndex(Number(e.target.value));
                  }}
                  className="bg-[#121212] border border-neutral-800 hover:border-neutral-600 text-white text-[11px] font-medium rounded-[3px] px-1.5 py-1 leading-none transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
                >
                  {MONTH_NAMES.map((name, idx) => (
                    <option key={name} value={idx} className="bg-[#121212] text-white">
                      {name}
                    </option>
                  ))}
                </select>

                <label htmlFor="blueprint-year-select" className="sr-only">
                  Select Year
                </label>
                <select
                  id="blueprint-year-select"
                  value={year}
                  onChange={(e) => {
                    setActiveDateKey(null);
                    setYear(Number(e.target.value));
                  }}
                  className="bg-[#121212] border border-neutral-800 hover:border-neutral-600 text-neutral-200 font-mono text-[11px] font-medium rounded-[3px] px-1.5 py-1 leading-none tabular-nums transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
                >
                  {yearOptions.map((y) => (
                    <option key={y} value={y} className="bg-[#121212] text-white">
                      {y}
                    </option>
                  ))}
                </select>

                {!isCurrentMonthToday && (
                  <button
                    type="button"
                    onClick={handleJumpToToday}
                    className="px-1.5 py-1 text-[10px] font-medium text-neutral-300 hover:text-white bg-[#121212] border border-neutral-800 hover:border-neutral-600 rounded-[3px] leading-none transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
                  >
                    Today
                  </button>
                )}

                <button
                  type="button"
                  onClick={handlePrevMonth}
                  aria-label="Previous month"
                  className="h-6 w-6 flex items-center justify-center bg-[#121212] border border-neutral-800 hover:border-neutral-600 text-neutral-300 hover:text-white rounded-[3px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  aria-label="Next month"
                  className="h-6 w-6 flex items-center justify-center bg-[#121212] border border-neutral-800 hover:border-neutral-600 text-neutral-300 hover:text-white rounded-[3px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Demo Mode Overlay Popover */}
        {showDemoInfo && isDemoMode && !showAuthScreen && (
          <DemoInfoPanel
            isSupabaseConfigured={isSupabaseConfigured}
            onResetSamples={() => {
              setRecords(resetDemoRecords(true));
              setActiveDateKey(null);
              setShowDemoInfo(false);
              flashStatus('Reset');
            }}
            onClearAllDemo={() => {
              setRecords(resetDemoRecords(false));
              setActiveDateKey(null);
              setShowDemoInfo(false);
              flashStatus('Cleared');
            }}
            onClose={() => setShowDemoInfo(false)}
          />
        )}

        {/* Inline Error Notification */}
        {errorBanner && (
          <div
            role="alert"
            className="mb-2 px-2.5 py-1 rounded-[3px] bg-[#141414] border border-neutral-700 text-[11px] text-neutral-200 flex items-center justify-between gap-2"
          >
            <span className="truncate">{errorBanner}</span>
            <button
              type="button"
              onClick={() => setErrorBanner(null)}
              className="text-[10px] text-neutral-400 hover:text-white underline cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Main Content */}
        {!authReady ? (
          <div className="py-12 text-center text-[11px] font-mono text-neutral-500">
            Loading workspace...
          </div>
        ) : showAuthScreen ? (
          <AuthGate onUseDemoMode={() => setForceDemoMode(true)} />
        ) : (
          <>
            {loadingRecords ? (
              <div className="py-12 text-center text-[11px] font-mono text-neutral-500">
                Loading monthly records...
              </div>
            ) : (
              <CalendarGrid
                year={year}
                monthIndex={monthIndex}
                todayKey={todayKey}
                records={records}
                stats={stats}
                activeDateKey={activeDateKey}
                onActiveDateChange={setActiveDateKey}
                onSelectLevel={handleSelectLevel}
                onClearDay={handleClearDay}
              />
            )}

            <StatsPanel stats={stats} />
          </>
        )}
      </div>
    </main>
  );
}
