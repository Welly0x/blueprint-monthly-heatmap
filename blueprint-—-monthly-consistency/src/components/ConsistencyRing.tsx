import { motion } from 'motion/react';

interface ConsistencyRingProps {
  consistencyPercent: number;
  recordedCount: number;
  totalDaysInMonth: number;
  currentStreak: number;
}

const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function ConsistencyRing({
  consistencyPercent,
  recordedCount,
  totalDaysInMonth,
  currentStreak,
}: ConsistencyRingProps) {
  const clamped = Math.max(0, Math.min(100, consistencyPercent));
  const strokeDashoffset = CIRCUMFERENCE * (1 - clamped / 100);

  return (
    <aside
      aria-label="Monthly consistency progress"
      className="sm:w-[220px] shrink-0 sm:border-l sm:border-neutral-800/80 sm:pl-5 flex flex-col items-center justify-center"
    >
      <div className="relative w-[124px] h-[124px] flex items-center justify-center">
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full -rotate-90"
          role="img"
          aria-label={`Monthly consistency ${clamped}%`}
        >
          {/* Dark gray background track */}
          <circle
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            stroke="#222222"
            strokeWidth="6"
          />
          {/* White animated progress stroke */}
          <motion.circle
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            initial={false}
            animate={{ strokeDashoffset }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>

        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-mono text-[22px] font-semibold text-white tabular-nums leading-none">
            {clamped}%
          </span>
        </div>
      </div>

      <p className="mt-2 text-[9px] font-medium tracking-[0.16em] text-neutral-400 text-center whitespace-nowrap">
        MONTHLY CONSISTENCY
      </p>

      <div className="mt-1.5 flex items-center justify-center gap-2 text-[10.5px] text-neutral-400 whitespace-nowrap">
        <span>
          Recorded{' '}
          <span className="font-mono font-medium text-neutral-200 tabular-nums">
            {recordedCount}/{totalDaysInMonth}
          </span>
        </span>
        <span aria-hidden="true" className="text-neutral-700">
          ·
        </span>
        <span>
          Streak{' '}
          <span className="font-mono font-medium text-neutral-200 tabular-nums">
            {currentStreak}d
          </span>
        </span>
      </div>
    </aside>
  );
}
