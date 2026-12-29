'use strict';

const HttpError = require('../errors/HttpError');

// Reusable: pass any model's validate() function and the mode (partial for PATCH).
// On success the cleaned data is stored in req.validated for the controller.
function validate(validateFn, { partial = false } = {}) {
  return (req, res, next) => {
    const { data, errors } = validateFn(req.body ?? {}, { partial });
    if (errors.length > 0) {
      return next(new HttpError(400, 'Validation failed', errors));
    }
    req.validated = data;
    next();
  };
}

module.exports = validate;
