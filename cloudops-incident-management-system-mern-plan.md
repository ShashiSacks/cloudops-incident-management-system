# CloudOps — Incident Management System (MERN) Development Plan

## Context

The user is building CloudOps, an Incident Management System for a Software Developer Intern assessment. The stack is React.js, Node.js, Express.js, and MongoDB with Mongoose — JavaScript throughout, clean professional coding standards. The checkout (`/Users/shashidharreddy/Downloads/cloudops`) is greenfield (no commits yet). No files may be created, modified, or deleted until this plan is approved.

## Approach

The plan describes exactly what will be built, in which files, and in what order, across four parts:

### Part A — Server (Node.js + Express + Mongoose)

**Folder structure under `server/`:**
```
server/
  src/
    config/              # db.js, env.js
    models/              # User.js, Incident.js, ActivityLog.js
    controllers/         # authController.js, incidentController.js, activityLogController.js
    routes/              # authRoutes.js, incidentRoutes.js, activityLogRoutes.js
    middleware/          # auth.js (JWT verify + role guard), errorHandler.js, validate.js
    utils/               # sendResponse.js, AppError.js, asyncHandler.js, logger.js
  .env.example
  package.json
  server.js              # entry point
```

**Schemas (`server/src/models/`):**
- `User.js` — name, email (unique, lowercase, trim), password (hashed with bcryptjs), role (enum: admin, engineer, viewer; default viewer), isActive (boolean), createdAt/updatedAt timestamps. Instance method `comparePassword`, static `findByCredentials`.
- `Incident.js` — title, description, status (enum: open, in-progress, resolved, closed; default open), severity (enum: low, medium, high, critical), reporter (ref User), assignee (ref User), createdAt/updatedAt timestamps. Virtual or populated fields for reporter/assignee details.
- `ActivityLog.js` — action (string), entityType (enum: User, Incident), entityId (ObjectId), performedBy (ref User), details (Mixed), createdAt timestamp.

**Controllers:** authController (register, login, logout, me), incidentController (list, get one, create, update, delete), activityLogController (list).

**Middleware:** `auth.js` — verify JWT access token from httpOnly cookie, attach `req.user`, role-based guard (`requireRole(...)`); `errorHandler.js` — centralised error formatting (400/401/403/404/500); `validate.js` — Joi-based request validation middleware.

**Routes (`server/src/routes/`):** authRoutes (`/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`), incidentRoutes (`/api/incidents`), activityLogRoutes (`/api/activity-logs`).

**Entry point:** `server/server.js` — connect MongoDB (mongoose), mount middleware (cors, express.json, cookie-parser), mount routes, mount error handler, start server on PORT.

### Part B — Client (React.js)

**Folder structure under `client/` (Vite + React):**
```
client/
  src/
    api/                 # axios instance + endpoint functions (authApi, incidentApi, activityLogApi)
    components/          # reusable UI (Button, Input, Card, Table, Modal, ProtectedRoute, Loading, ErrorAlert)
    context/             # AuthContext (user, login, logout, token)
    pages/               # Login, Register, Dashboard, IncidentList, IncidentDetail, IncidentForm, ActivityLogs, NotFound
    hooks/               # useAuth, useIncidents
    utils/               # formatDate, roleBadge, constants
    App.jsx, main.jsx
  index.html, vite.config.js, package.json
```

**Pages:** Login, Register, Dashboard (stats + recent incidents), IncidentList (table + filters), IncidentDetail (view + activity log), IncidentForm (create/edit), ActivityLogs, NotFound.

**Reusable components:** Button, Input, Card, Table, Modal, ProtectedRoute (role guard), LoadingSpinner, ErrorAlert, RoleBadge, StatusChip.

### Part C — Authentication & Authorization

- JWT access token (short-lived, httpOnly cookie) + optional refresh token.
- `AuthContext` holds current user; `ProtectedRoute` wraps authenticated pages; role-based guards for admin/engineer/viewer actions.
- Passwords hashed with bcryptjs (salt 12).

### Part D — Input Validation & Error Handling

- Joi schemas for every request body (register, login, create/update incident).
- Centralised `asyncHandler` wrapper to catch async errors in route handlers.
- Centralised `errorHandler` middleware formats all errors with status code and message; no stack traces leaked to client in production.
- Client-side axios response interceptor normalises errors and shows `ErrorAlert`.

### Part E — Testing Strategy

- Server: Jest + supertest for auth routes (register/login/me), incident CRUD, and role-based access; verify password hashing and JWT.
- Client: Vitest + React Testing Library for login form, incident list rendering, and protected route redirect.
- Note: no test runner is configured yet in the greenfield checkout; verification commands will be added when dependencies are installed.

### Order of work (phases/tasks)

1. Scaffold server skeleton (package.json, entry point, config, error middleware) — can start immediately.
2. Models (User, Incident, ActivityLog) — depends on config/db.
3. Auth controllers + routes (register, login, logout, me) — depends on models.
4. Incident controllers + routes — depends on models + auth middleware.
5. Client scaffold + API layer + AuthContext.
6. Client pages and reusable components.
7. Tests (server + client).

## Risks

- Greenfield project: no existing dependencies, lint config, or test runner. Verification commands will be available only after `npm install` in both `server/` and `client/`.
- JWT secret and MongoDB URI must come from `.env` (never committed); `.env.example` will be provided.

## Verification

Once scaffolding is in place, run:
- `cd server && npm test` (Jest + supertest)
- `cd client && npm test` (Vitest + React Testing Library)
- `cd server && node server.js` then hit `GET /api/auth/me` (unauthenticated → 401) as a manual smoke check

Until dependencies are installed, verification is by manual code review against this plan.

---

## Task tree (phases)

Phase 1: Server scaffolding & configuration
- Create server package.json (express, mongoose, bcryptjs, jsonwebtoken, cookie-parser, cors, dotenv, joi, jest, supertest)
- Create server/src/config/db.js and env.js
- Create server/src/utils/AppError.js, asyncHandler.js, sendResponse.js, logger.js
- Create server/src/middleware/errorHandler.js

Phase 2: Data models
- Create server/src/models/User.js (schema, password hashing, comparePassword, findByCredentials)
- Create server/src/models/Incident.js
- Create server/src/models/ActivityLog.js

Phase 3: Authentication layer
- Create server/src/middleware/auth.js (JWT verify + requireRole)
- Create server/src/controllers/authController.js (register, login, logout, me)
- Create server/src/routes/authRoutes.js
- Mount auth routes + error handler in server/server.js

Phase 4: Incident & activity log API
- Create server/src/controllers/incidentController.js
- Create server/src/controllers/activityLogController.js
- Create server/src/routes/incidentRoutes.js, activityLogRoutes.js
- Add Joi validation middleware

Phase 5: Client scaffold & API layer
- Create client package.json (vite, react, react-dom, axios, react-router-dom)
- Create client/src/api/axios instance + authApi, incidentApi, activityLogApi
- Create client/src/context/AuthContext.jsx

Phase 6: Client pages & components
- Create reusable components (Button, Input, Card, Table, Modal, ProtectedRoute, LoadingSpinner, ErrorAlert, RoleBadge, StatusChip)
- Create pages (Login, Register, Dashboard, IncidentList, IncidentDetail, IncidentForm, ActivityLogs, NotFound)
- Wire routes in client/src/App.jsx

Phase 7: Testing
- Server tests: auth routes, incident CRUD, role guards (Jest + supertest)
- Client tests: login form, incident list, protected route (Vitest + React Testing Library)

## Summary (for approval panel)

This plan lays out a complete greenfield MERN application: a Node/Express backend with Mongoose schemas for Users, Incidents, and Activity Logs, JWT cookie-based authentication with role-based authorization, centralised validation and error handling, and a React frontend with pages and reusable components. It defines the folder structure, every REST endpoint, and a Jest/Vitest testing strategy. Nothing will be created or changed until you approve it.