/** Controller for generating the JWT and handling user registration and login etc. */
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js'; 

// Helper function to send JWT token in an HTTP-only cookie (This remains the same)
const sendTokenResponse = (user, statusCode, res) => {
    const token = user.getSignedJwtToken();
    const cookieOptions = {
        // Expires in 30 days (must match JWT expiry)
        expires: new Date(Date.now() + (process.env.JWT_COOKIE_EXPIRE || 30) * 24 * 60 * 60 * 1000),
        httpOnly: true, // Crucial for security (prevents XSS)
        secure: process.env.NODE_ENV === 'production', // Only send over HTTPS in production
        // Use 'Lax' for development, 'None' for production if client/server are on different domains
        sameSite: process.env.NODE_ENV === 'development' ? 'lax' : 'none',
        path: '/'
    };

    res.status(statusCode)
        .header('Set-Cookie', `token=${token}; ${Object.entries(cookieOptions).map(([key, value]) => `${key}=${value}`).join('; ')}`)
        .json({
            success: true,
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });
};


// @desc    Register a new user
// @route   POST /api/v1/auth/register
// @access  Public
export const register = asyncHandler(async (req, res, next) => {
    const { email, password, username } = req.body;

    // Create user
    const user = await User.create({ email, password, username });

    sendTokenResponse(user, 201, res);
});


// @desc    Log user in
// @route   POST /api/v1/auth/login
// @access  Public
export const login = asyncHandler(async (req, res, next) => {
    const { email, password } = req.body;

    // Basic validation
    if (!email || !password) {
        res.status(400); 
        throw new Error('Please provide an email and password');
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user) {
        res.status(401);
        throw new Error('Invalid credentials');
    }

    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
        res.status(401);
        throw new Error('Invalid credentials');
    }

    sendTokenResponse(user, 200, res);
});

// @desc    Log user out / clear cookie
// @route   GET /api/v1/auth/logout
// @access  Private (but accessible by anyone who has a token)
export const logout = asyncHandler(async (req, res, next) => {
    // Setting the token to 'none' and an immediate expiry clears the HTTP-only cookie
    res.cookie('token', 'none', {
        expires: new Date(Date.now() + 10 * 1000), // Expires in 10 seconds
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production', 
        sameSite: process.env.NODE_ENV === 'development' ? 'lax' : 'none',
    });

    res.status(200).json({
        success: true,
        message: 'User logged out successfully.'
    });
});

// @desc    Get current logged in user details
// @route   GET /api/v1/auth/me
// @access  Private
export const getMe = asyncHandler(async (req, res, next) => {
    if (!req.user) {
        // Return 404 or 401 if user data is missing
        return res.status(404).json({ success: false, error: 'User data not found in request.' });
    }

    // req.user is populated by the 'protect' middleware
    const user = req.user;

    // Only return safe, non-sensitive data
    res.status(200).json({
        success: true,
        data: {
            username: user.username,
            email: user.email,
            role: user.role
        }
    });
});