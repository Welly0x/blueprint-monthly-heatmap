import { RotateCcw, Trash2, X } from 'lucide-react';

interface DemoInfoPanelProps {
  isSupabaseConfigured: boolean;
  onResetSamples: () => void;
  onClearAllDemo: () => void;
  onClose: () => void;
}

export function DemoInfoPanel({
  isSupabaseConfigured,
  onResetSamples,
  onClearAllDemo,
  onClose,
}: DemoInfoPanelProps) {
  return (
    <div
      role="dialog"
      aria-label="Demo mode settings"
      className="absolute right-3 top-10 z-50 w-[260px] p-2.5 rounded-[5px] bg-[#111111] border border-neutral-700 shadow-[0_12px_32px_rgba(0,0,0,0.92)] text-[11px] text-neutral-300"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-white">Demo Mode</p>
          <p className="mt-0.5 text-[10px] text-neutral-400 leading-relaxed">
            {isSupabaseConfigured
              ? 'Previewing locally with browser localStorage.'
              : 'Supabase env vars not set. Changes save to browser localStorage.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close demo panel"
          className="p-0.5 text-neutral-500 hover:text-white rounded transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="mt-2.5 pt-2 border-t border-neutral-800 flex items-center gap-1.5">
        <button
          type="button"
          onClick={onResetSamples}
          className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 rounded-[3px] bg-[#181818] border border-neutral-800 hover:border-neutral-600 text-[10px] font-medium text-neutral-200 hover:text-white transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset Sample</span>
        </button>
        <button
          type="button"
          onClick={onClearAllDemo}
          className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 rounded-[3px] bg-[#181818] border border-neutral-800 hover:border-neutral-600 text-[10px] font-medium text-neutral-300 hover:text-white transition-colors cursor-pointer"
        >
          <Trash2 className="w-3 h-3" />
          <span>Clear All</span>
        </button>
      </div>
    </div>
  );
}
