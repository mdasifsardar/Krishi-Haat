# KrishiHaat Client

Next.js App Router frontend using JavaScript, shadcn UI components, Framer Motion, and Better Auth.

See the [root README](../README.md) for full setup, environment variables, demo credentials, Stripe webhook setup, and deployment notes.

## Start the client

1. Run `npm install`.
2. Copy `.env.example` to `.env` (or `.env.local`) and fill in the values.
3. Optional demo data: run `npm run seed`.
4. Run `npm run dev` and open `http://localhost:3000`.

## Where to find code

- `src/app/` contains URL routes. A route page should stay small and render its page component.
- `src/components/auth/` contains login and registration forms and their form logic.
- `src/components/dashboard/` contains the shared dashboard layout and role-specific pages.
- `src/components/shared/` contains components used across public pages, such as the navbar.
- `src/components/ui/` contains reusable shadcn UI components.
- `src/lib/auth.js` configures Better Auth on the server.
- `src/lib/auth-client.js` creates the browser-side Better Auth client.
- `src/lib/api.js` provides the shared Express request and error handling.
- `src/lib/actions/` contains feature-specific functions that call the Express API.
- `src/lib/routes.js` maps each account role to its dashboard route.

## Follow a client request

For example, the admin users screen follows this path:

1. `src/app/dashboard/admin/users/page.jsx` selects the users page component.
2. `src/components/dashboard/admin/users.jsx` displays the list and handles user actions.
3. `src/lib/actions/admin.js` chooses the admin API endpoint.
4. `src/lib/api.js` sends the request and handles the JSON response or error.
5. The Express user module checks access and reads or updates MongoDB.

Keep database requests out of visual components when practical. Put shared API calls
in `src/lib/actions/`, and keep a route page focused on composing its screen.
