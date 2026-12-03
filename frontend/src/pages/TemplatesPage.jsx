import React, { useState } from 'react';
import { Check, Palette } from 'lucide-react';
import PortfolioRenderer from '../templates/PortfolioRenderer';

const SAMPLE_PREVIEW_PORTFOLIO = {
  portfolioId: 'sample',
  slug: 'sample-dev',
  template: 'modern',
  headline: 'Full-Stack Software Engineer | Java • React • Cloud',
  aboutText:
    'Sample preview profile illustrating how each template structures your public GitHub repositories, languages, and contact links.',
  skills: ['Java', 'Spring Boot', 'React', 'TypeScript', 'Tailwind CSS', 'PostgreSQL'],
  languages: { Java: 120000, TypeScript: 85000, Python: 40000 },
  contact: { email: 'developer@example.com', website: 'https://github.com' },
  user: {
    githubUsername: 'sample-dev',
    displayName: 'Alex Rivera',
    avatarUrl: 'https://avatars.githubusercontent.com/u/9919?v=4',
    location: 'Bengaluru, IN',
    githubUrl: 'https://github.com',
    publicRepos: 24,
    followers: 120,
    following: 34,
  },
  projects: [
    {
      id: 'p1',
      title: 'distributed-job-runner',
      description: 'Fault-tolerant task execution engine built with Java 21 and Spring Boot.',
      repositoryUrl: 'https://github.com',
      language: 'Java',
      stars: 142,
      forks: 28,
      rankingScore: 92,
      rankingReason: '142 stars • recent activity • strong README',
      featured: true,
      visible: true,
    },
    {
      id: 'p2',
      title: 'react-ui-primitives',
      description: 'Accessible Tailwind CSS components with zero runtime dependencies.',
      repositoryUrl: 'https://github.com',
      language: 'TypeScript',
      stars: 89,
      forks: 14,
      rankingScore: 84,
      rankingReason: '89 stars • has README',
      featured: true,
      visible: true,
    },
  ],
  usingDemoData: true,
  demoNotice: 'Previewing sample layout — generate a portfolio to preview with your live GitHub data.',
};

export default function TemplatesPage({ templates, portfolio, onApplyTemplate, isSaving }) {
  const [previewTemplateId, setPreviewTemplateId] = useState(portfolio?.template || 'modern');

  const activeTemplateId = portfolio?.template || previewTemplateId;
  const previewModel = portfolio
    ? { ...portfolio, template: previewTemplateId }
    : { ...SAMPLE_PREVIEW_PORTFOLIO, template: previewTemplateId };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        <div className="flex items-center gap-2.5 mb-1">
          <Palette className="w-5 h-5 text-indigo-600" />
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Portfolio Templates</h1>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Switch between three distinct, production-ready portfolio templates.
        </p>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          {templates.map((tpl) => {
            const isSelected = previewTemplateId === tpl.id;
            const isApplied = portfolio && activeTemplateId === tpl.id;
            return (
              <div
                key={tpl.id}
                onClick={() => setPreviewTemplateId(tpl.id)}
                className={`cursor-pointer rounded-2xl border p-5 transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'border-indigo-600 ring-2 ring-indigo-100 dark:ring-indigo-950 bg-indigo-50/30 dark:bg-indigo-950/20'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 bg-white dark:bg-slate-900'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: tpl.accentColor || '#4F46E5' }}
                      />
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white">{tpl.name}</h3>
                    </div>
                    {isApplied && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-semibold">
                        <Check className="w-3 h-3" /> Active
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {tpl.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">{tpl.preview}</span>
                  {portfolio && (
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewTemplateId(tpl.id);
                        onApplyTemplate(tpl.id);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        isApplied
                          ? 'bg-emerald-600 text-white'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                      }`}
                    >
                      {isApplied ? 'Applied' : 'Use Template'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            Live Template Preview ({previewTemplateId})
          </h2>
          {portfolio && previewTemplateId !== portfolio.template && (
            <button
              type="button"
              disabled={isSaving}
              onClick={() => onApplyTemplate(previewTemplateId)}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
            >
              Apply "{previewTemplateId}" to My Portfolio
            </button>
          )}
        </div>
        <PortfolioRenderer portfolio={previewModel} />
      </div>
    </div>
  );
}
