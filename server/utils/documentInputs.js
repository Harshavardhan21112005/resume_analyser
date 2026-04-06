import { extractTextFromPdfBuffer } from '../services/pdfExtractService.js';

/**
 * Reads resume + job description from multipart fields.
 * Job can be textarea (jobDescription) and/or a second PDF (jobPdf).
 */
export async function getResumeAndJobText(files, body) {
  const resumeFile = files?.resume?.[0];
  if (!resumeFile?.buffer) {
    const err = new Error('Resume PDF is required');
    err.status = 400;
    throw err;
  }

  const resumeText = await extractTextFromPdfBuffer(resumeFile.buffer);

  const jobFromBody = String(body?.jobDescription ?? '').trim();
  let jobText = jobFromBody;

  const jobPdf = files?.jobPdf?.[0];
  if (jobPdf?.buffer) {
    const jdPdfText = await extractTextFromPdfBuffer(jobPdf.buffer);
    jobText = [jobText, jdPdfText].filter(Boolean).join('\n\n');
  }

  if (!jobText) {
    const err = new Error('Job description is required (paste text or upload a PDF)');
    err.status = 400;
    throw err;
  }

  return { resumeText, jobText };
}
