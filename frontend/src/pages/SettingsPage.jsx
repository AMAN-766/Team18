import React from 'react';
import { RefreshCw, Globe, Lock, Moon, Sun, ShieldCheck } from 'lucide-react';

export default function SettingsPage({
  portfolio,
  onResync,
  onPublish,
  onUnpublish,
  isResyncing,
  isPublishing,
  darkMode,
  onToggleDarkMode,
}) {
  return (
    <div className="max-w-3xl space-y-6">
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Workspace Settings</h1>

        <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">Appearance</div>
            <div className="text-xs text-slate-500">Toggle light or dark dashboard theme</div>
          </div>
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            {darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          </button>
        </div>

        {portfolio && (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  GitHub Snapshot Resync
                </div>
                <div className="text-xs text-slate-500">
                  Refreshes stars, forks, and new repositories while preserving all manually edited fields.
                </div>
                {portfolio.lastSyncedAt && (
                  <div className="mt-1 text-[11px] text-slate-400">
                    Last synced: {new Date(portfolio.lastSyncedAt).toLocaleString()}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={onResync}
                disabled={isResyncing}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold disabled:opacity-60 shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isResyncing ? 'animate-spin' : ''}`} />
                {isResyncing ? 'Resyncing...' : 'Resync GitHub Data'}
              </button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  Public Visibility (/u/{portfolio.slug})
                </div>
                <div className="text-xs text-slate-500">
                  Control whether anyone with your unique link can view this portfolio.
                </div>
              </div>
              {portfolio.published ? (
                <button
                  type="button"
                  onClick={onUnpublish}
                  disabled={isPublishing}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100 shrink-0"
                >
                  <Lock className="w-3.5 h-3.5" />
                  Unpublish Portfolio
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onPublish}
                  disabled={isPublishing}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shrink-0"
                >
                  <Globe className="w-3.5 h-3.5" />
                  Publish Portfolio
                </button>
              )}
            </div>

            <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 p-4 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="text-xs text-emerald-900 dark:text-emerald-200 space-y-1">
                <div className="font-semibold">Field-Level Edit Preservation Active</div>
                <p>
                  Any project titles, descriptions, profile fields, skills, or contact links you edit are tracked individually so resyncing from GitHub never overwrites your manual work.
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
