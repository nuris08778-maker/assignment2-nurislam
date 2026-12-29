'use strict';

const HttpError = require('../errors/HttpError');

function methodNotAllowed(allowedMethods) {
  return (req, res, next) => {
    res.set('Allow', allowedMethods.join(', '));
    next(new HttpError(405, 'Method not allowed'));
  };
}

module.exports = methodNotAllowed;
