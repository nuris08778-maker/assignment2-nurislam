'use strict';

const Movie = require('../models/movie.model');
const HttpError = require('../errors/HttpError');

const BASE_PATH = '/api/movies';

async function loadMovie(id) {
  const movie = await Movie.findById(id);
  if (!movie) throw new HttpError(404, 'Movie not found');
  return movie;
}

async function list(req, res) {
  const movies = await Movie.findAll({ genre: req.query.genre });
  res.status(200).json({ count: movies.length, data: movies });
}

async function getOne(req, res) {
  const movie = await loadMovie(req.params.id);
  res.status(200).json({ data: movie });
}

async function create(req, res) {
  const movie = await Movie.create(req.validated);
  res.status(201).set('Location', `${BASE_PATH}/${movie.id}`).json({ data: movie });
}

function updateWith({ merge }) {
  return async (req, res) => {
    const movie = await Movie.update(req.params.id, req.validated, { merge });
    if (!movie) throw new HttpError(404, 'Movie not found');
    res.status(200).json({ data: movie });
  };
}

async function remove(req, res) {
  const removed = await Movie.remove(req.params.id);
  if (!removed) throw new HttpError(404, 'Movie not found');
  res.status(204).end();
}

module.exports = {
  list,
  getOne,
  create,
  replace: updateWith({ merge: false }),
  patch: updateWith({ merge: true }),
  remove,
};
