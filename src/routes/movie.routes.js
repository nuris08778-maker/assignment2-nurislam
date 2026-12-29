'use strict';

const express = require('express');
const controller = require('../controllers/movie.controller');
const Movie = require('../models/movie.model');
const validate = require('../middleware/validate');
const methodNotAllowed = require('../middleware/methodNotAllowed');

const router = express.Router();

router
  .route('/')
  .get(controller.list)
  .post(validate(Movie.validate), controller.create)
  .all(methodNotAllowed(['GET', 'POST']));

router
  .route('/:id')
  .get(controller.getOne)
  .put(validate(Movie.validate), controller.replace)
  .patch(validate(Movie.validate, { partial: true }), controller.patch)
  .delete(controller.remove)
  .all(methodNotAllowed(['GET', 'PUT', 'PATCH', 'DELETE']));

module.exports = router;
