import React from 'react';
import { CheckCircle2, Loader2, Circle } from 'lucide-react';

const STAGES = [
  'Connecting to GitHub',
  'Fetching repositories',
  'Analyzing projects',
  'Ranking repositories',
  'Generating portfolio',
  'Preparing résumé',
  'Completed',
];

export default function ProgressTracker({ progress, isGenerating }) {
  if (!isGenerating && !progress) return null;

  const currentStep = progress?.step || (isGenerating ? 1 : 0);
  const percent = progress?.percent ?? Math.round((currentStep / STAGES.length) * 100);

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            {progress?.stage || 'Generating Portfolio...'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {progress?.message || 'Initializing GitHub portfolio pipeline...'}
          </p>
        </div>
        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
          {percent}%
        </span>
      </div>

      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <div
          className="h-full bg-indigo-600 transition-all duration-300 rounded-full"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-1">
        {STAGES.map((label, index) => {
          const stepNum = index + 1;
          const done = currentStep > stepNum || progress?.status === 'completed';
          const active = !done && currentStep === stepNum && isGenerating;
          return (
            <div
              key={label}
              className={`flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[11px] font-medium border ${
                done
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                  : active
                    ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300'
                    : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200/60 dark:border-slate-800 text-slate-400'
              }`}
            >
              {done ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
              ) : active ? (
                <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin text-indigo-600" />
              ) : (
                <Circle className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="truncate">{label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
