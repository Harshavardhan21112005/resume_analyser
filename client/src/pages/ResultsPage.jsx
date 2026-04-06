import { useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader.jsx';
import { GlassPanel } from '../components/GlassPanel.jsx';
import { GradientButton } from '../components/GradientButton.jsx';
import { ScoreRing } from '../components/ScoreRing.jsx';
import { Spinner } from '../components/Spinner.jsx';
import { SuggestionCards } from '../components/SuggestionCards.jsx';
import { ProviderBadge } from '../components/ProviderBadge.jsx';
import { TagList } from '../components/TagList.jsx';
import { useImproveResume } from '../hooks/useImproveResume.js';
import { useResumeFlow } from '../hooks/useResumeFlow.jsx';

/**
 * Step 2: show score, missing keywords, suggestions — CTA to improve resume.
 */
export function ResultsPage() {
  const navigate = useNavigate();
  const {
    analysis,
    resumeFile,
    jobDescription,
    jobPdfFile,
    setImprovedResume,
  } = useResumeFlow();
  const { run, loading, error } = useImproveResume();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (!analysis) {
    return <Navigate to="/" replace />;
  }

  const onImprove = async () => {
    if (!resumeFile) return;
    try {
      const improved = await run({ resumeFile, jobDescription, jobPdfFile });
      setImprovedResume(improved);
      navigate('/preview');
    } catch {
      /* surfaced below */
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 pt-10 sm:px-6">
      <AppHeader />

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <GlassPanel className="flex flex-col items-center justify-start gap-4 p-6">
          <ProviderBadge provider={analysis.provider} />
          <ScoreRing score={analysis.score} />
          <p className="mt-4 text-center text-xs text-slate-500">
            Estimates how well your resume aligns with this posting (not a guarantee of interview).
          </p>
        </GlassPanel>

        <div className="space-y-6">
          <GlassPanel className="p-6">
            <h2 className="text-sm font-semibold text-amber-200">Missing keywords</h2>
            <p className="mt-1 text-xs text-slate-500">
              Terms that appear important in the JD but are missing or weak on your resume.
            </p>
            <div className="mt-4">
              <TagList items={analysis.missing_keywords} />
            </div>
          </GlassPanel>

          <SuggestionCards suggestions={analysis.suggestions} improvements={analysis.improvements} />

          {error && (
            <p className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <GradientButton onClick={onImprove} disabled={loading || !resumeFile}>
              {loading ? 'Improving…' : 'Improve resume'}
            </GradientButton>
            <GradientButton variant="secondary" onClick={() => navigate('/')}>
              New analysis
            </GradientButton>
          </div>
          {loading && <Spinner label="Rewriting resume with AI…" />}
        </div>
      </div>
    </div>
  );
}
