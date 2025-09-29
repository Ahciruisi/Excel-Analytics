import asyncHandler from '../utils/asyncHandler.js'; // Assuming this exists
import User from '../models/User.js'; // Assuming your User model exists

/**
 * @desc    Get all users (excluding password)
 * @route   GET /api/v1/admin/users
 * @access  Private/Admin
 */
export const getAllUsers = asyncHandler(async (req, res) => {
    // Exclude the password field for security
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });

    // No pagination for MVP
    res.status(200).json(users);
});

/**
 * @desc    Update a user's role
 * @route   PUT /api/v1/admin/users/:id/role
 * @access  Private/Admin
 */
export const updateUserRole = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { role } = req.body; // Expects 'user' or 'inactive'

    // Validation to prevent setting an invalid role
    if (!['user', 'inactive', 'admin'].includes(role)) {
        res.status(400);
        throw new Error('Invalid role specified.');
    }

    if (id.toString() === req.user.id.toString()) {
        res.status(403);
        throw new Error('Admins cannot modify their own active status via this panel.');
    }

    const user = await User.findById(id);

    if (user) {
        if (user.role === 'admin' && role !== 'admin') {
            res.status(403);
            throw new Error('Cannot downgrade another admin through this route.');
        }

        user.role = role;
        const updatedUser = await user.save();
        
        // Return only the essential, updated data
        res.status(200).json({
            _id: updatedUser._id,
            email: updatedUser.email,
            role: updatedUser.role,
        });

    } else {
        res.status(404);
        throw new Error('User not found.');
    }
});