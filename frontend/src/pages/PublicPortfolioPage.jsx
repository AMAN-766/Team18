import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Download, Lock, Loader2 } from 'lucide-react';
import { api } from '../api/client';
import PortfolioRenderer from '../templates/PortfolioRenderer';

export default function PublicPortfolioPage() {
  const { slug } = useParams();
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .getPublicPortfolio(slug)
      .then((data) => {
        if (active) setPortfolio(data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Portfolio not found or private.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
          Loading portfolio...
        </div>
      </div>
    );
  }

  if (error || !portfolio) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl bg-white border border-slate-200 p-8 text-center shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-lg font-bold text-slate-900">Portfolio Unavailable</h1>
          <p className="text-sm text-slate-600">
            {error || `The portfolio at /u/${slug} is private or does not exist.`}
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Go to Portfolio Generator
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-4">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <Link to="/" className="inline-flex items-center gap-1.5 hover:text-slate-900 font-medium">
            <ArrowLeft className="w-3.5 h-3.5" />
            Built with PortfoliGit
          </Link>
          <a
            href={`/u/${portfolio.slug}/resume.pdf`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-indigo-600 font-semibold shadow-2xs"
          >
            <Download className="w-3.5 h-3.5" />
            Download Résumé PDF
          </a>
        </div>

        <PortfolioRenderer portfolio={portfolio} />
      </div>
    </div>
  );
}
