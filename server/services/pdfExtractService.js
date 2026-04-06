import pdfParse from 'pdf-parse';

/**
 * Pulls plain text from a PDF buffer. Used for resume + optional job PDF.
 * pdf-parse runs synchronously in-process (no DB, stateless per request).
 */
export async function extractTextFromPdfBuffer(buffer) {
  if (!buffer || !Buffer.isBuffer(buffer)) {
    throw new Error('Invalid PDF buffer');
  }
  const result = await pdfParse(buffer);
  const text = (result.text || '').trim();
  if (!text) {
    throw new Error('Could not read text from PDF (empty or scanned image?)');
  }
  return text;
}
