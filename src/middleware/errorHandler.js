'use strict';

const HttpError = require('../errors/HttpError');

// Four arguments: this is how Express recognises an error-handling middleware.
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return res.end();
  }

  if (err instanceof HttpError) {
    const error = { status: err.status, message: err.message };
    if (err.details) error.details = err.details;
    return res.status(err.status).json({ error });
  }

  if (err.type === 'entity.parse.failed') {
    return res
      .status(400)
      .json({ error: { status: 400, message: 'Invalid JSON in request body' } });
  }

  console.error(`[${req.id}]`, err);
  res.status(500).json({
    error: { status: 500, message: 'Internal server error', requestId: req.id },
  });
}

module.exports = errorHandler;
