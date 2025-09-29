/** Middleware to catch errors passed by asyncHandler */
export const errorHandler = (err, req, res, next) => {
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode; 
    res.status(statusCode);

    res.json({
        success: false,
        message: err.message,
        // Only show the stack trace in development for security
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
};