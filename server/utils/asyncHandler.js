// A simple, secure wrapper for Express async route handlers.
// It catches any errors and passes them to the Express error middleware.
const asyncHandler = (fn) => (req, res, next) => {
    // We use Promise.resolve() to ensure that the function 'fn'
    // returns a promise (even if it's implicitly async), and then
    // attach the .catch(next) handler.
    Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;