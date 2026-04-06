import { useCallback, useState } from 'react';
import { improveResume } from '../services/api.js';
import { buildResumeJobFormData } from '../utils/buildFormData.js';

/**
 * POST /improve — same multipart payload as analyze; returns structured JSON for preview/PDF.
 */
export function useImproveResume() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const run = useCallback(async ({ resumeFile, jobDescription, jobPdfFile }) => {
    setLoading(true);
    setError(null);
    try {
      const fd = buildResumeJobFormData({ resumeFile, jobDescription, jobPdfFile });
      return await improveResume(fd);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Improve failed';
      setError(msg);
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  return { run, loading, error, clearError: () => setError(null) };
}
