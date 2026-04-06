import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { uploadAnalyze } from '../middlewares/uploadMiddleware.js';
import { runUpload } from '../middlewares/handleUploadErrors.js';
import * as analyzeController from '../controllers/analyzeController.js';

const router = Router();

// Multipart upload is parsed here; controller only deals with extracted text + AI.
router.post('/', runUpload(uploadAnalyze), asyncHandler(analyzeController.analyze));

export default router;
