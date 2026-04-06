import multer from 'multer';

// Store uploads in memory so we can pass buffers to pdf-parse without touching disk.
const storage = multer.memoryStorage();

const pdfOnly = (req, file, cb) => {
  const ok =
    file.mimetype === 'application/pdf' ||
    file.originalname?.toLowerCase().endsWith('.pdf');
  if (ok) return cb(null, true);
  cb(new Error('Only PDF files are allowed'));
};

/**
 * Fields:
 * - resume: user's resume PDF (required for analyze/improve)
 * - jobPdf: optional job description as PDF
 */
export const uploadAnalyze = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: pdfOnly,
}).fields([
  { name: 'resume', maxCount: 1 },
  { name: 'jobPdf', maxCount: 1 },
]);
