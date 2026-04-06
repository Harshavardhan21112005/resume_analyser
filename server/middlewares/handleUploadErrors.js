import multer from 'multer';

/**
 * Runs a multer middleware and forwards Multer/user errors to Express error handler.
 */
export function runUpload(multerMiddleware) {
  return (req, res, next) => {
    multerMiddleware(req, res, (err) => {
      if (!err) return next();
      if (err instanceof multer.MulterError) {
        err.status = 400;
        return next(err);
      }
      err.status = err.status || 400;
      return next(err);
    });
  };
}
