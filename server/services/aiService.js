/**
 * Facade: picks heuristic (offline), local Ollama, or OpenAI based on AI_PROVIDER / availability.
 * Default `auto`: Ollama if running → else OpenAI if key set → else heuristic (always works).
 */
import {
  ANALYZE_SYSTEM,
  IMPROVE_SYSTEM,
  analyzeUserMessage,
  improveUserMessage,
} from './prompts/resumePrompts.js';
import { chatJsonOpenAI } from './openaiLlmService.js';
import { chatJsonOllama, isOllamaReachable } from './ollamaLlmService.js';
import { analyzeResumeHeuristic, improveResumeHeuristic } from './heuristicResumeService.js';

function mode() {
  const m = (process.env.AI_PROVIDER || 'auto').toLowerCase().trim();
  if (['auto', 'openai', 'ollama', 'heuristic', 'local'].includes(m)) {
    return m === 'local' ? 'ollama' : m;
  }
  return 'auto';
}

function normalizeAnalyze(data, provider) {
  return {
    score: Math.min(100, Math.max(0, Number(data.score) || 0)),
    missing_keywords: Array.isArray(data.missing_keywords)
      ? data.missing_keywords.map(String)
      : [],
    suggestions: Array.isArray(data.suggestions) ? data.suggestions.map(String) : [],
    improvements: Array.isArray(data.improvements)
      ? data.improvements.map(String)
      : [],
    provider,
  };
}

function normalizeResumePayload(data) {
  const contact = data.contact && typeof data.contact === 'object' ? data.contact : {};
  return {
    contact: {
      name: String(contact.name || ''),
      email: String(contact.email || ''),
      phone: String(contact.phone || ''),
      location: String(contact.location || ''),
    },
    summary: String(data.summary || ''),
    skills: Array.isArray(data.skills) ? data.skills.map(String) : [],
    experience: Array.isArray(data.experience)
      ? data.experience.map((e) => ({
          title: String(e?.title || ''),
          company: String(e?.company || ''),
          dates: String(e?.dates || ''),
          bullets: Array.isArray(e?.bullets) ? e.bullets.map(String) : [],
        }))
      : [],
    education: Array.isArray(data.education)
      ? data.education.map((ed) => ({
          institution: String(ed?.institution || ''),
          degree: String(ed?.degree || ''),
          dates: String(ed?.dates || ''),
        }))
      : [],
  };
}

export async function analyzeResume(resumeText, jobDescriptionText) {
  const m = mode();
  const userMsg = analyzeUserMessage(resumeText, jobDescriptionText);

  if (m === 'heuristic') {
    return analyzeResumeHeuristic(resumeText, jobDescriptionText);
  }

  if (m === 'openai') {
    const raw = await chatJsonOpenAI(ANALYZE_SYSTEM, userMsg);
    return normalizeAnalyze(raw, 'openai');
  }

  if (m === 'ollama') {
    const raw = await chatJsonOllama(ANALYZE_SYSTEM, userMsg);
    return normalizeAnalyze(raw, 'ollama');
  }

  // --- auto ---
  if (await isOllamaReachable()) {
    try {
      const raw = await chatJsonOllama(ANALYZE_SYSTEM, userMsg);
      return normalizeAnalyze(raw, 'ollama');
    } catch (e) {
      console.warn('[aiService] Ollama analyze failed, trying fallbacks:', e.message);
    }
  }

  if (process.env.OPENAI_API_KEY) {
    try {
      const raw = await chatJsonOpenAI(ANALYZE_SYSTEM, userMsg);
      return normalizeAnalyze(raw, 'openai');
    } catch (e) {
      console.warn('[aiService] OpenAI analyze failed, using heuristic:', e.message);
    }
  }

  return analyzeResumeHeuristic(resumeText, jobDescriptionText);
}

export async function improveResume(resumeText, jobDescriptionText) {
  const m = mode();
  const userMsg = improveUserMessage(resumeText, jobDescriptionText);

  if (m === 'heuristic') {
    return improveResumeHeuristic(resumeText, jobDescriptionText);
  }

  if (m === 'openai') {
    const data = await chatJsonOpenAI(IMPROVE_SYSTEM, userMsg);
    return { ...normalizeResumePayload(data), provider: 'openai' };
  }

  if (m === 'ollama') {
    const data = await chatJsonOllama(IMPROVE_SYSTEM, userMsg);
    return { ...normalizeResumePayload(data), provider: 'ollama' };
  }

  if (await isOllamaReachable()) {
    try {
      const data = await chatJsonOllama(IMPROVE_SYSTEM, userMsg);
      return { ...normalizeResumePayload(data), provider: 'ollama' };
    } catch (e) {
      console.warn('[aiService] Ollama improve failed, trying fallbacks:', e.message);
    }
  }

  if (process.env.OPENAI_API_KEY) {
    try {
      const data = await chatJsonOpenAI(IMPROVE_SYSTEM, userMsg);
      return { ...normalizeResumePayload(data), provider: 'openai' };
    } catch (e) {
      console.warn('[aiService] OpenAI improve failed, using heuristic:', e.message);
    }
  }

  return improveResumeHeuristic(resumeText, jobDescriptionText);
}
