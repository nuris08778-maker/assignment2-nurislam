'use strict';

function logger(req, res, next) {
  const startedAt = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - startedAt;
    const path = req.originalUrl.split('?')[0];
    const shortId = req.id.slice(0, 8);
    console.log(
      `[${new Date().toISOString()}] ${shortId} ${req.method} ${path} ${res.statusCode} - ${duration}ms`
    );
  });
  next();
}

module.exports = logger;
