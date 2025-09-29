/** All admin routes must be protected by both JWT and Admin role check */
import express from 'express';
import { protect } from '../middleware/authMiddleware.js'; // Assuming this exists
import { admin } from '../middleware/adminMiddleware.js'; // The new admin middleware
import { getAllUsers, updateUserRole } from '../controllers/adminController.js';

const router = express.Router();

router.get('/users', protect, admin, getAllUsers);
router.put('/users/:id/role', protect, admin, updateUserRole);

export default router;