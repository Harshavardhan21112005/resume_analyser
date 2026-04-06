import { useCallback, useState } from 'react';
import { generateResumePdf } from '../services/api.js';

/**
 * POST /generate-pdf with improved JSON → triggers browser download.
 */
export function usePdfDownload() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const download = useCallback(async (resumePayload, filename = 'optimized-resume.pdf') => {
    setLoading(true);
    setError(null);
    try {
      const blob = await generateResumePdf(resumePayload);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'PDF download failed';
      setError(msg);
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  return { download, loading, error, clearError: () => setError(null) };
}
