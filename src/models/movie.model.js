'use strict';

const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'movies.json');

const MIN_YEAR = 1888;
const FIELDS = ['title', 'genre', 'year', 'rating'];
const REQUIRED = ['title', 'genre'];

const checks = {
  title: (v) => (isNonEmptyString(v) ? null : 'title must be a non-empty string'),
  genre: (v) => (isNonEmptyString(v) ? null : 'genre must be a non-empty string'),
  year: (v) => {
    const max = new Date().getFullYear();
    return Number.isInteger(v) && v >= MIN_YEAR && v <= max
      ? null
      : `year must be an integer between ${MIN_YEAR} and ${max}`;
  },
  rating: (v) =>
    typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 10
      ? null
      : 'rating must be a number between 0 and 10',
};

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim() !== '';
}

// partial = true (PATCH): only the fields that were sent are checked.
// partial = false (POST, PUT): required fields must be present too.
// Returns the cleaned data (known fields only) and the list of problems.
function validate(body, { partial = false } = {}) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return { data: {}, errors: ['request body must be a JSON object'] };
  }

  const data = {};
  const errors = [];

  for (const field of FIELDS) {
    if (field in body) {
      data[field] = body[field];
      const message = checks[field](body[field]);
      if (message) errors.push(message);
    } else if (!partial && REQUIRED.includes(field)) {
      errors.push(`${field} is required`);
    }
  }

  return { data, errors };
}

async function readAll() {
  try {
    return JSON.parse(await fs.readFile(DATA_FILE, 'utf8'));
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
    await writeAll([]);
    return [];
  }
}

async function writeAll(movies) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(movies, null, 2) + '\n', 'utf8');
}

// Runs read-modify-write cycles one at a time so parallel requests cannot overwrite each other.
let queue = Promise.resolve();

function modify(mutator) {
  const result = queue.then(async () => {
    const movies = await readAll();
    const outcome = mutator(movies);
    await writeAll(movies);
    return outcome;
  });
  queue = result.catch(() => {});
  return result;
}

async function findAll({ genre } = {}) {
  const movies = await readAll();
  if (genre === undefined) return movies;
  return movies.filter((m) => m.genre.toLowerCase() === String(genre).toLowerCase());
}

async function findById(id) {
  const movies = await readAll();
  return movies.find((m) => m.id === id) || null;
}

function create(data) {
  const now = new Date().toISOString();
  const movie = { id: crypto.randomUUID(), ...data, createdAt: now, updatedAt: now };
  return modify((movies) => {
    movies.push(movie);
    return movie;
  });
}

// Replaces the record (PUT) or merges into it (PATCH). Returns null if the id does not exist.
function update(id, data, { merge }) {
  return modify((movies) => {
    const index = movies.findIndex((m) => m.id === id);
    if (index === -1) return null;
    const { createdAt } = movies[index];
    const base = merge ? movies[index] : {};
    movies[index] = { ...base, ...data, id, createdAt, updatedAt: new Date().toISOString() };
    return movies[index];
  });
}

// Returns true if a record was removed, false if the id does not exist.
function remove(id) {
  return modify((movies) => {
    const index = movies.findIndex((m) => m.id === id);
    if (index === -1) return false;
    movies.splice(index, 1);
    return true;
  });
}

module.exports = { validate, findAll, findById, create, update, remove };
