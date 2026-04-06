import { useCallback, useState } from 'react';
import { analyzeResume } from '../services/api.js';
import { buildResumeJobFormData } from '../utils/buildFormData.js';

/**
 * Encapsulates POST /analyze + loading/error state for the Landing page.
 */
export function useAnalyze() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const run = useCallback(async ({ resumeFile, jobDescription, jobPdfFile }) => {
    setLoading(true);
    setError(null);
    try {
      const fd = buildResumeJobFormData({ resumeFile, jobDescription, jobPdfFile });
      return await analyzeResume(fd);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Analysis failed';
      setError(msg);
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  return { run, loading, error, clearError: () => setError(null) };
}
