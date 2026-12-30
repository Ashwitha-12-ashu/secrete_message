import { env } from '../config/env.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  // Handle CORS origin rejection cleanly
  if (err.message === 'CORS_NOT_ALLOWED') {
    return res.status(403).json({
      success: false,
      message: 'Origin not allowed by CORS policy.',
    });
  }

  // Handle malformed JSON body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload.',
    });
  }

  // Mongoose invalid ObjectId
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    return res.status(400).json({
      success: false,
      message: 'Invalid message identifier.',
    });
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const firstMsg = Object.values(err.errors)[0]?.message || 'Validation failed.';
    return res.status(400).json({
      success: false,
      message: firstMsg,
    });
  }

  // Duplicate key error (e.g., duplicate submissionToken)
  if (err.code === 11000) {
    if (err.keyPattern && err.keyPattern.submissionToken) {
      return res.status(409).json({
        success: false,
        code: 'DUPLICATE_SUBMISSION',
        message: 'This message has already been submitted.',
      });
    }
    return res.status(409).json({
      success: false,
      message: 'A record with that value already exists.',
    });
  }

  const statusCode = err.statusCode || 500;
  if (statusCode >= 500) {
    console.error('[SERVER ERROR]', err.message);
  }

  return res.status(statusCode).json({
    success: false,
    message:
      statusCode >= 500 && env.isProd
        ? 'An unexpected server error occurred. Please try again.'
        : err.message || 'An unexpected server error occurred.',
  });
}
