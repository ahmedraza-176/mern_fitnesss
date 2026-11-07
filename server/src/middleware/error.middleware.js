const { isProduction } = require('../config/env');

const notFoundHandler = (req, res) => res.status(404).json({ message: `Endpoint not found: ${req.method} ${req.originalUrl}` });

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'The request body is not valid JSON.' });
  if (err.type === 'entity.too.large') return res.status(413).json({ message: 'The request body is too large.' });
  if (err.name === 'MulterError') {
    const messages = {
      LIMIT_FILE_SIZE: 'That image is too large. The maximum size is 5MB.',
      LIMIT_UNEXPECTED_FILE: 'Unexpected file field in the upload.',
      LIMIT_FILE_COUNT: 'Only one image can be uploaded at a time.'
    };
    return res.status(400).json({ message: messages[err.code] || 'Could not process the uploaded image.' });
  }
  if (err.statusCode && err.statusCode < 500) {
    return res.status(err.statusCode).json({ message: err.message, ...(err.details ? { errors: err.details } : {}) });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {}).find((key) => key !== 'userId') || 'value';
    return res.status(409).json({ message: `That ${field} is already in use.` });
  }
  if (err.name === 'ValidationError') return res.status(400).json({ message: Object.values(err.errors).map((e) => e.message).join(', ') });
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid identifier or value in the request.' });
  if (err.message && err.message.startsWith('CORS:')) return res.status(403).json({ message: err.message });

  console.error(err);
  res.status(500).json({ message: isProduction ? 'An unexpected server error occurred.' : `Server error: ${err.message}` });
}

module.exports = { notFoundHandler, errorHandler };
