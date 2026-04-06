import { analyzeResume } from '../services/aiService.js';
import { getResumeAndJobText } from '../utils/documentInputs.js';

/**
 * POST /analyze
 * Multipart: resume (file), jobDescription (optional string), jobPdf (optional file)
 */
export async function analyze(req, res) {
  const { resumeText, jobText } = await getResumeAndJobText(req.files, req.body);
  const result = await analyzeResume(resumeText, jobText);
  res.json(result);
}
