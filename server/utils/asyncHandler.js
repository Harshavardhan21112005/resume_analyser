/**
 * Wraps an async Express route handler so rejected promises are passed to next(err).
 * Keeps route files clean without try/catch on every handler.
 */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
