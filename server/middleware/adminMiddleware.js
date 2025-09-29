import asyncHandler from '../utils/asyncHandler.js';

/**
 * @desc    Middleware to check if the user role is 'admin'
 */
const admin = asyncHandler(async (req, res, next) => {
    // Assume the 'protect' middleware has run and attached req.user
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403); // 403 Forbidden
        throw new Error('Not authorized as an admin.');
    }
});

export { admin };