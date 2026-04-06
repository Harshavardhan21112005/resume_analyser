import { improveResume } from '../services/aiService.js';
import { getResumeAndJobText } from '../utils/documentInputs.js';

/**
 * POST /improve
 * Same inputs as /analyze; returns structured resume JSON for preview + PDF step.
 */
export async function improve(req, res) {
  const { resumeText, jobText } = await getResumeAndJobText(req.files, req.body);
  const improved = await improveResume(resumeText, jobText);
  res.json(improved);
}
