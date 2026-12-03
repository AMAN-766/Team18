import React, { useState } from 'react';
import {
  Search,
  Sparkles,
  ArrowRight,
  FolderGit2,
  Users,
  Star,
  Clock,
} from 'lucide-react';
import ProgressTracker from '../components/ProgressTracker';
import PortfolioRenderer from '../templates/PortfolioRenderer';

export default function DashboardPage({
  templates,
  recentPortfolios,
  activePortfolio,
  onGenerate,
  onSelectPortfolio,
  onNavigateTab,
  isGenerating,
  progress,
}) {
  const [username, setUsername] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('modern');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim()) return;
    onGenerate(username.trim(), selectedTemplate);
  };

  const totalStars = (activePortfolio?.projects || []).reduce((sum, p) => sum + (p.stars || 0), 0);

  return (
    <div className="space-y-6">
      {/* Welcome & Generator Hero */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            Automated Developer Showcase & One-Page Résumé
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Turn any public GitHub profile into a polished portfolio
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Enter a GitHub username to fetch repositories, rank top projects, customize details live, and export a clickable one-page résumé PDF.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter GitHub username (e.g. torvalds, gaearon, or demo-dev)"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <select
            value={selectedTemplate}
            onChange={(e) => setSelectedTemplate(e.target.value)}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-3 text-sm font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {(templates.length > 0
              ? templates
              : [
                  { id: 'modern', name: 'Modern Developer' },
                  { id: 'creative', name: 'Creative Developer' },
                  { id: 'minimal', name: 'Minimal Professional' },
                ]
            ).map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                {tpl.name}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={isGenerating || !username.trim()}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm disabled:opacity-50 transition-colors shrink-0"
          >
            {isGenerating ? 'Generating...' : 'Generate Portfolio'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>Quick try:</span>
          {['torvalds', 'gaearon', 'demo-dev'].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => setUsername(sample)}
              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 hover:text-indigo-700 font-mono transition-colors"
            >
              {sample}
            </button>
          ))}
        </div>
      </section>

      {/* SSE Generation Progress */}
      <ProgressTracker progress={progress} isGenerating={isGenerating} />

      {/* Active Portfolio Quick Overview */}
      {activePortfolio && (
        <section className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Public Repos</span>
                <FolderGit2 className="w-4 h-4 text-indigo-500" />
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                {activePortfolio.user?.publicRepos ?? 0}
              </div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Total Repo Stars</span>
                <Star className="w-4 h-4 text-amber-500" />
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                {totalStars}
              </div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Followers</span>
                <Users className="w-4 h-4 text-blue-500" />
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                {activePortfolio.user?.followers ?? 0}
              </div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between">
              <div className="text-xs text-slate-500">Workspace Actions</div>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => onNavigateTab('portfolio')}
                  className="flex-1 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
                >
                  Open Editor
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('resume')}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Résumé
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Generated Portfolio Preview
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('portfolio')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
            >
              Edit & Publish <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <PortfolioRenderer portfolio={activePortfolio} />
        </section>
      )}

      {/* Recent Portfolios */}
      {recentPortfolios.length > 0 && (
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
            <Clock className="w-4 h-4 text-slate-400" />
            Recent Portfolios
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {recentPortfolios.map((item) => (
              <button
                key={item.portfolioId}
                type="button"
                onClick={() => onSelectPortfolio(item.portfolioId)}
                className={`text-left rounded-xl border p-3.5 transition-all hover:border-indigo-300 ${
                  activePortfolio?.portfolioId === item.portfolioId
                    ? 'border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/30'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                    {item.user?.displayName || item.slug}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      item.published ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {item.published ? 'Public' : 'Draft'}
                  </span>
                </div>
                <div className="mt-1 text-xs text-slate-500 font-mono truncate">/u/{item.slug}</div>
                <div className="mt-1 text-[11px] text-slate-400 capitalize">
                  Template: {item.template} · {item.projects?.length || 0} repos
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
