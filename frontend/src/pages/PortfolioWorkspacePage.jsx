import React, { useState } from 'react';
import { Columns2, Eye, SlidersHorizontal } from 'lucide-react';
import PublishBar from '../components/PublishBar';
import PortfolioEditor from '../editor/PortfolioEditor';
import PortfolioRenderer from '../templates/PortfolioRenderer';

export default function PortfolioWorkspacePage({
  portfolio,
  onPreviewChange,
  onSave,
  onAddCustomProject,
  onPublish,
  onUnpublish,
  onResync,
  isSaving,
  isResyncing,
  isPublishing,
}) {
  const [viewMode, setViewMode] = useState('split'); // 'split' | 'editor' | 'preview'

  if (!portfolio) {
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Generate a portfolio from the Dashboard first to edit and preview it here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PublishBar
        portfolio={portfolio}
        onPublish={onPublish}
        onUnpublish={onUnpublish}
        onResync={onResync}
        isResyncing={isResyncing}
        isPublishing={isPublishing}
      />

      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Portfolio Studio
        </h2>
        <div className="inline-flex rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 gap-1">
          {[
            { id: 'split', label: 'Split View', icon: Columns2 },
            { id: 'editor', label: 'Editor', icon: SlidersHorizontal },
            { id: 'preview', label: 'Preview', icon: Eye },
          ].map((mode) => {
            const Icon = mode.icon;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setViewMode(mode.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  viewMode === mode.id
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {mode.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        className={`grid gap-6 ${
          viewMode === 'split' ? 'grid-cols-1 2xl:grid-cols-12' : 'grid-cols-1'
        }`}
      >
        {(viewMode === 'split' || viewMode === 'editor') && (
          <div className={viewMode === 'split' ? '2xl:col-span-5' : ''}>
            <PortfolioEditor
              portfolio={portfolio}
              onPreviewChange={onPreviewChange}
              onSave={onSave}
              onAddCustomProject={onAddCustomProject}
              isSaving={isSaving}
            />
          </div>
        )}

        {(viewMode === 'split' || viewMode === 'preview') && (
          <div className={viewMode === 'split' ? '2xl:col-span-7' : ''}>
            <PortfolioRenderer portfolio={portfolio} />
          </div>
        )}
      </div>
    </div>
  );
}
