import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { upload, uploadData, getDataById, getUserDataHistory } from '../controllers/dataController.js';

const router = express.Router();

// All are private routes
// The upload route requires authentication ('protect') and file handling ('upload')
router.post('/upload', protect, upload, uploadData);

// Specific routes
router.get('/history', protect, getUserDataHistory);
// Generic routes if no specific route matches
router.get('/:id', protect, getDataById);

export default router;