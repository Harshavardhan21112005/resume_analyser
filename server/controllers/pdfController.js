import { buildResumePdf } from '../services/pdfGenerateService.js';

/**
 * POST /generate-pdf
 * JSON body: improved resume object (same shape as POST /improve response).
 * Client sends this after "Improve Resume" so we do not call OpenAI again.
 */
export async function generatePdf(req, res) {
  const payload = req.body?.resume ?? req.body;
  if (!payload || typeof payload !== 'object') {
    const err = new Error('Request body must include improved resume JSON');
    err.status = 400;
    throw err;
  }

  const buffer = await buildResumePdf(payload);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="optimized-resume.pdf"');
  res.send(buffer);
}
