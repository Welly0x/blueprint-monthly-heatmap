import { useEffect, useRef } from 'react';
import { Check, Eraser, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { formatReadableDate } from '../lib/dateUtils';
import type { PerformanceLevel } from '../types/performance';
import { PERFORMANCE_OPTIONS } from './PerformanceSquare';

interface DayPopoverProps {
  dateKey: string | null;
  currentLevel: PerformanceLevel | undefined;
  isToday: boolean;
  anchorColumn: number; // 0 (Mon) to 6 (Sun)
  anchorRow: number; // 0-based week row
  onSelect: (dateKey: string, level: PerformanceLevel) => void;
  onClear: (dateKey: string) => void;
  onClose: () => void;
}

export function DayPopover({
  dateKey,
  currentLevel,
  isToday,
  anchorColumn,
  anchorRow,
  onSelect,
  onClear,
  onClose,
}: DayPopoverProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!dateKey) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (panelRef.current?.contains(target)) return;
      if (target.closest('[data-day-cell="true"]')) return;
      onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [dateKey, onClose]);

  const horizontalAlignClass =
    anchorColumn <= 2
      ? 'left-0'
      : anchorColumn >= 4
        ? 'right-0'
        : 'left-1/2 -translate-x-1/2';

  // Open upward on lower calendar rows so popover never clips at the bottom of a 250px embed
  const openUpward = anchorRow >= 2;
  const verticalAlignClass = openUpward ? 'bottom-full mb-1.5' : 'top-full mt-1.5';

  return (
    <AnimatePresence>
      {dateKey && (
        <motion.div
          ref={panelRef}
          role="dialog"
          aria-label={`Select performance for ${formatReadableDate(dateKey)}`}
          initial={{ opacity: 0, y: openUpward ? 4 : -4, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: openUpward ? 4 : -4, scale: 0.98 }}
          transition={{ duration: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className={`absolute z-40 w-[196px] bg-[#111111] border border-neutral-700 rounded-[5px] p-2 shadow-[0_12px_32px_rgba(0,0,0,0.92)] ${horizontalAlignClass} ${verticalAlignClass}`}
        >
          <div className="flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-neutral-800">
            <div className="min-w-0 flex items-center gap-1.5">
              <p className="text-[11px] font-semibold text-neutral-100 truncate">
                {formatReadableDate(dateKey)}
              </p>
              {isToday && (
                <span className="text-[9px] font-mono text-neutral-400 shrink-0">· Today</span>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close day selector"
              className="p-0.5 text-neutral-500 hover:text-white rounded transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-0.5">
            {PERFORMANCE_OPTIONS.map((option) => {
              const active = currentLevel === option.level;
              return (
                <button
                  key={option.level}
                  type="button"
                  onClick={() => onSelect(dateKey, option.level)}
                  className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-[3px] text-left text-[11px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white ${
                    active
                      ? 'bg-neutral-800 text-white font-medium'
                      : 'text-neutral-300 hover:bg-neutral-800/70 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      aria-hidden="true"
                      className={`w-3 h-3 rounded-[2px] shrink-0 ${option.swatchClass}`}
                    />
                    <span className="truncate">{option.label}</span>
                  </span>
                  {active && <Check className="w-3 h-3 text-white shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="mt-1.5 pt-1.5 border-t border-neutral-800">
            <button
              type="button"
              disabled={!currentLevel}
              onClick={() => onClear(dateKey)}
              className={`w-full flex items-center justify-center gap-1.5 px-2 py-1 rounded-[3px] text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white ${
                currentLevel
                  ? 'text-neutral-300 hover:text-white hover:bg-neutral-800/70 cursor-pointer'
                  : 'text-neutral-600 cursor-not-allowed'
              }`}
            >
              <Eraser className="w-3 h-3" />
              <span>Clear Day</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
