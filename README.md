
# TaskFlow Web

A responsive, full-stack project and task management frontend built with React, TypeScript, and Vite.

TaskFlow Web provides a modern interface for managing projects, organizing tasks, tracking progress, and maintaining user profiles. It connects to the TaskFlow API, a FastAPI backend powered by PostgreSQL.

## Overview

TaskFlow is a full-stack project and task management application consisting of two independent repositories:

- **TaskFlow Web:** React-based frontend application.
- **TaskFlow API:** FastAPI-based backend application.

The frontend communicates with the backend through REST API endpoints. User authentication is handled using JSON Web Tokens (JWT).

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
| Styling | CSS3, responsive layouts |
| HTTP Communication | Fetch API |
| Authentication | JWT |
| Code Quality | ESLint |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| Backend Infrastructure | Docker Compose |

## Implemented Features

### Authentication

- User registration
- Login with email and password
- JWT-based authenticated API requests
- Protected frontend routes
- Logout functionality
- Authentication error handling
- Responsive login and registration screens

### Dashboard

- Authenticated user information
- Total project count
- Total task count
- Completed task count
- Project completion percentages
- Recently created tasks
- Data refresh functionality
- Loading, error, and empty states

Dashboard statistics are retrieved from the backend rather than generated from mock data.

### Project Management

- Create projects
- View all owned projects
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
- Edit task information
- Set task priority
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
- View user role and account status
- Update full name
- View account creation date

### Responsive Design

The interface is designed for:

- Desktop computers
- Tablets
- Smartphones

Responsive features include adaptive navigation, flexible layouts, mobile-friendly forms, responsive cards, and accessible interactive controls.

## Project Structure

```text
taskflow-web/
├── public/
├── src/
│   ├── app/
│   ├── assets/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppLayout.tsx
│   │   │   └── Sidebar.tsx
│   │   └── ui/
│   │       └── StatCard.tsx
│   ├── features/
│   │   ├── auth/
│   │   ├── projects/
│   │   │   └── ProjectList.tsx
│   │   └── tasks/
│   │       └── TaskList.tsx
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
│   │   └── profile.ts
│   ├── styles/
│   │   ├── auth.css
│   │   ├── dashboard.css
│   │   ├── projects.css
│   │   ├── tasks.css
│   │   ├── profile.css
│   │   └── sidebar.css
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── package-lock.json
├── vite.config.ts
└── README.md
```

## Getting Started

### Prerequisites

Make sure the following tools are installed:

- Node.js
- npm
- Git
- Docker Desktop (for running the backend with Docker)

The TaskFlow API must be running for authentication, project management, and task management to work.

### 1. Clone the Repository

```bash
git clone https://github.com/yarendmr/taskflow-web.git
cd taskflow-web
```

### 2. Install Dependencies

```bash
npm install
```

On Windows PowerShell, you can use:

```powershell
npm.cmd install
```

### 3. Start the Backend

Clone the backend repository separately:

```bash
git clone https://github.com/yarendmr/taskflow-api.git
```

Follow the setup instructions in the backend repository, including its environment configuration.

After configuring the backend, start it from the TaskFlow API directory:

```bash
docker compose up -d
```

The backend is expected to be accessible at:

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

Open the local URL displayed by Vite, normally:

```text
http://localhost:5173
```

## API Integration

The frontend uses the Fetch API to communicate with TaskFlow API.

During local development, Vite forwards requests beginning with `/api` to:

```text
http://127.0.0.1:8001
```

The proxy is configured in `vite.config.ts`.

### Main API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/auth/register` | User registration |
| POST | `/api/v1/auth/login` | User login |
| GET | `/api/v1/users/me` | Get current user |
| PATCH | `/api/v1/users/me` | Update current user |
| GET | `/api/v1/projects` | List projects |
| POST | `/api/v1/projects` | Create project |
| PATCH | `/api/v1/projects/{id}` | Update project |
| DELETE | `/api/v1/projects/{id}` | Delete project |
| GET | `/api/v1/projects/{id}/tasks` | List project tasks |
| POST | `/api/v1/projects/{id}/tasks` | Create task |
| PATCH | `/api/v1/projects/{id}/tasks/{task_id}` | Update task |
| DELETE | `/api/v1/projects/{id}/tasks/{task_id}` | Delete task |
| GET | `/api/v1/projects/{id}/tasks/stats` | Task statistics |

## Authentication Flow

1. The user registers or logs in.
2. The frontend sends credentials to the backend.
3. The backend validates the credentials.
4. A JWT access token is returned after successful login.
5. The frontend includes the token in authenticated API requests.
6. Protected pages require a local authenticated session.
7. The backend independently validates access tokens and permissions.

The current frontend stores the access token in `sessionStorage`.

**Security note:** Browser-accessible token storage has XSS-related risks. This approach is used in the current development version and should be reviewed before a production deployment. Client-side route protection does not replace backend authorization.

## Available Routes

| Route | Description |
|---|---|
| `/login` | Login |
| `/register` | Registration |
| `/` | Dashboard |
| `/projects` | Project management |
| `/tasks` | Task management |
| `/profile` | User profile |

## Code Quality

Run ESLint:

```bash
npm run lint
```

Create a production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

The build command runs TypeScript checks before generating production assets.

## Testing Status

The application has been manually checked for:

- Registration and login
- Protected navigation
- Project creation, editing, and deletion
- Task creation, editing, and deletion
- Task filtering and status updates
- User profile updates
- Responsive desktop, tablet, and mobile layouts

Automated frontend testing has not yet been implemented.

Vitest, React Testing Library, and further integration testing are planned.

## Future Improvements

- Automated unit and component tests
- End-to-end testing
- Improved authentication session handling
- Centralized API error handling
- More advanced loading and feedback states
- Dashboard performance improvements
- Accessibility improvements
- Production deployment configuration
- Live deployment

## Development Status

TaskFlow Web is under active development.

Core authentication, dashboard, project management, task management, and profile features have been implemented and connected to the TaskFlow API.

Further testing, security hardening, performance improvements, and deployment preparation are planned.

## Related Project

**TaskFlow API**

Backend repository:

https://github.com/yarendmr/taskflow-api

The backend provides authentication, authorization, PostgreSQL persistence, business logic, project and task management, and REST API endpoints.
