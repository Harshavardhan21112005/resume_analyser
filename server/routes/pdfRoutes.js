import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as pdfController from '../controllers/pdfController.js';

const router = Router();

// JSON body: full improved resume object (same shape returned from POST /improve).
router.post('/', asyncHandler(pdfController.generatePdf));

export default router;
