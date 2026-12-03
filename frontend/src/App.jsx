import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { api, subscribeToJobProgress } from './api/client';
import Sidebar from './components/Sidebar';
import DashboardPage from './pages/DashboardPage';
import PortfolioWorkspacePage from './pages/PortfolioWorkspacePage';
import TemplatesPage from './pages/TemplatesPage';
import ResumePage from './pages/ResumePage';
import SettingsPage from './pages/SettingsPage';
import PublicPortfolioPage from './pages/PublicPortfolioPage';

function StudioShell() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [templates, setTemplates] = useState([]);
  const [recentPortfolios, setRecentPortfolios] = useState([]);
  const [activePortfolio, setActivePortfolio] = useState(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isResyncing, setIsResyncing] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [toast, setToast] = useState(null); // { type: 'success' | 'error', text: string }
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('pg_dark') === 'true');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('pg_dark', String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    api.listTemplates().then(setTemplates).catch(() => {});
    refreshRecent();
  }, []);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  const refreshRecent = async () => {
    try {
      const list = await api.listPortfolios();
      setRecentPortfolios(list);
      if (!activePortfolio && list.length > 0) {
        setActivePortfolio(list[0]);
      }
    } catch {
      // backend may still be starting
    }
  };

  const handleGenerate = async (username, template) => {
    const jobId =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `job-${Date.now()}`;

    setIsGenerating(true);
    setProgress({
      jobId,
      step: 1,
      totalSteps: 7,
      stage: 'Connecting to GitHub',
      message: `Starting portfolio pipeline for @${username}...`,
      status: 'running',
      percent: 10,
    });

    const unsubscribe = subscribeToJobProgress(jobId, (evt) => {
      setProgress(evt);
    });

    try {
      const generated = await api.generatePortfolio({ username, template, jobId });
      setActivePortfolio(generated);
      setProgress({
        jobId,
        step: 7,
        totalSteps: 7,
        stage: 'Completed',
        message: 'Portfolio generated successfully.',
        status: 'completed',
        percent: 100,
      });
      showToast('success', `Portfolio generated for @${generated.user?.githubUsername} (/u/${generated.slug}).`);
      await refreshRecent();
    } catch (err) {
      setProgress(null);
      showToast('error', err.message || 'Failed to generate portfolio.');
    } finally {
      unsubscribe();
      setIsGenerating(false);
    }
  };

  const handleSelectPortfolio = async (id) => {
    try {
      const loaded = await api.getPortfolio(id);
      setActivePortfolio(loaded);
      setActiveTab('portfolio');
    } catch (err) {
      showToast('error', err.message);
    }
  };

  const handleSaveChanges = async (draftPortfolio) => {
    if (!draftPortfolio) return;
    setIsSaving(true);
    try {
      const updated = await api.updatePortfolio(draftPortfolio.portfolioId, {
        template: draftPortfolio.template,
        headline: draftPortfolio.headline,
        aboutText: draftPortfolio.aboutText,
        skills: draftPortfolio.skills,
        contact: draftPortfolio.contact,
        user: {
          displayName: draftPortfolio.user?.displayName,
          bio: draftPortfolio.user?.bio,
          location: draftPortfolio.user?.location,
        },
        projects: (draftPortfolio.projects || []).map((p, idx) => ({
          id: p.id,
          title: p.title,
          description: p.description,
          repositoryUrl: p.repositoryUrl,
          homepageUrl: p.homepageUrl,
          language: p.language,
          featured: p.featured,
          visible: p.visible,
          position: idx,
        })),
      });
      setActivePortfolio(updated);
      showToast('success', 'Portfolio edits saved. Manual edits are protected on resync.');
      await refreshRecent();
    } catch (err) {
      showToast('error', err.message || 'Failed to save portfolio changes.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddCustomProject = async (newProject) => {
    if (!activePortfolio) return;
    setIsSaving(true);
    try {
      const updated = await api.updatePortfolio(activePortfolio.portfolioId, {
        addProject: newProject,
      });
      setActivePortfolio(updated);
      showToast('success', `Added custom project "${newProject.title}".`);
    } catch (err) {
      showToast('error', err.message || 'Failed to add custom project.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleApplyTemplate = async (templateId) => {
    if (!activePortfolio) return;
    setIsSaving(true);
    try {
      const updated = await api.updatePortfolio(activePortfolio.portfolioId, {
        template: templateId,
      });
      setActivePortfolio(updated);
      showToast('success', `Template switched to "${templateId}".`);
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleResync = async () => {
    if (!activePortfolio) return;
    setIsResyncing(true);
    try {
      const synced = await api.resyncPortfolio(activePortfolio.portfolioId);
      setActivePortfolio(synced);
      showToast('success', 'GitHub data resynced! Your manually edited fields were preserved.');
      await refreshRecent();
    } catch (err) {
      showToast('error', err.message || 'Resync failed.');
    } finally {
      setIsResyncing(false);
    }
  };

  const handlePublish = async () => {
    if (!activePortfolio) return;
    setIsPublishing(true);
    try {
      const updated = await api.publishPortfolio(activePortfolio.portfolioId);
      setActivePortfolio(updated);
      showToast('success', `Portfolio is now live at /u/${updated.slug}`);
      await refreshRecent();
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setIsPublishing(false);
    }
  };

  const handleUnpublish = async () => {
    if (!activePortfolio) return;
    setIsPublishing(true);
    try {
      const updated = await api.unpublishPortfolio(activePortfolio.portfolioId);
      setActivePortfolio(updated);
      showToast('success', 'Portfolio reverted to private draft.');
      await refreshRecent();
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col lg:flex-row">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        portfolio={activePortfolio}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-5">
        {toast && (
          <div
            className={`rounded-xl border px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm shadow-sm ${
              toast.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            <div className="flex items-center gap-2">
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{toast.text}</span>
            </div>
            <button type="button" onClick={() => setToast(null)} className="opacity-60 hover:opacity-100">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <DashboardPage
            templates={templates}
            recentPortfolios={recentPortfolios}
            activePortfolio={activePortfolio}
            onGenerate={handleGenerate}
            onSelectPortfolio={handleSelectPortfolio}
            onNavigateTab={setActiveTab}
            isGenerating={isGenerating}
            progress={progress}
          />
        )}

        {activeTab === 'portfolio' && (
          <PortfolioWorkspacePage
            portfolio={activePortfolio}
            onPreviewChange={setActivePortfolio}
            onSave={handleSaveChanges}
            onAddCustomProject={handleAddCustomProject}
            onPublish={handlePublish}
            onUnpublish={handleUnpublish}
            onResync={handleResync}
            isSaving={isSaving}
            isResyncing={isResyncing}
            isPublishing={isPublishing}
          />
        )}

        {activeTab === 'templates' && (
          <TemplatesPage
            templates={templates}
            portfolio={activePortfolio}
            onApplyTemplate={handleApplyTemplate}
            isSaving={isSaving}
          />
        )}

        {activeTab === 'resume' && <ResumePage portfolio={activePortfolio} />}

        {activeTab === 'settings' && (
          <SettingsPage
            portfolio={activePortfolio}
            onResync={handleResync}
            onPublish={handlePublish}
            onUnpublish={handleUnpublish}
            isResyncing={isResyncing}
            isPublishing={isPublishing}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((d) => !d)}
          />
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<StudioShell />} />
        <Route path="/u/:slug" element={<PublicPortfolioPage />} />
      </Routes>
    </BrowserRouter>
  );
}
