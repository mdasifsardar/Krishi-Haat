# KrishiHaat Server

Express API using JavaScript ES modules, the native MongoDB driver, Better Auth cookie verification, and Stripe Checkout.

See the [root README](../README.md) for full project setup, API endpoints, deployment notes, and demo credentials.

## Setup

1. Open a terminal in the `server` folder.
2. Install dependencies with `npm install`.
3. Create a `.env` file with `PORT`, `CLIENT_ORIGIN`, `DB_URL`, `BETTER_AUTH_SECRET`, and `STRIPE_SECRET_KEY`.
4. Start the API with `npm run dev`.

The API starts on port `5000` by default. Open `http://localhost:5000/` to check that it is running.

## Structure

- `src/config/db.js` connects to the MongoDB database.
- `src/modules/<feature>/` keeps each feature's model, route, controller, and service together.
- `src/middleware/` checks the user's login session and role.
- `src/routes/index.js` connects feature routes under `/api/v1`.
- `src/app.js` sets up Express and its shared middleware.
- `src/server.js` connects to MongoDB and starts the API.

## How one API request works

Follow this path when adding or reading an API:

1. **Route** picks the URL and adds login or role checks when needed.
2. **Controller** reads values from the request and sends the response.
3. **Service** performs the database work using simple values from the controller.
4. **Model** provides the MongoDB collection for that feature.

For example, admin user routes are in `src/modules/user/user.routes.js`. They call
`user.controller.js`, which calls `user.service.js`. The service reads the user
collection provided by `user.model.js`.

When adding a feature, create its files inside `src/modules/<feature>/`, then add
its router to `src/routes/index.js`. Keep each file responsible for one step in
the request path.
