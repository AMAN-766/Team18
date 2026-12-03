import React from 'react';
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
  Users,
  FolderGit2,
  Sparkles,
} from 'lucide-react';

export default function ModernTemplate({ portfolio }) {
  const { user, projects = [], skills = [], contact = {}, headline, aboutText, resumeUrl } = portfolio;

  const visibleProjects = projects.filter((p) => p.visible);
  const featured = visibleProjects.filter((p) => p.featured).slice(0, 6);
  const displayProjects = featured.length > 0 ? featured : visibleProjects.slice(0, 6);
  const languageEntries = Object.entries(portfolio.languages || {}).slice(0, 6);
  const totalBytes = languageEntries.reduce((acc, [, val]) => acc + val, 0);

  return (
    <div className="bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Hero Section */}
      <header className="border-b border-slate-100 bg-gradient-to-br from-slate-50 via-white to-indigo-50/60 px-6 py-10 sm:px-10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-start gap-5">
            {user?.avatarUrl && (
              <img
                src={user.avatarUrl}
                alt={user.displayName || user.githubUsername}
                className="w-20 h-20 rounded-2xl object-cover ring-4 ring-indigo-50 border border-slate-200 shrink-0"
              />
            )}
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-medium mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
                @{user?.githubUsername}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {user?.displayName || user?.githubUsername}
              </h1>
              {headline && (
                <p className="mt-1 text-base font-medium text-indigo-600">{headline}</p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-600">
                {user?.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    {user.location}
                  </span>
                )}
                {user?.githubUrl && (
                  <a
                    href={user.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-slate-700 hover:text-indigo-600 transition-colors"
                  >
                    <Github className="w-4 h-4" />
                    GitHub Profile
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={resumeUrl || `/api/portfolios/${portfolio.portfolioId}/resume.pdf`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition-colors"
            >
              <Download className="w-4 h-4" />
              Download Résumé PDF
            </a>
          </div>
        </div>
      </header>

      <div className="px-6 py-8 sm:px-10 space-y-10">
        {/* About + GitHub Stats */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-slate-50/70 rounded-xl p-6 border border-slate-100">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-2">
              About
            </h2>
            <p className="text-slate-700 leading-relaxed text-sm sm:text-base">
              {aboutText || user?.bio || 'Public GitHub developer profile.'}
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200 flex flex-col justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">
              GitHub Statistics
            </h2>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-2.5 rounded-lg bg-slate-50">
                <FolderGit2 className="w-4 h-4 text-indigo-600 mx-auto mb-1" />
                <div className="text-lg font-bold text-slate-900">{user?.publicRepos ?? 0}</div>
                <div className="text-[11px] text-slate-500">Repos</div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50">
                <Users className="w-4 h-4 text-blue-600 mx-auto mb-1" />
                <div className="text-lg font-bold text-slate-900">{user?.followers ?? 0}</div>
                <div className="text-[11px] text-slate-500">Followers</div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50">
                <Users className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
                <div className="text-lg font-bold text-slate-900">{user?.following ?? 0}</div>
                <div className="text-[11px] text-slate-500">Following</div>
              </div>
            </div>
          </div>
        </section>

        {/* Technical Skills & Languages */}
        {(skills.length > 0 || languageEntries.length > 0) && (
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Technical Skills</h2>
            {skills.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 text-xs font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}
            {languageEntries.length > 0 && totalBytes > 0 && (
              <div className="pt-2">
                <div className="flex h-2 rounded-full overflow-hidden bg-slate-100">
                  {languageEntries.map(([lang, bytes], idx) => {
                    const colors = ['bg-indigo-600', 'bg-blue-500', 'bg-sky-500', 'bg-emerald-500', 'bg-amber-500', 'bg-slate-400'];
                    const pct = Math.max(4, Math.round((bytes / totalBytes) * 100));
                    return (
                      <div
                        key={lang}
                        style={{ width: `${pct}%` }}
                        className={colors[idx % colors.length]}
                        title={`${lang}: ${pct}%`}
                      />
                    );
                  })}
                </div>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                  {languageEntries.map(([lang, bytes]) => (
                    <span key={lang}>
                      <strong className="text-slate-800">{lang}</strong> {Math.round((bytes / totalBytes) * 100)}%
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Featured Projects */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Featured Projects</h2>
            <span className="text-xs text-slate-500">
              Showing {displayProjects.length} selected {displayProjects.length === 1 ? 'project' : 'projects'}
            </span>
          </div>

          {displayProjects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
              No visible projects found for this profile yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {displayProjects.map((project) => (
                <article
                  key={project.id}
                  className="group rounded-xl border border-slate-200 bg-white p-5 hover:border-indigo-300 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                        {project.title}
                      </h3>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-medium shrink-0">
                        <Sparkles className="w-3 h-3 text-indigo-500" />
                        {Math.round(project.rankingScore)}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {project.description}
                    </p>
                    {project.rankingReason && (
                      <p className="mt-2 text-[11px] text-slate-400">{project.rankingReason}</p>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <div className="flex items-center gap-3">
                      {project.language && (
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-medium">
                          {project.language}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-amber-500" />
                        {project.stars}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <GitFork className="w-3.5 h-3.5 text-slate-400" />
                        {project.forks}
                      </span>
                    </div>
                    {project.repositoryUrl && (
                      <a
                        href={project.repositoryUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-700"
                      >
                        Repo <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Contact & Social Links */}
        <footer className="pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4 text-sm text-slate-600">
          <div className="flex flex-wrap items-center gap-4">
            {contact?.email && (
              <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-1.5 hover:text-indigo-600">
                <Mail className="w-4 h-4" /> {contact.email}
              </a>
            )}
            {contact?.website && (
              <a
                href={contact.website.startsWith('http') ? contact.website : `https://${contact.website}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-indigo-600"
              >
                <Globe className="w-4 h-4" /> Website
              </a>
            )}
            {contact?.linkedin && (
              <a
                href={contact.linkedin.startsWith('http') ? contact.linkedin : `https://${contact.linkedin}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-indigo-600"
              >
                <Linkedin className="w-4 h-4" /> LinkedIn
              </a>
            )}
            {contact?.twitter && (
              <a
                href={contact.twitter.startsWith('http') ? contact.twitter : `https://${contact.twitter}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-indigo-600"
              >
                <Twitter className="w-4 h-4" /> X / Twitter
              </a>
            )}
            {user?.githubUrl && (
              <a href={user.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-indigo-600">
                <Github className="w-4 h-4" /> @{user.githubUsername}
              </a>
            )}
          </div>
          <span className="text-xs text-slate-400">Template: Modern Developer</span>
        </footer>
      </div>
    </div>
  );
}
