# CloudOps – Incident Management System

A full-stack MERN application designed to simplify operational incident reporting, tracking, assignment, and resolution. CloudOps provides role-based access for administrators, engineers, and employees through a centralized incident management platform with activity tracking and administrative controls.

## Features

### 1. Dashboard
- Overview of incident statistics.
- Incident status and severity summaries.
- Recent incident activity.
- Role-specific dashboards for administrators and employees.

### 2. Incident Management
- Create, view, and update incidents.
- Delete incidents with administrator permissions.
- Assign engineers to incidents.
- Set severity levels: Low, Medium, High, and Critical.
- Track statuses: Open, In Progress, Resolved, and Closed.
- Search and filter incidents.
- Add resolution notes.
- Employees can view and track their own reported incidents.

### 3. Authentication and Authorization
- Employee registration and login.
- Password hashing using bcrypt.
- JWT-based authentication using HTTP-only cookies.
- Role-based access control.
- Login rate limiting to reduce brute-force attempts.
- Protected frontend routes and backend APIs.
- Active-account verification during authentication.

### 4. User Management
- Administrators can view registered users.
- Administrators can create engineer accounts.
- Administrators can update permitted user roles.
- Administrators can activate and deactivate accounts.
- Administrative operations are protected by backend authorization.

### 5. Activity Logs
- Records incident creation and updates.
- Tracks status changes, assignments, and deletions.
- Provides chronological activity history.
- Activity logs are accessible to administrators and engineers.

### 6. Validation and Error Handling
- Request validation using Joi.
- Query parameter validation.
- Invalid MongoDB ObjectId handling.
- Consistent API error responses.
- Login rate limiting and HTTP 429 responses when limits are exceeded.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, CSS |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs, HTTP-only cookies |
| Validation | Joi |
| API Communication | Axios |
| Testing | Jest, Supertest |
| Rate Limiting | express-rate-limit |
| Icons | Lucide React |

## Application Architecture

CloudOps follows a client-server architecture:

1. **React frontend:** Handles the user interface, navigation, role-specific views, and API communication.
2. **Node.js and Express backend:** Provides REST APIs, authentication, authorization, validation, and business logic.
3. **MongoDB database:** Stores user accounts, incidents, and activity logs.
4. **Authentication:** Uses JWT-based authentication with HTTP-only cookies to maintain authenticated sessions.

### Project Structure

```text
cloudops/
├── client/
│   └── src/
│       ├── api/
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── routes/
│       ├── App.jsx
│       └── main.jsx
│
├── server/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   └── routes/
│   ├── tests/
│   ├── app.js
│   └── server.js
│
├── screenshots/
│   ├── application/
│   └── codezero/
│
├── .gitignore
└── README.md
```

## Role-Based Permissions

| Functionality | Admin | Engineer | Employee / Viewer |
|---|---|---|---|
| View incidents | All | All | Own incidents |
| Create incidents | Yes | Yes | Yes |
| Update incidents | Yes | Yes | No |
| Delete incidents | Yes | No | No |
| Assign engineers | Yes | As permitted | No |
| View activity logs | Yes | Yes | No |
| Manage users | Yes | No | No |
| Create engineer accounts | Yes | No | No |

The backend enforces permissions independently of the frontend, preventing users from accessing restricted operations by directly calling API endpoints.

## API Endpoints

All API endpoints are prefixed with `/api`.

### Authentication – `/api/auth`

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/register` | Register an employee/viewer | Public |
| POST | `/login` | Authenticate a user | Public |
| POST | `/logout` | Log out | Authenticated |
| GET | `/me` | Retrieve the current user | Authenticated |

### User Management – `/api/auth`

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/engineers` | List active engineers | Admin |
| GET | `/users` | List users | Admin |
| POST | `/engineers` | Create an engineer account | Admin |
| PATCH | `/users/:id` | Update permitted user details | Admin |

### Incidents – `/api/incidents`

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/` | List incidents with filters | Authenticated |
| GET | `/:id` | Retrieve incident details | Authenticated |
| POST | `/` | Create an incident | Admin, Engineer, Employee |
| PUT | `/:id` | Update an incident | Admin, Engineer |
| DELETE | `/:id` | Delete an incident | Admin |

### Activity Logs – `/api/activity-logs`

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/` | Retrieve activity logs | Admin, Engineer |

## Getting Started

### Prerequisites

- Node.js and npm.
- MongoDB installed and running locally, or a MongoDB Atlas database.
- Git.

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd cloudops
```

### 2. Configure the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/cloudops
JWT_SECRET=18f6870f357cacdfb78fc8379921a02b3505a826d18922ad535289ae5f87d129
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Generate a strong, private JWT secret locally. Never commit your `.env` file or expose its contents.

### 3. Start the Backend

```bash
npm run dev
```

Backend runs at:

`http://localhost:5001`

### 4. Configure and Start the Frontend

Open another terminal from the project root:

```bash
cd client
npm install
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## Testing and Verification

### Backend Automated Tests

Run:

```bash
cd server
npm test
```

The backend automated test suite uses Jest and Supertest.

**Latest independently verified results:**
- 4 test suites passed.
- 18 tests passed.
- 0 test failures.

The tests cover API access restrictions, authentication middleware, rate limiting, and selected security and edge-case scenarios.

### Frontend Production Build

Run:

```bash
cd client
npm run build
```

**Latest independently verified result:** Production build completed successfully.

### Frontend Lint

Run:

```bash
cd client
npm run lint
```

**Latest independently verified result:** ESLint completed without reported errors.

These checks verify the build and selected automated scenarios; they do not imply exhaustive production test coverage.

## Screenshots and Demonstration

The following screenshots demonstrate the main application workflows.

### 1. Employee Login

![Employee Login](screenshots/application/01-login.png)

### 2. Administrator Dashboard

![Administrator Dashboard](screenshots/application/02-admin-dashboard.png)

### 3. Incident Management

![Incident Management](screenshots/application/03-incidents.png)

### 4. Incident Details

![Incident Details](screenshots/application/04-incident-details.png)

### 5. Activity Logs

![Activity Logs](screenshots/application/05-activity-logs.png)

### 6. User Management

![User Management](screenshots/application/06-user-management.png)

### 7. Employee Dashboard

![Employee Dashboard](screenshots/application/07-employee-dashboard.png)

### 8. Employee Incidents

![Employee Incidents](screenshots/application/08-employee-incidents.png)

### 9. Administrator Login

![Administrator Login](screenshots/application/09-admin-login.png)

## AI-Assisted Development Experience – CodeZero

CodeZero, the VS Code AI development extension, was used during development to assist with planning, security analysis, implementation, testing, and verification.

The following activities describe the development work performed with CodeZero. Changes and results were independently checked through repository inspection, terminal commands, automated tests, and application execution.

### 1. Security Review and Hardening

- Used CodeZero's Security Reviewer to inspect authentication, JWT configuration, password handling, CORS, and authorization.
- Identified security concerns involving JWT secret configuration, login protection, password recovery, and CSRF considerations.
- Strengthened environment-based JWT secret handling and startup checks.
- Added authentication validation and CORS allowlisting.
- Independently reviewed the relevant backend implementation and executed backend tests.

**Outcome:** Improved authentication configuration and backend security controls.

### 2. Login Rate-Limit Implementation

- Used CodeZero to identify missing brute-force protection on login.
- Implemented IP-based login rate limiting using `express-rate-limit`.
- Configured the login endpoint to return HTTP 429 when the configured request limit is exceeded.
- Added automated tests for rate-limiting behavior.

**Outcome:** Independently verified login rate-limiting behavior through automated tests.

### 3. Data Integrity and Activity-Log Improvements

- Used CodeZero to review incident data handling and activity-log behavior.
- Investigated data-integrity edge cases involving deletion and activity logging.
- Applied the recommended corrections.
- Verified the resulting behavior through the backend test suite.

**Outcome:** Improved consistency in incident operations and activity-log handling.

### 4. Frontend Delivery Verification

- Used CodeZero to investigate frontend configuration and delivery issues.
- Made the API URL configurable for the frontend.
- Independently ran the production build and ESLint checks.

**Outcome:** Production build succeeded and ESLint completed without reported errors.

### 5. Deployment and Startup Verification

- Used CodeZero to review backend startup and database connectivity.
- Checked the MongoDB connection and backend startup behavior.
- Independently verified successful MongoDB connectivity and backend startup on port 5001.

**Outcome:** Confirmed successful local backend startup and database connectivity.

### CodeZero Development Evidence

The following screenshots document the CodeZero-assisted development workflow.

**1. Security Review Findings**

![Security Review Findings](screenshots/codezero/01-security-review-findings.webp)

**2. Login Rate-Limit Planning**

![Login Rate-Limit Plan](screenshots/codezero/02-login-rate-limit-plan.webp)

**3. Login Rate-Limit Implementation**

![Login Rate-Limit Implementation](screenshots/codezero/03-login-rate-limit-implementation.webp)

**4. CodeZero Development Activities**

![CodeZero Development Activities](screenshots/codezero/04-codezero-development-activities.webp)

## Known Limitations

- The application currently uses local development configuration by default.
- Production deployment requires configuring the appropriate MongoDB connection, environment variables, frontend URL, and secure cookie settings.
- The login rate limiter uses its configured store. A shared store such as Redis is recommended when deploying multiple backend instances.
- Password recovery and email notification workflows are not currently implemented.
- Automated tests cover selected application scenarios and do not guarantee every possible production scenario.
- Manual testing of major user workflows remains important.

## Future Enhancements

- Password reset and recovery workflow.
- Email notifications for incident assignments and status changes.
- Real-time incident updates.
- Advanced analytics and reporting.
- Production deployment and monitoring.

## Author

**Shashidhar Reddy**

Developed as a MERN stack technical assessment project for the Software Developer Intern position at **Frigga Cloud Labs**.