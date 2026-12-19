# KrishiHaat Server

Express API using the native MongoDB Node.js driver and JavaScript ES modules.

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set `DB_URL`.
3. Start development mode with `npm run dev`.

The API starts on port `5000` by default. `GET /` returns the API welcome message. Feature routers can be mounted under `/api/v1` in `src/routes/index.js` as they are added.

## Structure

- `src/config/db.js` connects to MongoDB.
- `src/routes/index.js` exports the versioned API router for future feature routes.
- `src/app.js` configures Express and middleware.
- `src/server.js` loads environment variables, connects to MongoDB, and starts the API.
