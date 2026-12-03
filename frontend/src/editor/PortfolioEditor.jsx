import React, { useState } from 'react';
import {
  Save,
  Plus,
  Eye,
  EyeOff,
  Star,
  ArrowUp,
  ArrowDown,
  X,
  CheckCircle2,
  Sparkles,
  User,
  Wrench,
  FolderGit2,
  Mail,
} from 'lucide-react';

export default function PortfolioEditor({
  portfolio,
  onPreviewChange,
  onSave,
  onAddCustomProject,
  isSaving,
}) {
  const [section, setSection] = useState('projects');
  const [newSkill, setNewSkill] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [customForm, setCustomForm] = useState({
    title: '',
    description: '',
    repositoryUrl: '',
    homepageUrl: '',
    language: '',
    featured: true,
  });

  if (!portfolio) return null;

  const updateUserField = (field, value) => {
    onPreviewChange({
      ...portfolio,
      user: {
        ...portfolio.user,
        [field]: value,
      },
    });
  };

  const updatePortfolioField = (field, value) => {
    onPreviewChange({
      ...portfolio,
      [field]: value,
    });
  };

  const updateContactField = (field, value) => {
    onPreviewChange({
      ...portfolio,
      contact: {
        ...(portfolio.contact || {}),
        [field]: value,
      },
    });
  };

  const addSkill = (e) => {
    e.preventDefault();
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    const current = portfolio.skills || [];
    if (!current.includes(trimmed)) {
      updatePortfolioField('skills', [...current, trimmed]);
    }
    setNewSkill('');
  };

  const removeSkill = (skill) => {
    updatePortfolioField(
      'skills',
      (portfolio.skills || []).filter((s) => s !== skill)
    );
  };

  const updateProject = (projectId, patch) => {
    const next = (portfolio.projects || []).map((p) =>
      p.id === projectId ? { ...p, ...patch, manuallyEdited: true } : p
    );
    updatePortfolioField('projects', next);
  };

  const moveProject = (index, direction) => {
    const list = [...(portfolio.projects || [])];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= list.length) return;
    const temp = list[index];
    list[index] = list[targetIndex];
    list[targetIndex] = temp;
    const reindexed = list.map((item, idx) => ({ ...item, position: idx }));
    updatePortfolioField('projects', reindexed);
  };

  const handleCreateCustomProject = async (e) => {
    e.preventDefault();
    if (!customForm.title.trim()) return;
    await onAddCustomProject(customForm);
    setCustomForm({
      title: '',
      description: '',
      repositoryUrl: '',
      homepageUrl: '',
      language: '',
      featured: true,
    });
    setShowAddForm(false);
  };

  const featuredCount = (portfolio.projects || []).filter((p) => p.featured && p.visible).length;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      {/* Editor Header */}
      <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Live Portfolio Editor</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Changes update the preview immediately. Manual edits are preserved on GitHub resync.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSave(portfolio)}
          disabled={isSaving}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm disabled:opacity-60 transition-colors"
        >
          <Save className="w-3.5 h-3.5" />
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {/* Section Tabs */}
      <div className="px-5 pt-3 border-b border-slate-100 dark:border-slate-800 flex gap-2 overflow-x-auto">
        {[
          { id: 'projects', label: `Projects (${portfolio.projects?.length || 0})`, icon: FolderGit2 },
          { id: 'profile', label: 'Profile & Bio', icon: User },
          { id: 'skills', label: 'Skills', icon: Wrench },
          { id: 'contact', label: 'Contact Links', icon: Mail },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                section === tab.id
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="p-5">
        {/* Profile & Bio */}
        {section === 'profile' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  value={portfolio.user?.displayName || ''}
                  onChange={(e) => updateUserField('displayName', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Location
                </label>
                <input
                  type="text"
                  value={portfolio.user?.location || ''}
                  onChange={(e) => updateUserField('location', e.target.value)}
                  placeholder="City, Country"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Headline
              </label>
              <input
                type="text"
                value={portfolio.headline || ''}
                onChange={(e) => updatePortfolioField('headline', e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                About / Portfolio Summary
              </label>
              <textarea
                rows={4}
                value={portfolio.aboutText || ''}
                onChange={(e) => updatePortfolioField('aboutText', e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        )}

        {/* Skills */}
        {section === 'skills' && (
          <div className="space-y-4">
            <form onSubmit={addSkill} className="flex gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="Add a technical skill (e.g. Spring Boot, Docker, React)..."
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-xs font-semibold hover:bg-slate-800"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              {(portfolio.skills || []).map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-800 text-xs font-medium"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    className="hover:text-rose-600"
                    title="Remove skill"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Contact Info */}
        {section === 'contact' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Public Email
              </label>
              <input
                type="email"
                value={portfolio.contact?.email || ''}
                onChange={(e) => updateContactField('email', e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Personal Website
              </label>
              <input
                type="text"
                value={portfolio.contact?.website || ''}
                onChange={(e) => updateContactField('website', e.target.value)}
                placeholder="https://yoursite.dev"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                LinkedIn URL
              </label>
              <input
                type="text"
                value={portfolio.contact?.linkedin || ''}
                onChange={(e) => updateContactField('linkedin', e.target.value)}
                placeholder="https://linkedin.com/in/username"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                X / Twitter URL
              </label>
              <input
                type="text"
                value={portfolio.contact?.twitter || ''}
                onChange={(e) => updateContactField('twitter', e.target.value)}
                placeholder="https://x.com/username"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        )}

        {/* Projects Editor */}
        {section === 'projects' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                  {featuredCount} / 6
                </span>{' '}
                featured projects active for portfolio & résumé PDF.
              </div>
              <button
                type="button"
                onClick={() => setShowAddForm((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold hover:bg-slate-800"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Custom Project
              </button>
            </div>

            {showAddForm && (
              <form
                onSubmit={handleCreateCustomProject}
                className="rounded-xl border border-indigo-200 bg-indigo-50/40 dark:bg-indigo-950/20 dark:border-indigo-900 p-4 space-y-3"
              >
                <div className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
                  New Custom Project
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={customForm.title}
                    onChange={(e) => setCustomForm({ ...customForm, title: e.target.value })}
                    placeholder="Project title *"
                    className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-sm"
                  />
                  <input
                    type="text"
                    value={customForm.language}
                    onChange={(e) => setCustomForm({ ...customForm, language: e.target.value })}
                    placeholder="Primary language / stack"
                    className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  value={customForm.description}
                  onChange={(e) => setCustomForm({ ...customForm, description: e.target.value })}
                  placeholder="Short project description"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-sm"
                />
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="text"
                    value={customForm.repositoryUrl}
                    onChange={(e) => setCustomForm({ ...customForm, repositoryUrl: e.target.value })}
                    placeholder="Repository or live URL"
                    className="flex-1 min-w-[200px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-sm"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
                  >
                    Create Project
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-3 py-1.5 rounded-lg text-xs text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3 max-h-[620px] overflow-y-auto pr-1">
              {(portfolio.projects || []).map((project, index) => (
                <div
                  key={project.id}
                  className={`rounded-xl border p-4 transition-all ${
                    project.visible
                      ? 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
                      : 'border-slate-200/70 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 opacity-65'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        #{index + 1}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                        <Sparkles className="w-3 h-3" /> Score {Math.round(project.rankingScore)}
                      </span>
                      {project.manuallyEdited && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">
                          <CheckCircle2 className="w-3 h-3" /> Edited
                        </span>
                      )}
                      {project.customProject && (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-sky-50 text-sky-700">
                          Custom
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateProject(project.id, { featured: !project.featured })}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                          project.featured
                            ? 'bg-amber-50 border-amber-200 text-amber-700'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500'
                        }`}
                        title="Toggle featured in top 6"
                      >
                        <Star className="w-3 h-3" />
                        {project.featured ? 'Featured' : 'Feature'}
                      </button>

                      <button
                        type="button"
                        onClick={() => updateProject(project.id, { visible: !project.visible })}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50"
                        title={project.visible ? 'Hide project' : 'Show project'}
                      >
                        {project.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        {project.visible ? 'Visible' : 'Hidden'}
                      </button>

                      <button
                        type="button"
                        onClick={() => moveProject(index, -1)}
                        disabled={index === 0}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 disabled:opacity-30 hover:bg-slate-50"
                        title="Move up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveProject(index, 1)}
                        disabled={index === portfolio.projects.length - 1}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 disabled:opacity-30 hover:bg-slate-50"
                        title="Move down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-2">
                    <input
                      type="text"
                      value={project.title || ''}
                      onChange={(e) => updateProject(project.id, { title: e.target.value })}
                      className="sm:col-span-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <input
                      type="text"
                      value={project.language || ''}
                      onChange={(e) => updateProject(project.id, { language: e.target.value })}
                      placeholder="Language"
                      className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <textarea
                    rows={2}
                    value={project.description || ''}
                    onChange={(e) => updateProject(project.id, { description: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />

                  {project.rankingReason && (
                    <div className="mt-1.5 text-[11px] text-slate-400">
                      Ranking signals: {project.rankingReason}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
