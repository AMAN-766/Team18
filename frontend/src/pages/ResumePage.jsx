import React from 'react';
import { Download, FileText, ExternalLink, CheckCircle2 } from 'lucide-react';

export default function ResumePage({ portfolio }) {
  if (!portfolio) {
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Generate a portfolio first to inspect and download your one-page résumé PDF.
        </p>
      </div>
    );
  }

  const visible = (portfolio.projects || []).filter((p) => p.visible);
  const featured = visible.filter((p) => p.featured).slice(0, 6);
  const selectedProjects = featured.length > 0 ? featured : visible.slice(0, 6);

  const downloadUrl = `/u/${portfolio.slug}/resume.pdf`;
  const inlinePreviewUrl = `/api/portfolios/${portfolio.portfolioId}/resume.pdf`;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-600" />
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">One-Page Résumé PDF</h1>
          </div>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Generated directly from your live portfolio data with clickable GitHub repository links.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <a
            href={downloadUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition-colors"
          >
            <Download className="w-4 h-4" />
            Download Résumé PDF
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Structured Data Summary */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-2">
              Included Résumé Content
            </h2>
            <div className="space-y-1 text-sm">
              <div className="font-bold text-slate-900 dark:text-white">
                {portfolio.user?.displayName || portfolio.user?.githubUsername}
              </div>
              <div className="text-xs text-slate-500 font-mono">@{portfolio.user?.githubUsername}</div>
              {portfolio.headline && <div className="text-xs text-slate-600 dark:text-slate-300">{portfolio.headline}</div>}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Summary</h3>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              {portfolio.aboutText || portfolio.user?.bio}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Skills ({portfolio.skills?.length || 0})
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {(portfolio.skills || []).slice(0, 16).map((s) => (
                <span key={s} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-medium">
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Selected Projects ({selectedProjects.length} / 6)
            </h3>
            <ul className="space-y-2">
              {selectedProjects.map((p) => (
                <li key={p.id} className="flex items-start justify-between gap-2 text-xs border-b border-slate-100 dark:border-slate-800 pb-2 last:border-0">
                  <div>
                    <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      {p.title}
                    </div>
                    <div className="text-[11px] text-slate-500 line-clamp-1">{p.description}</div>
                  </div>
                  {p.repositoryUrl && (
                    <a
                      href={p.repositoryUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-600 hover:text-indigo-700 shrink-0"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Live PDF Preview Frame */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Live PDF Render (<code className="font-mono">{downloadUrl}</code>)
            </span>
            <a
              href={inlinePreviewUrl}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-semibold text-indigo-600 hover:underline inline-flex items-center gap-1"
            >
              Open Full Tab <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <iframe
            title="Resume PDF Preview"
            src={`${inlinePreviewUrl}?t=${encodeURIComponent(portfolio.updatedAt || '')}`}
            className="w-full h-[720px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100"
          />
        </div>
      </div>
    </div>
  );
}
