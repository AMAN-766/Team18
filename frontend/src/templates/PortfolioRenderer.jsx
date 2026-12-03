import React from 'react';
import { AlertTriangle } from 'lucide-react';
import ModernTemplate from './ModernTemplate';
import CreativeTemplate from './CreativeTemplate';
import MinimalTemplate from './MinimalTemplate';

export default function PortfolioRenderer({ portfolio }) {
  if (!portfolio) return null;

  const renderTemplate = () => {
    switch (portfolio.template) {
      case 'creative':
        return <CreativeTemplate portfolio={portfolio} />;
      case 'minimal':
        return <MinimalTemplate portfolio={portfolio} />;
      case 'modern':
      default:
        return <ModernTemplate portfolio={portfolio} />;
    }
  };

  return (
    <div className="space-y-3">
      {portfolio.usingDemoData && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-900">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Demo Data Mode:</span>{' '}
            {portfolio.demoNotice || 'Showing clearly labeled sample GitHub repository metrics.'}
          </div>
        </div>
      )}
      {renderTemplate()}
    </div>
  );
}
