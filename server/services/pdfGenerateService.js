import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

/**
 * Builds a simple one-column resume PDF from the improved JSON structure.
 * pdf-lib keeps the server lightweight (no headless Chrome unless you switch to puppeteer).
 */

const MARGIN = 50;
const LINE_HEIGHT = 14;
const SECTION_GAP = 18;

function wrapText(text, font, size, maxWidth) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    const width = font.widthOfTextAtSize(test, size);
    if (width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export async function buildResumePdf(resumeData) {
  const doc = await PDFDocument.create();
  let page = doc.addPage([612, 792]); // US Letter
  const { width, height } = page.getSize();
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  let y = height - MARGIN;
  const contentWidth = width - MARGIN * 2;

  const drawLine = (text, size, bold = false) => {
    const font = bold ? fontBold : fontRegular;
    const lines = wrapText(text, font, size, contentWidth);
    for (const ln of lines) {
      if (y < MARGIN + LINE_HEIGHT) {
        page = doc.addPage([612, 792]);
        y = height - MARGIN;
      }
      page.drawText(ln, {
        x: MARGIN,
        y,
        size,
        font,
        color: rgb(0.12, 0.14, 0.18),
      });
      y -= size + 4;
    }
  };

  const sectionTitle = (title) => {
    y -= 6;
    drawLine(title, 12, true);
    y -= 4;
  };

  const c = resumeData.contact || {};
  if (c.name) drawLine(c.name, 18, true);
  const contactBits = [c.email, c.phone, c.location].filter(Boolean).join(' · ');
  if (contactBits) drawLine(contactBits, 10);
  y -= SECTION_GAP;

  if (resumeData.summary) {
    sectionTitle('Professional Summary');
    drawLine(resumeData.summary, 10);
    y -= SECTION_GAP;
  }

  if (resumeData.skills?.length) {
    sectionTitle('Skills');
    drawLine(resumeData.skills.join(' · '), 10);
    y -= SECTION_GAP;
  }

  if (resumeData.experience?.length) {
    sectionTitle('Experience');
    for (const exp of resumeData.experience) {
      const header = [exp.title, exp.company].filter(Boolean).join(' — ');
      if (header) drawLine(header, 11, true);
      if (exp.dates) drawLine(exp.dates, 9);
      for (const b of exp.bullets || []) {
        drawLine(`• ${b}`, 10);
      }
      y -= 8;
    }
    y -= SECTION_GAP;
  }

  if (resumeData.education?.length) {
    sectionTitle('Education');
    for (const ed of resumeData.education) {
      const line = [ed.degree, ed.institution].filter(Boolean).join(', ');
      if (line) drawLine(line, 10, true);
      if (ed.dates) drawLine(ed.dates, 9);
      y -= 6;
    }
  }

  const pdfBytes = await doc.save();
  return Buffer.from(pdfBytes);
}
