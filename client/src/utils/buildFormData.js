/**
 * Builds multipart FormData for /analyze and /improve.
 * Keeps pages/components free of stringly field names.
 */
export function buildResumeJobFormData({ resumeFile, jobDescription, jobPdfFile }) {
  const fd = new FormData();
  if (resumeFile) fd.append('resume', resumeFile);
  fd.append('jobDescription', jobDescription || '');
  if (jobPdfFile) fd.append('jobPdf', jobPdfFile);
  return fd;
}
