import type { PerformanceLevel } from '../types/performance';

export const PERFORMANCE_OPTIONS: Array<{
  level: PerformanceLevel;
  label: string;
  shortLabel: string;
  weightLabel: string;
  swatchClass: string;
}> = [
  {
    level: 'great',
    label: 'Great Day',
    shortLabel: 'Great',
    weightLabel: '1.0×',
    swatchClass: 'bg-white border border-white',
  },
  {
    level: 'average',
    label: 'Average Day',
    shortLabel: 'Average',
    weightLabel: '0.5×',
    swatchClass: 'bg-[#7A7A7A] border border-[#8E8E8E]',
  },
  {
    level: 'no_progress',
    label: 'No Progress',
    shortLabel: 'No Progress',
    weightLabel: '0.0×',
    swatchClass: 'bg-[#262626] border border-[#3E3E3E]',
  },
];

export function getCellAppearance(level: PerformanceLevel | undefined): string {
  switch (level) {
    case 'great':
      return 'bg-white text-neutral-950 border-white hover:bg-neutral-200 hover:border-neutral-200';
    case 'average':
      return 'bg-[#7A7A7A] text-neutral-950 border-[#8A8A8A] hover:bg-[#8C8C8C] hover:border-[#9E9E9E]';
    case 'no_progress':
      return 'bg-[#262626] text-neutral-200 border-[#3A3A3A] hover:bg-[#333333] hover:border-[#4D4D4D]';
    default:
      return 'bg-[#0A0A0A] text-neutral-500 border-[#1D1D1D] hover:border-neutral-500 hover:text-neutral-200 hover:bg-[#121212]';
  }
}

export function getLevelLabel(level: PerformanceLevel | undefined): string {
  switch (level) {
    case 'great':
      return 'Great Day';
    case 'average':
      return 'Average Day';
    case 'no_progress':
      return 'No Progress';
    default:
      return 'Unrecorded';
  }
}
