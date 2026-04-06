import { createContext, useCallback, useContext, useMemo, useState } from 'react';

/**
 * Holds files + AI results across "pages" (routes) without a database.
 * When user navigates Results → Preview, we still need the original files if they go back.
 */
const ResumeFlowContext = createContext(null);

export function ResumeFlowProvider({ children }) {
  const [resumeFile, setResumeFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [jobPdfFile, setJobPdfFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [improvedResume, setImprovedResume] = useState(null);

  const reset = useCallback(() => {
    setResumeFile(null);
    setJobDescription('');
    setJobPdfFile(null);
    setAnalysis(null);
    setImprovedResume(null);
  }, []);

  const value = useMemo(
    () => ({
      resumeFile,
      setResumeFile,
      jobDescription,
      setJobDescription,
      jobPdfFile,
      setJobPdfFile,
      analysis,
      setAnalysis,
      improvedResume,
      setImprovedResume,
      reset,
    }),
    [
      resumeFile,
      jobDescription,
      jobPdfFile,
      analysis,
      improvedResume,
      reset,
    ]
  );

  return (
    <ResumeFlowContext.Provider value={value}>{children}</ResumeFlowContext.Provider>
  );
}

export function useResumeFlow() {
  const ctx = useContext(ResumeFlowContext);
  if (!ctx) {
    throw new Error('useResumeFlow must be used inside ResumeFlowProvider');
  }
  return ctx;
}
