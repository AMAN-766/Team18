import React, { useState } from 'react';
import {
  Globe,
  Lock,
  Copy,
  Check,
  ExternalLink,
  RefreshCw,
  Download,
} from 'lucide-react';

export default function PublishBar({
  portfolio,
  onPublish,
  onUnpublish,
  onResync,
  isResyncing,
  isPublishing,
}) {
  const [copied, setCopied] = useState(false);

  if (!portfolio) return null;

  const fullPublicUrl = `${window.location.origin}/u/${portfolio.slug}`;
  const pdfUrl = portfolio.resumeUrl || `/u/${portfolio.slug}/resume.pdf`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullPublicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
            portfolio.published
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-slate-100 text-slate-700 border border-slate-200'
          }`}
        >
          {portfolio.published ? (
            <>
              <Globe className="w-3.5 h-3.5 text-emerald-600" />
              Public · Live
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5 text-slate-500" />
              Private Draft
            </>
          )}
        </span>

        <div className="flex items-center gap-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 px-3 py-1.5 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200">
          <span className="font-mono truncate max-w-[260px] sm:max-w-none">
            /u/{portfolio.slug}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="ml-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-[11px] font-medium hover:bg-slate-100 transition-colors"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
            {copied ? 'Copied' : 'Copy URL'}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onResync}
          disabled={isResyncing}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-60 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isResyncing ? 'animate-spin' : ''}`} />
          {isResyncing ? 'Resyncing...' : 'Resync GitHub'}
        </button>

        <a
          href={pdfUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
        >
          <Download className="w-3.5 h-3.5 text-indigo-600" />
          Download PDF
        </a>

        {portfolio.published ? (
          <>
            <a
              href={`/u/${portfolio.slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
            >
              Open Public URL
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={onUnpublish}
              disabled={isPublishing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold disabled:opacity-60 transition-colors"
            >
              Unpublish
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={onPublish}
            disabled={isPublishing}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm disabled:opacity-60 transition-colors"
          >
            <Globe className="w-3.5 h-3.5" />
            {isPublishing ? 'Publishing...' : 'Publish Portfolio'}
          </button>
        )}
      </div>
    </div>
  );
}
