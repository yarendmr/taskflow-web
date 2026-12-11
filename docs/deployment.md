
# TaskFlow Web - Deployment Guide

## Deployment Architecture

TaskFlow consists of two separate applications:

- TaskFlow Web: React, TypeScript and Vite
- TaskFlow API: Python, FastAPI and PostgreSQL

The recommended production architecture uses one public
HTTPS origin and a reverse proxy for API requests.

Example:

https://taskflow.example.com/
    -> TaskFlow Web static files

https://taskflow.example.com/api/v1/
    -> TaskFlow API

PostgreSQL must remain private and must not be directly
accessible from the public internet.

## Frontend Build

Install dependencies:

    npm ci

Run quality checks:

    npm run test
    npm run lint
    npm run build
    npm run test:e2e

The production frontend files are generated in:

    dist/

These files can be served by a static hosting platform
or a properly configured web server.

The Vite development server must not be used as a
production server.

## API Routing

The frontend calls API endpoints beginning with:

    /api/v1/

During local development, Vite proxies these requests
to the FastAPI backend.

For production, configure the hosting platform or
reverse proxy to forward /api requests to TaskFlow API.

Do not rely on the Vite development proxy in production.

The production proxy must preserve the expected API path.

## SPA Routing

TaskFlow Web uses React Router.

The hosting service must return index.html for frontend
routes such as:

    /login
    /register
    /projects
    /tasks
    /profile

However, API requests and static assets must not be
rewritten to index.html.

This is commonly called SPA history fallback.

## HTTPS and Security

Before making the application public:

1. Enable HTTPS with a valid TLS certificate.
2. Configure HTTP to HTTPS redirection.
3. Keep PostgreSQL on a private network.
4. Use strong backend environment secrets.
5. Never commit .env files or credentials.
6. Review JWT expiration and refresh requirements.
7. Review sessionStorage token risks, particularly XSS.
8. Configure security headers and a suitable CSP.
9. Review authentication rate limiting and authorization.
10. Configure backend logs, backups and recovery procedures.

Client-side route protection is not an authorization
boundary. Authorization must be enforced by TaskFlow API.

## Backend Preparation

The backend deployment must include:

- Production environment configuration
- PostgreSQL connectivity
- Database migrations
- Restricted database permissions
- Authentication and authorization
- Appropriate reverse proxy settings
- Health checks
- Logging and monitoring
- Backup and recovery procedures

Backend secrets must remain on the server.

## Environment Configuration

Do not place passwords, API secrets, JWT signing keys,
or PostgreSQL connection strings in frontend files.

Values embedded in a Vite frontend build are visible
to users. VITE_* variables must not contain secrets.

The current frontend uses relative /api/v1/ URLs.

If frontend and backend are hosted on separate origins,
the application will require a reviewed API base URL
strategy and appropriate CORS configuration.

## Continuous Integration

GitHub Actions checks:

- Vitest tests
- ESLint
- TypeScript and production build
- Production dependency audit
- Playwright browser tests

The browser tests currently use mocked API responses.
They do not replace a real backend integration test.

CI checks must pass before release.

## Release Checklist

[ ] CI checks pass
[ ] Production environment configured
[ ] Backend health check passes
[ ] Database migrations applied
[ ] HTTPS enabled
[ ] API reverse proxy works
[ ] Frontend SPA routes work after refresh
[ ] Login and logout tested with real backend
[ ] Project CRUD tested with real backend
[ ] Task CRUD tested with real backend
[ ] User profile update tested
[ ] Mobile layout inspected
[ ] Security headers reviewed
[ ] Logs and backups configured
[ ] Secrets verified as private
[ ] README and deployment documentation updated

## Deployment Status

Production hosting provider: Not selected

Production domain: Not selected

Public deployment: Not completed

This document prepares the project for deployment.
It does not indicate that TaskFlow is already live.
