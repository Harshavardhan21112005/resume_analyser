/**
 * Thin fetch wrappers → Express routes (proxied as /api/* in dev).
 * All network logic stays here so UI components stay declarative.
 */

const API_BASE = '/api';

async function parseError(res) {
  try {
    const j = await res.json();
    return j.error || `Request failed (${res.status})`;
  } catch {
    return `Request failed (${res.status})`;
  }
}

export async function analyzeResume(formData) {
  const res = await fetch(`${API_BASE}/analyze`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function improveResume(formData) {
  const res = await fetch(`${API_BASE}/improve`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

/**
 * Sends improved JSON from /improve; server returns raw PDF bytes.
 */
export async function generateResumePdf(resumePayload) {
  const { provider: _p, ...body } = resumePayload || {};
  const res = await fetch(`${API_BASE}/generate-pdf`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.blob();
}
