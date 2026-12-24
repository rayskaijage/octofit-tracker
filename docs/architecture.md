# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- Presentation tier decision: Keep route-level UI in React components and use the shared API client for relative `/api` requests. Each route handles loading, error, empty, and populated states.
- Logic tier decision: Keep Express routes thin and put input validation and business logic in services. Return deliberate 4xx responses for invalid input or missing records.
- Data tier decision: Enforce required fields and sensible defaults in Mongoose schemas. Keep seed data representative and idempotent without deleting unrelated records.
- Activity tracking approach: Validate `userId`, `teamId`, activity type, and minutes; confirm referenced records exist; persist the user and team references, computed points, and `occurredAt`.
- Team management approach: Require a team name; preserve submitted name and mascot; default members to an empty array and validate submitted member references.
- Leaderboard approach: Sum activity points by team, sort highest first, and return `teamName`, `totalPoints`, and a 1-based `rank`.
- Workout suggestions approach: Find the user by email and recommend a workout matching their goal or recent activity, with an explanatory reason. Return a deliberate 4xx for an unknown email.

## Test plan

Run the focused contract suites during implementation, then the aggregate backend suite and both builds as regression checks.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
- API command: `npm run test:api --prefix octofit-tracker/backend`
- Backend regression command: `npm test --prefix octofit-tracker/backend`
- Frontend command: `npm test --prefix octofit-tracker/frontend`
- Backend build command: `npm run build --prefix octofit-tracker/backend`
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`

Baseline before implementation:

- Backend: 8 failures total; 4 data-contract failures for missing required model fields and 4 API-contract failures for incomplete activity/team creation, an empty leaderboard, and workout suggestions without the expected match reason. The seed/idempotency data test passed.
- Frontend: 15 failures; expected route content and user-specific workout requests are missing, as are loading states, meaningful empty states, and accessible error alerts across the four routes.
