import React from 'react';
import { Download, ExternalLink, Github, Mail, Globe, Linkedin, Twitter } from 'lucide-react';

export default function MinimalTemplate({ portfolio }) {
  const { user, projects = [], skills = [], contact = {}, headline, aboutText, resumeUrl } = portfolio;

  const visibleProjects = projects.filter((p) => p.visible);
  const featured = visibleProjects.filter((p) => p.featured).slice(0, 6);
  const displayProjects = featured.length > 0 ? featured : visibleProjects.slice(0, 6);

  return (
    <div className="bg-stone-50 text-stone-900 rounded-xl border border-stone-200 shadow-sm p-6 sm:p-10">
      {/* Compact Editorial Header */}
      <header className="pb-6 border-b border-stone-300 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-stone-950">
            {user?.displayName || user?.githubUsername}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-stone-600">
            <span className="font-mono text-xs text-stone-500">@{user?.githubUsername}</span>
            {headline && <span>· {headline}</span>}
            {user?.location && <span>· {user.location}</span>}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-stone-600">
            {user?.githubUrl && (
              <a href={user.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-stone-950 underline underline-offset-2">
                <Github className="w-3.5 h-3.5" /> GitHub
              </a>
            )}
            {contact?.email && (
              <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-1 hover:text-stone-950 underline underline-offset-2">
                <Mail className="w-3.5 h-3.5" /> {contact.email}
              </a>
            )}
            {contact?.website && (
              <a
                href={contact.website.startsWith('http') ? contact.website : `https://${contact.website}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-stone-950 underline underline-offset-2"
              >
                <Globe className="w-3.5 h-3.5" /> Website
              </a>
            )}
            {contact?.linkedin && (
              <a
                href={contact.linkedin.startsWith('http') ? contact.linkedin : `https://${contact.linkedin}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-stone-950 underline underline-offset-2"
              >
                <Linkedin className="w-3.5 h-3.5" /> LinkedIn
              </a>
            )}
            {contact?.twitter && (
              <a
                href={contact.twitter.startsWith('http') ? contact.twitter : `https://${contact.twitter}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-stone-950 underline underline-offset-2"
              >
                <Twitter className="w-3.5 h-3.5" /> Twitter
              </a>
            )}
          </div>
        </div>

        <a
          href={resumeUrl || `/api/portfolios/${portfolio.portfolioId}/resume.pdf`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-stone-800 bg-stone-900 text-stone-50 hover:bg-stone-800 text-xs font-medium shrink-0 self-start sm:self-end transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          Résumé PDF
        </a>
      </header>

      {/* Summary & GitHub Snapshot */}
      <section className="py-6 border-b border-stone-200 grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-3">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-stone-500 mb-2">
            Summary
          </h2>
          <p className="text-sm text-stone-800 leading-relaxed">
            {aboutText || user?.bio || 'Public GitHub software developer.'}
          </p>
        </div>
        <div className="text-xs text-stone-600 space-y-1.5 border-t md:border-t-0 md:border-l border-stone-200 pt-4 md:pt-0 md:pl-5">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-stone-500 mb-2">
            GitHub Metrics
          </h2>
          <div className="flex justify-between">
            <span>Public Repos</span>
            <strong className="text-stone-900">{user?.publicRepos ?? 0}</strong>
          </div>
          <div className="flex justify-between">
            <span>Followers</span>
            <strong className="text-stone-900">{user?.followers ?? 0}</strong>
          </div>
          <div className="flex justify-between">
            <span>Following</span>
            <strong className="text-stone-900">{user?.following ?? 0}</strong>
          </div>
        </div>
      </section>

      {/* Technical Skills */}
      {skills.length > 0 && (
        <section className="py-5 border-b border-stone-200">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-stone-500 mb-2">
            Technical Skills
          </h2>
          <p className="text-sm text-stone-800 leading-relaxed">
            {skills.join(' · ')}
          </p>
        </section>
      )}

      {/* Compact Resume-Oriented Project List */}
      <section className="py-6 space-y-4">
        <h2 className="text-[11px] font-bold uppercase tracking-widest text-stone-500">
          Selected Projects ({displayProjects.length})
        </h2>

        <div className="divide-y divide-stone-200">
          {displayProjects.map((project) => (
            <div key={project.id} className="py-3.5 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <h3 className="font-serif text-base font-bold text-stone-900">{project.title}</h3>
                  {project.language && (
                    <span className="text-[11px] font-mono text-stone-500">[{project.language}]</span>
                  )}
                </div>
                <div className="flex items-center gap-3 text-xs text-stone-500">
                  <span>{project.stars} stars · {project.forks} forks</span>
                  {project.repositoryUrl && (
                    <a
                      href={project.repositoryUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-stone-800 hover:underline font-medium"
                    >
                      Source <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
              <p className="mt-1 text-sm text-stone-700 leading-relaxed">{project.description}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="pt-4 border-t border-stone-200 flex items-center justify-between text-[11px] text-stone-500">
        <span>@{user?.githubUsername}</span>
        <span>Template: Minimal Professional</span>
      </footer>
    </div>
  );
}
