import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { uploadAnalyze } from '../middlewares/uploadMiddleware.js';
import { runUpload } from '../middlewares/handleUploadErrors.js';
import * as improveController from '../controllers/improveController.js';

const router = Router();

router.post('/', runUpload(uploadAnalyze), asyncHandler(improveController.improve));

export default router;
