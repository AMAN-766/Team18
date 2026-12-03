import React, { useState } from 'react';
import {
  MapPin,
  Github,
  ExternalLink,
  Star,
  GitFork,
  Download,
  Mail,
  Globe,
  Linkedin,
  Twitter,
  Zap,
  Award,
} from 'lucide-react';

export default function CreativeTemplate({ portfolio }) {
  const { user, projects = [], skills = [], contact = {}, headline, aboutText, resumeUrl } = portfolio;
  const [selectedLang, setSelectedLang] = useState('All');

  const visibleProjects = projects.filter((p) => p.visible);
  const featured = visibleProjects.filter((p) => p.featured).slice(0, 6);
  const baseProjects = featured.length > 0 ? featured : visibleProjects.slice(0, 6);

  const projectLanguages = ['All', ...new Set(baseProjects.map((p) => p.language).filter(Boolean))];
  const displayProjects =
    selectedLang === 'All'
      ? baseProjects
      : baseProjects.filter((p) => p.language === selectedLang);

  return (
    <div className="bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
      {/* Vibrant Hero Banner */}
      <header className="relative px-6 py-10 sm:px-10 bg-gradient-to-r from-sky-600 via-blue-600 to-emerald-500">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-center gap-5">
            {user?.avatarUrl && (
              <img
                src={user.avatarUrl}
                alt={user.displayName || user.githubUsername}
                className="w-22 h-22 sm:w-24 sm:h-24 rounded-full object-cover ring-4 ring-white/30 shadow-lg shrink-0"
              />
            )}
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-white text-xs font-semibold">
                <Zap className="w-3.5 h-3.5 text-amber-300" />
                @{user?.githubUsername}
              </span>
              <h1 className="mt-2 text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                {user?.displayName || user?.githubUsername}
              </h1>
              {headline && <p className="mt-1 text-sky-100 font-medium text-base">{headline}</p>}
              <div className="mt-3 flex flex-wrap gap-4 text-xs sm:text-sm text-white/90">
                {user?.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-4 h-4" /> {user.location}
                  </span>
                )}
                {user?.githubUrl && (
                  <a
                    href={user.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 hover:underline"
                  >
                    <Github className="w-4 h-4" /> github.com/{user.githubUsername}
                  </a>
                )}
              </div>
            </div>
          </div>

          <a
            href={resumeUrl || `/api/portfolios/${portfolio.portfolioId}/resume.pdf`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-slate-900 hover:bg-sky-50 font-bold text-sm shadow-lg transition-transform hover:-translate-y-0.5 self-start md:self-center"
          >
            <Download className="w-4 h-4 text-blue-600" />
            Download Résumé
          </a>
        </div>
      </header>

      <div className="px-6 py-8 sm:px-10 space-y-10">
        {/* Highlight Metrics Strip */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Public Repos', value: user?.publicRepos ?? 0, accent: 'from-sky-500/20 to-blue-500/10 border-sky-500/30 text-sky-300' },
            { label: 'Followers', value: user?.followers ?? 0, accent: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-300' },
            { label: 'Following', value: user?.following ?? 0, accent: 'from-amber-500/20 to-orange-500/10 border-amber-500/30 text-amber-300' },
            { label: 'Featured', value: baseProjects.length, accent: 'from-indigo-500/20 to-sky-500/10 border-indigo-500/30 text-indigo-300' },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`rounded-xl border bg-gradient-to-br p-4 ${stat.accent}`}
            >
              <div className="text-2xl font-extrabold text-white">{stat.value}</div>
              <div className="text-xs font-medium mt-0.5">{stat.label}</div>
            </div>
          ))}
        </section>

        {/* About & Skills */}
        <section className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 rounded-2xl bg-slate-900/90 border border-slate-800 p-6">
            <h2 className="text-xs font-bold uppercase tracking-widest text-sky-400 mb-3">
              Developer Story
            </h2>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              {aboutText || user?.bio || 'Software creator building projects on GitHub.'}
            </p>
          </div>

          <div className="lg:col-span-2 rounded-2xl bg-slate-900/90 border border-slate-800 p-6">
            <h2 className="text-xs font-bold uppercase tracking-widest text-emerald-400 mb-3">
              Core Stack
            </h2>
            <div className="flex flex-wrap gap-2">
              {skills.length > 0 ? (
                skills.slice(0, 14).map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-sky-200 text-xs font-medium hover:border-sky-400 transition-colors"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400">Add skills in the live editor.</span>
              )}
            </div>
          </div>
        </section>

        {/* Interactive Featured Projects */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-sky-400" />
                Featured Showcase
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">Filter featured builds by primary language</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {projectLanguages.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setSelectedLang(lang)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                    selectedLang === lang
                      ? 'bg-sky-500 text-white shadow-sm'
                      : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {displayProjects.map((project) => (
              <article
                key={project.id}
                className="group rounded-2xl bg-slate-900 border border-slate-800 p-5 hover:border-sky-500/60 hover:-translate-y-0.5 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-bold text-white group-hover:text-sky-300 transition-colors">
                      {project.title}
                    </h3>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[11px] font-semibold">
                      Score {Math.round(project.rankingScore)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                    {project.description}
                  </p>
                  {project.topics?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {project.topics.slice(0, 4).map((t) => (
                        <span key={t} className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3 text-slate-400">
                    {project.language && (
                      <span className="text-sky-300 font-semibold">{project.language}</span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 text-amber-400" /> {project.stars}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <GitFork className="w-3.5 h-3.5" /> {project.forks}
                    </span>
                  </div>
                  {project.repositoryUrl && (
                    <a
                      href={project.repositoryUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300 font-semibold"
                    >
                      Explore <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="pt-6 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-4">
            {contact?.email && (
              <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-1.5 hover:text-sky-300">
                <Mail className="w-4 h-4" /> {contact.email}
              </a>
            )}
            {contact?.website && (
              <a
                href={contact.website.startsWith('http') ? contact.website : `https://${contact.website}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-sky-300"
              >
                <Globe className="w-4 h-4" /> Website
              </a>
            )}
            {contact?.linkedin && (
              <a
                href={contact.linkedin.startsWith('http') ? contact.linkedin : `https://${contact.linkedin}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-sky-300"
              >
                <Linkedin className="w-4 h-4" /> LinkedIn
              </a>
            )}
            {contact?.twitter && (
              <a
                href={contact.twitter.startsWith('http') ? contact.twitter : `https://${contact.twitter}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-sky-300"
              >
                <Twitter className="w-4 h-4" /> Twitter
              </a>
            )}
          </div>
          <span>Template: Creative Developer</span>
        </footer>
      </div>
    </div>
  );
}
