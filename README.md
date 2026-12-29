# Assignment 2 - Movies API with Express (MVC)

- **Full name:** Nursultan Nurislam
- **Group:** SE-2538
- **Last digit of student ID:** 2
- **Variant:** 2 - Movies (`/api/movies`, filter by `genre`)

The Assignment 1 API rebuilt with Express 5, an MVC-style structure and custom middleware.

## Install and run

Requires Node.js 22 or newer.

```bash
npm install     # installs Express 5
npm start       # runs on PORT, or 3000 by default
npm run dev     # restarts on file changes (node --watch)
```

## Endpoints

| Method | Path | Action | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/` | API info | 200 | - |
| GET | `/api/movies` | List, optional `?genre=` filter | 200 | - |
| GET | `/api/movies/:id` | Get one | 200 | 404 |
| POST | `/api/movies` | Create | 201 + Location | 400 |
| PUT | `/api/movies/:id` | Replace (all required fields) | 200 | 400, 404 |
| PATCH | `/api/movies/:id` | Update the fields sent | 200 | 400, 404 |
| DELETE | `/api/movies/:id` | Delete | 204 | 404 |

An unsupported method on a known path returns 405 with an `Allow` header. Any other path returns 404.
Validation runs before the controller, so an invalid body returns 400 even if the id does not exist.

## Architecture

A request first passes the `requestId` middleware (sets `req.id` and `X-Request-Id`), then the `logger` (prints one line when the response finishes) and `express.json()` (parses the body). The router in `src/routes/` matches method and path and runs the validation middleware, which uses the rules from the model. The controller reads `req`, calls the model, chooses the status code and sends the JSON response. The model reads and writes `data/movies.json` with `fs/promises`. Unknown paths reach `notFound`, and every error, including errors from async code, reaches the single `errorHandler` registered last.

## What Express replaced

1. Creating the server and listening: `http.createServer` became `express()` with `app.listen`.
2. Reading the body from the stream and calling `JSON.parse`: now `express.json()` (and it reports invalid JSON as an error).
3. Matching method and path by hand, including `:id`: now `express.Router()` with `router.route('/:id').get(...)`.
4. Parsing the URL and the query string with `new URL`: now `req.params` and `req.query`.
5. Writing status, headers and body with `writeHead` and `JSON.stringify`: now `res.status().json()` and `res.set()`.
6. A try/catch around every request: Express 5 sends errors from async functions to the error handler.

## Project structure

- `src/app.js` - creates the app, registers middleware and routes
- `src/server.js` - reads PORT and starts the app
- `src/routes/` - maps method and path to middleware and controller functions
- `src/controllers/` - reads `req`, calls the model, sends the response
- `src/models/` - data access and validation rules
- `src/middleware/` - requestId, logger, validate, methodNotAllowed, notFound, errorHandler

Postman collection: `postman/assignment2.postman_collection.json` (v2.1).

## AI usage statement

I used Claude (Anthropic) to generate the project code, the README and the Postman collection, and to explain concepts I did not know. I tested the API and reviewed the code myself.
