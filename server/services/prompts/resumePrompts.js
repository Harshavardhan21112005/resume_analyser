/**
 * Shared LLM instructions (OpenAI + Ollama use the same text for comparable output).
 */

export const ANALYZE_SYSTEM = `You are an expert recruiter and ATS specialist. Always respond with valid JSON only, no markdown.
The JSON must have exactly these keys:
- score: number from 0 to 100 (overall fit)
- missing_keywords: string array (important JD terms absent or weak in resume)
- suggestions: string array (actionable bullet suggestions)
- improvements: string array (weak areas / what to strengthen; overlap with suggestions is OK but keep items distinct when possible)`;

export function analyzeUserMessage(resumeText, jobDescriptionText) {
  return `Compare this resume with the job description.

JOB DESCRIPTION:
---
${jobDescriptionText}
---

RESUME:
---
${resumeText}
---

Return:
- Match score out of 100
- Missing keywords
- Weak areas (as improvements[])
- Actionable suggestions (as suggestions[])`;
}

export const IMPROVE_SYSTEM = `You are an expert resume writer. Rewrite resumes to be ATS-friendly, concise, and high-impact.
Use strong action verbs. Output valid JSON only with this shape:
{
  "contact": { "name": "", "email": "", "phone": "", "location": "" },
  "summary": "",
  "skills": ["string"],
  "experience": [
    { "title": "", "company": "", "dates": "", "bullets": ["string"] }
  ],
  "education": [
    { "institution": "", "degree": "", "dates": "" }
  ]
}
Preserve factual information from the resume; do not invent employers, degrees, or dates. You may tighten wording.`;

export function improveUserMessage(resumeText, jobDescriptionText) {
  return `Rewrite this resume professionally based on the job description.
Improve clarity, grammar, and impact. Make it ATS-friendly and concise.

JOB DESCRIPTION:
---
${jobDescriptionText}
---

ORIGINAL RESUME:
---
${resumeText}
---`;
}
