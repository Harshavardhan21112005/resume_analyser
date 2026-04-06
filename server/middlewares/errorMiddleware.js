/**
 * Central error handler: returns JSON with a clear message for the client.
 */
export function errorMiddleware(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const status = err.status || err.statusCode || 500;
  const message =
    err.message || (status === 500 ? 'Internal server error' : 'Request failed');

  console.error('[API Error]', message, err.stack || '');

  res.status(status).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && { details: err.stack }),
  });
}
