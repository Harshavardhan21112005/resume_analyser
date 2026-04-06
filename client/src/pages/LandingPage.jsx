import { useNavigate } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader.jsx';
import { GlassPanel } from '../components/GlassPanel.jsx';
import { GradientButton } from '../components/GradientButton.jsx';
import { JobDescriptionPanel } from '../components/JobDescriptionPanel.jsx';
import { Spinner } from '../components/Spinner.jsx';
import { UploadZone } from '../components/UploadZone.jsx';
import { useResumeFlow } from '../hooks/useResumeFlow.jsx';
import { useAnalyze } from '../hooks/useAnalyze.js';

/**
 * Step 1: collect resume PDF + job description, call /analyze, then go to Results.
 */
export function LandingPage() {
  const navigate = useNavigate();
  const {
    resumeFile,
    setResumeFile,
    jobDescription,
    setJobDescription,
    jobPdfFile,
    setJobPdfFile,
    setAnalysis,
    setImprovedResume,
  } = useResumeFlow();
  const { run, loading, error } = useAnalyze();

  const canSubmit = resumeFile && (jobDescription.trim() || jobPdfFile);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setImprovedResume(null);
    try {
      const result = await run({ resumeFile, jobDescription, jobPdfFile });
      setAnalysis(result);
      navigate('/results');
    } catch {
      /* error surfaced in UI */
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-10 sm:px-6">
      <AppHeader />

      <div className="text-center">
        <h1 className="bg-gradient-to-r from-sky-200 via-white to-indigo-200 bg-clip-text text-4xl font-bold tracking-tight text-transparent sm:text-5xl">
          AI Resume Analyzer &amp; Optimizer
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-slate-400">
          Upload your resume, add a job description, and get a match score with targeted fixes — then
          rewrite and export a PDF. With no API keys, the app uses a built-in offline engine; optional
          local Ollama or OpenAI upgrades quality.
        </p>
      </div>

      <GlassPanel className="mt-10 p-6 sm:p-8">
        <form onSubmit={onSubmit} className="space-y-8">
          <UploadZone file={resumeFile} onFile={setResumeFile} />
          <JobDescriptionPanel
            value={jobDescription}
            onChange={setJobDescription}
            jobPdfFile={jobPdfFile}
            onJobPdf={setJobPdfFile}
          />

          {error && (
            <p className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
              {error}
            </p>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <GradientButton type="submit" disabled={!canSubmit || loading}>
              {loading ? 'Analyzing…' : 'Analyze match'}
            </GradientButton>
          </div>
        </form>
        {loading && <Spinner label="Extracting PDF & consulting AI…" />}
      </GlassPanel>
    </div>
  );
}
