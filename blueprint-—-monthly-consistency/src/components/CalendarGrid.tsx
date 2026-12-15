import { useMemo } from 'react';
import { buildMonthGrid, SHORT_MONTH_NAMES, WEEKDAY_LABELS } from '../lib/dateUtils';
import type { MonthlyStats, PerformanceLevel, PerformanceMap } from '../types/performance';
import { ConsistencyRing } from './ConsistencyRing';
import { DayPopover } from './DayPopover';
import { getCellAppearance, getLevelLabel } from './PerformanceSquare';

interface CalendarGridProps {
  year: number;
  monthIndex: number;
  todayKey: string;
  records: PerformanceMap;
  stats: MonthlyStats;
  activeDateKey: string | null;
  onActiveDateChange: (dateKey: string | null) => void;
  onSelectLevel: (dateKey: string, level: PerformanceLevel) => void;
  onClearDay: (dateKey: string) => void;
}

export function CalendarGrid({
  year,
  monthIndex,
  todayKey,
  records,
  stats,
  activeDateKey,
  onActiveDateChange,
  onSelectLevel,
  onClearDay,
}: CalendarGridProps) {
  const cells = useMemo(() => buildMonthGrid(year, monthIndex), [year, monthIndex]);
  const weekRows = Math.ceil(cells.length / 7);

  // Proportional square sizing (~25-30% larger) with uniform 5-6px spacing while preserving compact widget height
  const isSixWeekMonth = weekRows >= 6;
  const cellWidthClass = isSixWeekMonth
    ? 'w-[29px] sm:w-[31px]'
    : 'w-[34px] sm:w-[36px]';
  const cellSizeClass = isSixWeekMonth
    ? 'w-[29px] h-[29px] sm:w-[31px] sm:h-[31px]'
    : 'w-[34px] h-[34px] sm:w-[36px] sm:h-[36px]';

  return (
    <section
      aria-label="Monthly consistency calendar"
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-5"
    >
      {/* Left: Expanded 7-Column Monday-to-Sunday Calendar Heatmap */}
      <div className="flex-1 min-w-0 flex justify-center sm:justify-start">
        <div className="w-fit">
          <div className="grid grid-cols-7 gap-[5px] mb-[5px]">
            {WEEKDAY_LABELS.map((label) => (
              <div
                key={label}
                className={`${cellWidthClass} text-center text-[10px] font-medium text-neutral-500 leading-none py-0.5 select-none`}
              >
                {label}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-[5px]">
            {cells.map((cell, index) => {
              if (!cell.dateKey || !cell.day) {
                return (
                  <div
                    key={`empty-${index}`}
                    aria-hidden="true"
                    className={`${cellSizeClass} aspect-square rounded-[3px] border border-[#141414] bg-[#090909]`}
                  />
                );
              }

              const dateKey = cell.dateKey;
              const level = records[dateKey];
              const isToday = dateKey === todayKey;
              const isActive = activeDateKey === dateKey;
              const isLightCell = level === 'great' || level === 'average';
              const rowIndex = Math.floor(index / 7);

              return (
                <div key={dateKey} className={`relative ${isActive ? 'z-40' : ''}`}>
                  <button
                    type="button"
                    data-day-cell="true"
                    onClick={() => onActiveDateChange(isActive ? null : dateKey)}
                    aria-expanded={isActive}
                    aria-label={`${SHORT_MONTH_NAMES[monthIndex]} ${cell.day}, ${year}${isToday ? ' (Today)' : ''} — ${getLevelLabel(level)}`}
                    className={`${cellSizeClass} aspect-square relative rounded-[3px] border flex items-center justify-center font-mono text-[11px] font-medium leading-none tabular-nums transition-all duration-150 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white ${getCellAppearance(
                      level,
                    )} ${
                      isToday
                        ? 'ring-1 ring-white ring-offset-1 ring-offset-[#0C0C0C] font-bold'
                        : ''
                    } ${isActive ? 'ring-2 ring-neutral-300' : ''}`}
                  >
                    <span>{cell.day}</span>
                    {isToday && (
                      <span
                        aria-hidden="true"
                        className={`absolute top-[2.5px] right-[2.5px] w-1 h-1 rounded-[1px] ${
                          isLightCell ? 'bg-neutral-950' : 'bg-white'
                        }`}
                      />
                    )}
                  </button>

                  {isActive && (
                    <DayPopover
                      dateKey={dateKey}
                      currentLevel={level}
                      isToday={isToday}
                      anchorColumn={cell.weekdayIndex}
                      anchorRow={rowIndex}
                      onSelect={(targetKey, chosenLevel) => {
                        onSelectLevel(targetKey, chosenLevel);
                        onActiveDateChange(null);
                      }}
                      onClear={(targetKey) => {
                        onClearDay(targetKey);
                        onActiveDateChange(null);
                      }}
                      onClose={() => onActiveDateChange(null)}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Animated Circular Consistency Ring */}
      <ConsistencyRing
        consistencyPercent={stats.consistencyPercent}
        recordedCount={stats.recordedCount}
        totalDaysInMonth={stats.totalDaysInMonth}
        currentStreak={stats.currentStreak}
      />
    </section>
  );
}
