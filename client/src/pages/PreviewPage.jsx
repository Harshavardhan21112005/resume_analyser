import { useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader.jsx';
import { GlassPanel } from '../components/GlassPanel.jsx';
import { GradientButton } from '../components/GradientButton.jsx';
import { ProviderBadge } from '../components/ProviderBadge.jsx';
import { ResumePreview } from '../components/ResumePreview.jsx';
import { usePdfDownload } from '../hooks/usePdfDownload.js';
import { useResumeFlow } from '../hooks/useResumeFlow.jsx';

/**
 * Step 3: human-readable preview + download PDF (POST /generate-pdf).
 */
export function PreviewPage() {
  const navigate = useNavigate();
  const { improvedResume } = useResumeFlow();
  const { download, loading, error } = usePdfDownload();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (!improvedResume) {
    return <Navigate to="/" replace />;
  }

  const onDownload = async () => {
    try {
      await download(improvedResume);
    } catch {
      /* error below */
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-10 sm:px-6">
      <AppHeader />

      <GlassPanel className="p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <ProviderBadge provider={improvedResume.provider} />
            <h1 className="text-xl font-bold text-white">Optimized resume</h1>
            <p className="text-sm text-slate-400">Preview matches the PDF layout (sections &amp; spacing).</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <GradientButton onClick={onDownload} disabled={loading}>
              {loading ? 'Preparing PDF…' : 'Download PDF'}
            </GradientButton>
            <GradientButton variant="secondary" onClick={() => navigate('/results')}>
              Back to results
            </GradientButton>
          </div>
        </div>

        {error && (
          <p className="mt-4 rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
            {error}
          </p>
        )}

        <div className="mt-8">
          <ResumePreview data={improvedResume} />
        </div>
      </GlassPanel>
    </div>
  );
}
