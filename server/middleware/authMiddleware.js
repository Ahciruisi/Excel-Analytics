/** To protect certain routes */
import jwt from 'jsonwebtoken';
import asyncHandler from '../utils/asyncHandler.js';
import User from '../models/User.js';

// Protect routes - must be logged in
export const protect = asyncHandler(async (req, res, next) => {
    let token;

    // JWT is expected in the request's cookies (name: 'token')
    const cookieHeader = req.headers.cookie;

    if (cookieHeader) {
        // Simple search for the 'token=...' string
        const tokenCookie = cookieHeader.split('; ').find(row => row.startsWith('token='));
        if (tokenCookie) {
            token = tokenCookie.split('=')[1];
        }
    }

    if (!token) {
        res.status(401); // Unauthorized
        throw new Error('Not authorized to access this route. No token found.');
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = await User.findById(decoded.id).select('-password');
        
        if (!req.user) {
            res.status(401);
            throw new Error('Not authorized, user not found.');
        }

        next();
    } catch (error) {
        console.error(error);
        res.status(401);
        throw new Error('Not authorized, token failed.');
    }
});