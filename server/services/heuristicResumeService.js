/**
 * Fully local analysis + resume structuring — no network, no API keys.
 * Good for ATS-style keyword overlap; not as nuanced as an LLM, but always available.
 */

const STOP = new Set(
  `the and for that with from this have was were been are but not what all can her she has had his how any may say our out day get use man new now way one two who oil its sit set run own per via org com ltd inc llc job you your work team role must able strong excellent good great skills experience years year need will looking seeking hire hiring including other such into them they then than also just only`.split(
    /\s+/
  )
);

const ACTION_VERBS = [
  'Led',
  'Drove',
  'Built',
  'Delivered',
  'Owned',
  'Improved',
  'Designed',
  'Implemented',
  'Collaborated',
  'Spearheaded',
];

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s]/gi, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP.has(w));
}

function termFrequency(text) {
  const tokens = tokenize(text);
  const m = new Map();
  for (const t of tokens) {
    m.set(t, (m.get(t) || 0) + 1);
  }
  return m;
}

function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/** @param {Map<string, number>} jdFreq */
function topJdTerms(jdFreq, limit = 45) {
  return [...jdFreq.entries()]
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, limit)
    .map(([w]) => w);
}

function weightSum(terms, jdFreq) {
  let s = 0;
  for (const t of terms) {
    s += Math.min(jdFreq.get(t) || 0, 5);
  }
  return s;
}

/**
 * Match score from weighted overlap of important JD terms vs resume.
 */
export function analyzeResumeHeuristic(resumeText, jobDescriptionText) {
  const jdFreq = termFrequency(jobDescriptionText);
  const resumeLower = resumeText.toLowerCase();
  const resumeTokens = new Set(tokenize(resumeText));

  const ranked = topJdTerms(jdFreq, 50);
  const topForScore = ranked.slice(0, 35);
  const totalW = weightSum(topForScore, jdFreq) || 1;

  let matchedW = 0;
  for (const t of topForScore) {
    if (resumeTokens.has(t) || resumeLower.includes(t)) {
      matchedW += Math.min(jdFreq.get(t) || 0, 5);
    }
  }

  let score = Math.round((matchedW / totalW) * 100);
  score = Math.min(100, Math.max(12, score));

  const missing = ranked
    .filter(
      (t) =>
        !resumeTokens.has(t) &&
        !resumeLower.includes(t) &&
        !STOP.has(t) &&
        t.length >= 3
    )
    .slice(0, 14)
    .map((t) => (t.length <= 5 ? t.toUpperCase() : t.replace(/^\w/, (c) => c.toUpperCase())));

  const suggestions = [];
  for (const kw of missing.slice(0, 6)) {
    suggestions.push(
      `Add or surface “${kw}” in your summary, skills, or a relevant bullet — the job description stresses it.`
    );
  }
  if (suggestions.length === 0) {
    suggestions.push('Mirror exact phrases from the job post in your summary and skills where truthful.');
  }
  suggestions.push(
    'Reorder bullets so the top 2 per role match the JD’s must-have tools and outcomes.'
  );

  const improvements = [];
  if (!/\d/.test(resumeText)) {
    improvements.push('Add quantified impact (%, revenue, users, latency) where you can do so honestly.');
  }
  const wc = resumeText.split(/\s+/).length;
  if (wc < 180) {
    improvements.push('Expand each role with 2–4 bullets covering scope, actions, and measurable results.');
  }
  if (missing.length >= 5) {
    improvements.push(
      `Keyword gap: the posting emphasizes ${missing.slice(0, 3).join(', ')} more than your resume currently shows.`
    );
  }
  if (improvements.length === 0) {
    improvements.push('Tighten wording: one strong action verb per bullet; remove filler adjectives.');
  }

  return {
    score,
    missing_keywords: missing,
    suggestions,
    improvements,
    provider: 'heuristic',
  };
}

function extractEmail(text) {
  return text.match(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/)?.[0] || '';
}

function extractPhone(text) {
  return (
    text.match(
      /(?:\+?\d{1,3}[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}|\d{3}[-.\s]?\d{3}[-.\s]?\d{4})/
    )?.[0] || ''
  );
}

function extractName(lines) {
  for (const line of lines) {
    const t = line.trim();
    if (!t || t.includes('@')) continue;
    if (t.length > 2 && t.length < 72 && /^[A-Za-z\s.'-]+$/.test(t)) return t;
  }
  return '';
}

function extractSkillsFromCommas(text) {
  const lines = text.split(/\r?\n/);
  for (const line of lines) {
    const c = (line.match(/,/g) || []).length;
    if (c >= 3 && line.length < 220) {
      return line
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 30);
    }
  }
  return [];
}

function extractBullets(text) {
  const fromLines = [...text.matchAll(/^(?:[-•*]|\d+[\).])\s*(.+)$/gim)].map((m) => m[1].trim());
  if (fromLines.length) return fromLines.slice(0, 16);
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20 && s.length < 320);
  return sentences.slice(0, 10);
}

function polishBullet(b) {
  const t = b.replace(/^[-•*]\s*/, '').trim();
  if (!t) return t;
  if (/^(led|drove|built|managed|developed|created|designed|improved|delivered|owned|implemented)/i.test(t)) {
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  const v = ACTION_VERBS[hashStr(t) % ACTION_VERBS.length];
  const rest = t.charAt(0).toLowerCase() + t.slice(1);
  return `${v} ${rest}`;
}

function firstParagraphs(text, maxLen = 650) {
  const parts = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  let out = parts[0] || text.slice(0, maxLen);
  if (out.length > maxLen) out = `${out.slice(0, maxLen).trim()}…`;
  return out.replace(/\s+/g, ' ').trim();
}

function educationBlocks(text) {
  const lower = text.toLowerCase();
  const idx = lower.indexOf('education');
  if (idx < 0) return [];
  const chunk = text.slice(idx, idx + 900);
  const lines = chunk.split(/\r?\n/).slice(1, 6);
  const out = [];
  for (const line of lines) {
    const t = line.trim();
    if (!t || /^education$/i.test(t)) continue;
    out.push({ institution: '', degree: t, dates: '' });
  }
  return out.slice(0, 4);
}

/**
 * Builds the same JSON shape as the LLM improve endpoint using parsing + light rewrites.
 */

export function improveResumeHeuristic(resumeText, jobDescriptionText) {

  // Split resume into lines and trim spaces
  const lines = resumeText.split(/\r?\n/).map((l) => l.trim());

  // Get frequency of words in job description
  const jdFreq = termFrequency(jobDescriptionText);

  // Pick top important keywords from job description
  const jdTop = topJdTerms(jdFreq, 25);

  // Convert resume to lowercase for easy matching
  const resumeLower = resumeText.toLowerCase();

  // Find keywords that already exist in resume
  const inResume = jdTop.filter((t) => resumeLower.includes(t));

  // Find missing important keywords (limit to 8)
  const missingTop = jdTop.filter((t) => !resumeLower.includes(t)).slice(0, 8);

  // Extract skills from resume (comma separated)
  let skills = extractSkillsFromCommas(resumeText);

  // Merge existing skills + matched keywords
  const merged = new Set([
    ...skills.map((s) => s.trim()),
    ...inResume.map((t) => t.replace(/^\w/, (c) => c.toUpperCase())),
  ]);

  // Add some missing keywords as suggestions (max 4)
  for (const m of missingTop.slice(0, 4)) {
    merged.add(`${m.charAt(0).toUpperCase()}${m.slice(1)} (align with JD)`);
  }

  // Final skills list (limit to 28 items)
  skills = [...merged].filter(Boolean).slice(0, 28);

  // Extract summary (first part of resume)
  let summary = firstParagraphs(resumeText, 720);

  // Add suggestion in summary for missing keywords
  if (missingTop.length) {
    const hint = missingTop
      .slice(0, 4)
      .map((t) => t.charAt(0).toUpperCase() + t.slice(1))
      .join(', ');

    summary = `${summary} Role alignment (from posting): emphasize ${hint} where accurate to your background.`;
  }

  // Extract bullet points from resume and improve wording
  const bullets = extractBullets(resumeText).map(polishBullet);

  // Extract education details
  const education = educationBlocks(resumeText);

  // Return structured improved resume
  return {
    contact: {
      name: extractName(lines),        // Get name
      email: extractEmail(resumeText), // Get email
      phone: extractPhone(resumeText), // Get phone
      location: '',                    // Empty for now
    },

    summary,  // Improved summary

    skills,   // Improved skills list

    experience: [
      {
        title: 'Professional experience',
        company: '',
        dates: '',
        bullets: bullets.length
          ? bullets
          : [polishBullet('Contributed across responsibilities described in the résumé source text.')],
      },
    ],

    education, // Extracted education

    provider: 'heuristic', // Indicates rule-based method (not AI)
  };
}
