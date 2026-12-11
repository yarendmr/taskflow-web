
# TaskFlow Web

A responsive project and task management application built with React, TypeScript, and Vite, integrated with a FastAPI and PostgreSQL backend.

TaskFlow Web allows authenticated users to manage projects, organize tasks, track progress, and update their profiles through a modern, responsive interface.

## Overview

TaskFlow is a full-stack application developed across two repositories:

- **TaskFlow Web:** React and TypeScript frontend.
- **TaskFlow API:** Python and FastAPI backend with PostgreSQL persistence.

The frontend communicates with the backend through REST API endpoints. Authentication uses JSON Web Tokens (JWT), while authorization and data access control are enforced by the backend.

### Repositories

- Frontend: https://github.com/yarendmr/taskflow-web
- Backend: https://github.com/yarendmr/taskflow-api

## Tech Stack

| Category | Technology |
|---|---|
| Frontend | React 19 |
| Language | TypeScript |
| Build Tool | Vite 8 |
| Routing | React Router |
| Styling | CSS3 and responsive layouts |
| HTTP Client | Fetch API |
| Authentication | JWT |
| Unit and Component Testing | Vitest, React Testing Library |
| Browser Testing | Playwright, Chromium |
| Accessibility Testing | axe-core, Playwright |
| Code Quality | ESLint, TypeScript |
| CI | GitHub Actions |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| Backend Infrastructure | Docker Compose |

## Features

### Authentication and Session Management

- User registration
- Login with email and password
- JWT-based API authentication
- Protected frontend routes
- Logout functionality
- Session expiration handling
- Automatic session invalidation on HTTP 401 responses
- Protection against stale API responses invalidating a newer session
- Authentication and API error handling
- Responsive authentication screens

### Dashboard

- Authenticated user information
- Total project count
- Total task count
- Completed task count
- Project completion statistics
- Recent tasks
- Data refresh functionality
- Loading, error, and empty states

Dashboard information is retrieved from the backend rather than generated from mock data.

### Project Management

- Create projects
- View owned projects
- Update project names and descriptions
- Change project status
- Delete projects with confirmation
- Search projects
- Filter projects by status
- View project statistics

Supported project statuses:

- `active`
- `completed`
- `archived`

### Task Management

- Create tasks within projects
- View tasks across owned projects
- Edit task details
- Assign task priorities
- Set task deadlines
- Change task status
- Mark tasks as completed
- Reopen completed tasks
- Delete tasks with confirmation
- Search and filter tasks
- Sort tasks by creation date, priority, or deadline

Supported task statuses:

- `todo`
- `in_progress`
- `done`

Supported priorities:

- `low`
- `medium`
- `high`

### User Profile

- View account information
- View email address and user role
- View account status
- Update full name
- View account creation date

### Responsive Design and Accessibility

The application supports desktop, tablet, and smartphone layouts.

Accessibility improvements include:

- Semantic HTML structure
- Turkish document language declaration
- Visible keyboard focus indicators
- Improved text and control contrast
- Reduced-motion preference support
- Keyboard navigation testing
- Automated accessibility checks using axe-core

Automated accessibility checks cover selected application screens. They do not represent a complete accessibility certification.

### API Reliability and Performance

- Centralized authenticated API requests
- Consistent API error handling
- FastAPI validation error message extraction
- Preservation of underlying network error causes
- HTTP 204 response handling
- AbortSignal support for cancellable requests
- Paginated data retrieval
- Concurrency-limited project data loading
- Concurrency-limited task retrieval across projects

Project-level loading is limited to four concurrent project operations to reduce uncontrolled parallel API traffic.

## Application Architecture

```text
Browser
   |
   v
TaskFlow Web
React + TypeScript + Vite
   |
   | REST API /api/v1/
   | JWT Authorization
   v
TaskFlow API
FastAPI + Python
   |
   v
PostgreSQL
```

The frontend and backend are developed independently and maintained in separate GitHub repositories.

During local development, Vite forwards API requests to the FastAPI backend.

For production, an appropriate reverse proxy or hosting rewrite configuration is required.

## Project Structure

```text
taskflow-web/
├── .github/
│   └── workflows/
│       └── frontend-ci.yml
├── docs/
│   └── deployment.md
├── e2e/
│   ├── accessibility.pw.ts
│   ├── mock-api.ts
│   ├── responsive.mobile.pw.ts
│   └── workflows.pw.ts
├── public/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   └── ui/
│   ├── features/
│   │   ├── projects/
│   │   └── tasks/
│   ├── pages/
│   │   ├── AuthPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── ProjectsPage.tsx
│   │   ├── TasksPage.tsx
│   │   └── ProfilePage.tsx
│   ├── services/
│   │   ├── api.ts
│   │   ├── auth.ts
│   │   ├── dashboard.ts
│   │   ├── projects.ts
│   │   ├── tasks.ts
│   │   ├── profile.ts
│   │   └── request-pool.ts
│   ├── styles/
│   │   ├── accessibility.css
│   │   ├── auth.css
│   │   ├── dashboard.css
│   │   ├── projects.css
│   │   ├── tasks.css
│   │   ├── profile.css
│   │   └── sidebar.css
│   ├── test/
│   │   └── setup.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── package-lock.json
├── playwright.config.ts
├── vitest.config.ts
├── vite.config.ts
└── README.md
```

Additional unit and component tests are located alongside the source files they test.

## Getting Started

### Prerequisites

Install:

- Node.js 24
- npm
- Git
- Docker Desktop, if required for the backend infrastructure

The frontend can start independently, but real authentication, project management, and task management require a running TaskFlow API.

### 1. Clone the Frontend

```bash
git clone https://github.com/yarendmr/taskflow-web.git
cd taskflow-web
```

### 2. Install Dependencies

```bash
npm ci
```

On Windows PowerShell:

```powershell
npm.cmd ci
```

Using `npm ci` ensures dependencies are installed according to the committed package lockfile.

### 3. Configure and Start the Backend

Clone the backend repository separately:

```bash
git clone https://github.com/yarendmr/taskflow-api.git
```

Follow the backend repository's README to configure:

- Environment variables
- PostgreSQL
- Docker infrastructure
- Database migrations
- FastAPI application startup

The local frontend configuration expects the backend at:

```text
http://127.0.0.1:8001
```

Health check:

```text
http://127.0.0.1:8001/health
```

### 4. Start the Frontend

```bash
npm run dev
```

On Windows PowerShell:

```powershell
npm.cmd run dev
```

Open the URL displayed by Vite, normally:

```text
http://localhost:5173
```

## API Integration

The application uses a centralized API client implemented in:

```text
src/services/api.ts
```

The frontend communicates through the `/api/v1` prefix.

During local development, Vite proxies API requests to:

```text
http://127.0.0.1:8001
```

The development proxy is configured in `vite.config.ts`.

### Main API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/auth/register` | Register a user |
| POST | `/api/v1/auth/login` | Log in |
| GET | `/api/v1/users/me` | Retrieve profile |
| PATCH | `/api/v1/users/me` | Update profile |
| GET | `/api/v1/projects` | List projects |
| POST | `/api/v1/projects` | Create project |
| PATCH | `/api/v1/projects/{id}` | Update project |
| DELETE | `/api/v1/projects/{id}` | Delete project |
| GET | `/api/v1/projects/{id}/tasks` | List tasks |
| POST | `/api/v1/projects/{id}/tasks` | Create task |
| PATCH | `/api/v1/projects/{id}/tasks/{task_id}` | Update task |
| DELETE | `/api/v1/projects/{id}/tasks/{task_id}` | Delete task |
| GET | `/api/v1/projects/{id}/tasks/stats` | Task statistics |

## Authentication and Security

Authentication flow:

1. The user registers or signs in.
2. Credentials are sent to TaskFlow API.
3. The backend validates the credentials.
4. A JWT access token is returned after successful login.
5. Authenticated API requests include the token.
6. The backend validates the token and permissions.
7. The frontend clears the active session when authorization expires.

The current frontend stores its access token in `sessionStorage`.

This approach has known XSS-related risks because browser JavaScript can access the token.

Frontend route protection is a user interface mechanism and does not replace backend authorization.

Before public deployment, token storage, session lifetime, content security policies, and related security controls must be reviewed.

Backend secrets, database credentials, and JWT signing keys must never be placed in frontend source code or committed to GitHub.

## Available Routes

| Route | Description |
|---|---|
| `/login` | Login |
| `/register` | Registration |
| `/` | Dashboard |
| `/projects` | Project management |
| `/tasks` | Task management |
| `/profile` | User profile |

## Automated Testing

TaskFlow Web includes automated unit, component, service, integration-style, and browser tests.

### Test Frameworks

- Vitest
- React Testing Library
- jsdom
- Playwright
- axe-core

### Unit and Component Tests

Run:

```bash
npm run test
```

Current verified result:

```text
Test Files  8 passed (8)
Tests       32 passed (32)
```

Coverage includes:

- Registration and login requests
- API authentication headers
- Error responses
- Session expiration behavior
- Protected frontend routes
- Logout behavior
- Dashboard UI components
- Project and task list components
- Project CRUD API requests
- Task CRUD API requests
- Concurrency limiting
- Session reliability scenarios

### End-to-End Browser Tests

Install Chromium for Playwright:

```bash
npx playwright install chromium
```

Run browser tests:

```bash
npm run test:e2e
```

Current verified result:

```text
8 passed
```

Browser test scenarios cover:

- Login and dashboard navigation
- Project creation, updating, and deletion
- Task creation, completion, and deletion
- Smartphone layouts
- Tablet layouts
- Accessibility checks on selected screens
- Keyboard-based form interaction

The browser tests currently use mocked backend responses.

They exercise real browser interactions but do not replace integration tests against a running FastAPI and PostgreSQL environment.

### Test Status

Latest local quality checks:

| Check | Result |
|---|---|
| Vitest | 32 passed |
| Playwright | 8 passed |
| ESLint | Passed |
| TypeScript | Passed |
| Vite production build | Passed |
| Production dependency audit | 0 vulnerabilities reported |

**Total: 40 passing automated tests.**

These results describe the latest verified local checks, not a claim of complete test coverage.

## Code Quality

Run ESLint:

```bash
npm run lint
```

Create a production build:

```bash
npm run build
```

Preview the generated production build:

```bash
npm run preview
```

Check production dependencies for known high-severity vulnerabilities:

```bash
npm audit --omit=dev --audit-level=high
```

The audit covers production dependencies only, not development dependencies or the backend environment.

## Continuous Integration

The project includes a GitHub Actions workflow:

```text
.github/workflows/frontend-ci.yml
```

The workflow is configured to run on:

- Pushes to `main`
- Pull requests targeting `main`
- Manual workflow dispatch

CI includes two jobs.

### Code Quality

- Install dependencies with `npm ci`
- Run Vitest
- Run ESLint
- Build the frontend
- Audit production dependencies

### Browser Tests

- Install Playwright Chromium
- Run automated browser tests
- Upload test failure artifacts when needed

The workflow configuration has been added locally. Its successful execution on GitHub Actions must be verified after pushing it to GitHub.

## Deployment

TaskFlow Web generates production-ready static assets with:

```bash
npm run build
```

The output directory is:

```text
dist/
```

A production hosting environment must provide:

- HTTPS
- Static asset hosting
- SPA routing fallback
- Appropriate `/api` reverse proxy routing
- Access to the deployed TaskFlow API
- Secure backend configuration

The Vite development proxy is not a production reverse proxy.

A detailed preparation guide is available in:

[Deployment Guide](docs/deployment.md)

### Deployment Status

- Frontend development: Core features implemented
- Backend integration: Implemented locally
- Automated tests: Implemented and passing locally
- GitHub Actions: Configured; remote execution pending
- Production hosting: Not yet configured
- Public deployment: Not yet completed

## Remaining Work

- Verify GitHub Actions execution
- Review production security configuration
- Select hosting infrastructure
- Deploy the frontend and backend
- Configure production HTTPS and API routing
- Run acceptance tests against the deployed backend
- Review logging, backups, and operational monitoring
- Complete final deployment documentation

## Development Status

TaskFlow Web is under active development.

Core features, REST API integration, automated tests, session improvements, responsive layouts, accessibility checks, and CI configuration have been implemented.

The next milestone is public deployment and production-environment verification.

## Related Project

### TaskFlow API

Backend repository:

https://github.com/yarendmr/taskflow-api

The backend provides authentication, authorization, PostgreSQL persistence, project and task management, business logic, and REST API endpoints.
