import type { MonthlyStats } from '../types/performance';

interface StatsPanelProps {
  stats: MonthlyStats;
}

export function StatsPanel({ stats }: StatsPanelProps) {
  const { greatCount, averageCount, noProgressCount } = stats;

  return (
    <footer
      aria-label="Monthly performance breakdown"
      className="pt-1.5 mt-1.5 border-t border-neutral-800/80 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-[11px]"
    >
      {/* Compact Horizontal Breakdown with Monochrome Swatches */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-neutral-300">
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span aria-hidden="true" className="w-2 h-2 rounded-[1px] bg-white shrink-0" />
          <span className="text-neutral-400">Great Days</span>
          <span className="font-mono font-semibold text-white tabular-nums">{greatCount}</span>
        </span>

        <span aria-hidden="true" className="text-neutral-700">
          ·
        </span>

        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span aria-hidden="true" className="w-2 h-2 rounded-[1px] bg-[#7A7A7A] shrink-0" />
          <span className="text-neutral-400">Average Days</span>
          <span className="font-mono font-semibold text-white tabular-nums">{averageCount}</span>
        </span>

        <span aria-hidden="true" className="text-neutral-700">
          ·
        </span>

        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-[1px] bg-[#262626] border border-[#3E3E3E] shrink-0"
          />
          <span className="text-neutral-400">No Progress</span>
          <span className="font-mono font-semibold text-white tabular-nums">
            {noProgressCount}
          </span>
        </span>
      </div>
    </footer>
  );
}
