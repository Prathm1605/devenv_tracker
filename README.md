# DevEnv Tracker

**DevEnv Tracker** is a full-stack MERN (MongoDB, Express.js, React, Node.js) application for tracking microservices, environment health (`dev`, `staging`, `prod`), and deployment history from a single dashboard.

It solves a practical day-to-day engineering problem: keeping track of which version of a service is deployed in each environment, whether that environment is healthy, degraded, or down, and maintaining a clear audit log of recent deployments without digging through scattered notes or chat threads.

---

## Features and Functionality

- **Service Registry (CRUD):** Register, inspect, and delete microservices with name, owner, tech stack, repository URL, and description.
- **Environment Health Tracking:** Track each service across `dev`, `staging`, and `prod` with live version tags, health status badges (`healthy`, `degraded`, `down`), optional URLs, and last-deployed timestamps.
- **Deployment Logging & Auto-Sync:** Log deployments (`success`, `failed`, `rolled_back`) with version, deployer name, and notes. Creating a deployment automatically updates the corresponding environment on the parent service:
  - `success` → `healthy`
  - `rolled_back` → `degraded`
  - `failed` → `down`
- **Cascade Deletion:** Deleting a service automatically cleans up all associated deployment records in MongoDB.
- **Dashboard Summary & Filtering:** View total services, environment health counts, and recent deployment counts, paired with a **280ms debounced** search bar and environment/status filters.
- **Validation & Error Handling:** Dedicated `validateObjectId` middleware for `:id` params and `?serviceId=`, safe regex escaping and type guards for `?search=`, malformed JSON handling (`400`), duplicate key handling (`409`), and production-safe error responses without stack-trace leakage.
- **Inline UI States:** Explicit loading, empty, retry, and API error states across the dashboard, modal forms, and service detail pages.

---

## Technologies Used

### Frontend (`client/`)
- **React 18** & **Vite**
- **React Router DOM** (client-side routing for `/` and `/services/:id`)
- **Axios** (shared API client with envelope unwrapping and normalized error handling)
- **Lucide React** (icons)
- **CSS3** (custom variables, responsive layout, cards, badges, modals, and tables)

### Backend (`server/`)
- **Node.js** (ES Modules) & **Express.js**
- **MongoDB** & **Mongoose** (schema validation, refs, subdocuments)
- **CORS** (multi-origin `CLIENT_URL` parsing with explicit rejection for disallowed origins)
- **dotenv** & **morgan** (environment configuration and HTTP request logging)
- **nodemon** (development auto-reload)

### Testing & Developer Tooling
- **Zero-dependency Node `fetch` smoke test** (`server/scripts/smoke-test.mjs`)
- **CodeZero (Code0) VS Code Extension** (`frigga.code0`) with **OpenRouter AI**

---

## Application Architecture

### Project Structure

```text
devenv-tracker/
├── client/                          # React (Vite) frontend
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js            # Axios instance & API helpers
│   │   ├── components/
│   │   │   ├── CreateServiceModal.jsx
│   │   │   ├── DeploymentForm.jsx
│   │   │   ├── FilterBar.jsx
│   │   │   ├── ServiceCard.jsx
│   │   │   └── SummaryBar.jsx
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx
│   │   │   └── ServiceDetailPage.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/                          # Node.js + Express + MongoDB backend
│   ├── scripts/
│   │   └── smoke-test.mjs           # End-to-end API smoke test
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                # Mongoose fail-fast connection
│   │   ├── controllers/
│   │   │   ├── deploymentController.js
│   │   │   └── serviceController.js
│   │   ├── middleware/
│   │   │   ├── errorHandler.js      # Centralized error normalization
│   │   │   └── validateObjectId.js  # Route :id ObjectId guard
│   │   ├── models/
│   │   │   ├── Deployment.js
│   │   │   └── Service.js
│   │   ├── routes/
│   │   │   ├── deploymentRoutes.js
│   │   │   └── serviceRoutes.js
│   │   └── server.js                # App entry point & middleware wiring
│   ├── .env.example
│   └── package.json
├── docs/                            # Screenshots & CodeZero task logs
├── .gitignore
└── README.md
```

### Request & Deployment Sync Flow

1. User submits a deployment via `DeploymentForm.jsx` on `/services/:id`.
2. `client/src/api/client.js` sends `POST /api/deployments` to Express.
3. `deploymentController.js` validates the payload and `service` ObjectId, writes the new `Deployment` document, and updates the matching environment subdocument (`version`, `status`, `lastDeployedAt`) on the parent `Service`.
4. The frontend refreshes both the service detail and deployment history so environment badges reflect the latest state immediately.

### REST API Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Server & database health check |
| `GET` | `/api/services` | List services (`?search=`, `?env=`, `?status=`) |
| `POST` | `/api/services` | Create a new service |
| `GET` | `/api/services/:id` | Get a single service by ID |
| `PUT` | `/api/services/:id` | Update a service |
| `DELETE` | `/api/services/:id` | Delete a service and its related deployments |
| `GET` | `/api/deployments` | List deployments (`?serviceId=`, `?env=`, `?status=`, `?search=`) |
| `POST` | `/api/deployments` | Log a deployment and update parent service environment |
| `GET` | `/api/deployments/:id` | Get a single deployment by ID |
| `PUT` | `/api/deployments/:id` | Update a deployment |
| `DELETE` | `/api/deployments/:id` | Delete a deployment |

---

## Setup and Installation Instructions

### Prerequisites
- **Node.js** v18+ (required for built-in `fetch` in `smoke-test.mjs`)
- **npm** v9+
- **MongoDB** (local instance or MongoDB Atlas URI)

### 1. Clone the Repository

```bash
git clone https://github.com/Prathm1605/dotenv_tracker.git
cd devenv-tracker
```

### 2. Configure Environment Variables

**Backend (`server/.env`):**

```bash
cp server/.env.example server/.env
```

Update `server/.env` with your MongoDB connection string:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/devenv_tracker
CLIENT_URL=http://localhost:5173
```

**Frontend (`client/.env`):**

```bash
cp client/.env.example client/.env
```

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Install Dependencies

```bash
cd server && npm install
cd ../client && npm install
```

---

## Instructions to Run the Application

### 1. Start the Backend Server

```bash
cd server
npm run dev
```

The API runs on `http://localhost:5000` (health check: `http://localhost:5000/api/health`).

### 2. Start the Frontend Client

In a second terminal:

```bash
cd client
npm run dev
```

Open the Vite URL displayed in the terminal (default: `http://localhost:5173`).

### 3. Run the API Smoke Test

With the backend and MongoDB running, open a third terminal and run:

```bash
cd server
npm run smoke
```

This verifies `/api/health`, invalid `ObjectId` `400` responses, service CRUD, deployment logging, environment auto-updates, and cascade deletion on `DELETE /api/services/:id`.

### 4. Production Frontend Build

```bash
cd client
npm run build
```

---

## Screenshots and Demonstration

Application screenshots and CodeZero task outputs are stored in the `docs/` folder:

- **Dashboard View:** `docs/dashboard.png`
- **Service Detail & Deployment Log:** `docs/service-detail.png`
- **CodeZero Code Graph:** `docs/code0-graph.png`
- **Full Structured CodeZero Task Log:** [`docs/code0-tasks.txt`](docs/code0-tasks.txt)

*(Update or rename the image paths above to match the exact filenames in your `docs/` directory.)*

---

## AI Development Experience (CodeZero)

I used the **CodeZero (`frigga.code0`) VS Code Extension** connected to **OpenRouter AI** to inspect architecture, hunt edge-case bugs, validate security hygiene, review test coverage, and run a final pre-PR readiness check against the local repository graph.

Key takeaways from using CodeZero:
- **Repository-wide context:** The Code Graph made it easy to confirm frontend-to-backend boundaries and cross-model relationships (`Service` ↔ `Deployment`) without manually tracing every import.
- **High-signal bug & security checks:** Bug Hunter caught two subtle runtime edge cases (`.all()` middleware scoping and non-string query parameter handling) that were quick to fix and verify locally.
- **Independent verification is essential:** During Task 3 (Test Writer), CodeZero proposed an incompatible ESM test rewrite that broke `npm run smoke` and misstated a route detail in its summary. Reviewing the actual `git diff` and running the test suite locally caught the issue immediately and ensured only verified changes stayed in the repo.

---

## Specific Tasks Completed with CodeZero

### 1. Code Graph & Function Request Tracing
- **Files Inspected:** `main.jsx`, `App.jsx`, `DashboardPage.jsx`, `ServiceDetailPage.jsx`, `client.js`, `DeploymentForm.jsx`, `server.js`, `db.js`, `errorHandler.js`, `serviceRoutes.js`, `deploymentRoutes.js`, `validateObjectId.js`, `serviceController.js`, `deploymentController.js`, `Service.js`, `Deployment.js`.
- **How CodeZero Helped:** Visualized two cleanly separated dependency clusters (React/Vite frontend and Express/Mongoose backend) with no circular imports, confirming `validateObjectId.js` connects to both routers and both controllers link `Service.js` and `Deployment.js` properly.
- **Independently Verified:** Checked the HTTP boundary between `client/src/api/client.js` and `POST /api/deployments`, verifying route path, method, payload fields, and status mapping (`success` → `healthy`, `rolled_back` → `degraded`, `failed` → `down`).
- **Outcome:** Confirmed the full-stack architecture and data flow are cleanly wired with zero broken imports or schema/route mismatches.

### 2. Bug Hunter (Edge-Case Audit)
- **Files Audited:** `validateObjectId.js`, `errorHandler.js`, `serviceRoutes.js`, `deploymentRoutes.js`, `serviceController.js`, `deploymentController.js`.
- **How CodeZero Helped:** Confirmed malformed JSON (`entity.parse.failed`) returns `400` and `escapeRegex()` handles metacharacters like `[test(`, while flagging two bugs:
  1. `validateObjectId('id')` was attached via `.all()`, causing unsupported `POST /:id` requests with invalid IDs to return `400` instead of `404`.
  2. `search.trim()` ran without checking `typeof search === 'string'`, risking a `500 TypeError` for inputs like `?search[]=test`.
- **Fixes Applied & Verified:** Scoped `validateObjectId('id')` specifically to `GET`, `PUT`, and `DELETE` handlers and added a `typeof search === 'string'` guard. Verified `POST /api/services/not-an-id` returns `404`, `GET /api/services?search[]=test` returns `200`, and `npm run smoke` passes.
- **Outcome:** Both edge cases resolved and regression-tested.

### 3. Test Writer (API Validation & Edge Cases)
- **Files Reviewed:** `server/scripts/smoke-test.mjs`, `serviceRoutes.js`, `deploymentRoutes.js`, `serviceController.js`, `deploymentController.js`.
- **How CodeZero Helped / What Went Wrong:** Attempted to overwrite `smoke-test.mjs` with an ESM import expecting a default export from `../src/server.js` (causing a startup `SyntaxError`) and misstated in its summary that `validateObjectId` applied only to `GET` and returned `404`.
- **Independently Verified:** Inspected `git --no-pager diff server/src/routes/` to confirm the real middleware stayed scoped to `GET`, `PUT`, and `DELETE` (returning `400` on invalid IDs, `404` on unsupported `POST /:id`), caught the `SyntaxError` via `npm run smoke`, and restored the working fetch-based script via `git checkout -- server/scripts/smoke-test.mjs`.
- **Outcome:** Rejected the broken generated test file and preserved the passing zero-dependency smoke test.

### 4. Security Reviewer (Config, CORS & Error Leakage)
- **Files Reviewed:** `.gitignore`, `server/.env.example`, `client/.env.example`, `server.js`, `db.js`, `errorHandler.js`, `validateObjectId.js`, `serviceController.js`, `deploymentController.js`.
- **How CodeZero Helped:** Confirmed `.env` is ignored, no secrets are hardcoded, multi-origin `CLIENT_URL` rejects disallowed origins with `403`, stack traces are hidden when `NODE_ENV=production`, `?search=` regex is escaped, `ObjectId` params are validated, and JSON payloads are capped at `1mb`. Flagged medium/low hardening gaps (missing `helmet`, rate limiting, request timeouts, `!origin` allowance for CLI tools, and verbose prod error/log details).
- **Independently Verified:** Ran `git ls-files | Select-String "\.env"` to verify only `.env.example` files are tracked, checked the `NODE_ENV !== 'production' && statusCode === 500` guard in `errorHandler.js`, and confirmed `!origin` CORS handling is intentional for `smoke-test.mjs` and `curl`.
- **Outcome:** Zero secret leaks or injection flaws in the MVP; hardening recommendations documented below under Known Limitations.

### 5. PR Reviewer (Final Diff & Readiness Check)
- **Files Reviewed:** Full `git diff` across `server/src/routes/` and `server/src/controllers/`, core middleware/config files, and repository root.
- **How CodeZero Helped:** Confirmed both Bug Hunter fixes are clean with zero regressions, verified there is no dead code, unused imports, or stray debug logs in `server/src` or `client/src`, and flagged the missing root `README.md` as the only blocking item.
- **Independently Verified:** Confirmed all 5 CodeZero task notes, screenshots, `npm run smoke`, and `client npm run build` checks were complete prior to adding `README.md`.
- **Outcome:** Ready to commit and push once `README.md` is added.

---

## Known Limitations

- **No Authentication / RBAC:** Intended as a focused single-team MVP; user accounts, JWT sessions, and role-based permissions are not implemented.
- **Production Security Hardening:** As flagged by CodeZero Security Reviewer, production deployment should add `helmet` security headers, API rate limiting, explicit HTTP request timeouts, and tighter sanitization of `400`/`404`/`409` messages and DB host logs.
- **Direct `req.body` Pass-Through:** Create/update operations rely on strict Mongoose schema typing rather than a separate DTO/allowlist validator.
- **Smoke-Test Scope:** Automated verification covers the core API happy path and key edge cases via `server/scripts/smoke-test.mjs`; automated frontend component/E2E tests (e.g., Vitest/Playwright) are not yet included.