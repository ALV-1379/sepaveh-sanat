# Sepaveh Sanat Naghsh Jahan

React corporate website and Express/PostgreSQL CMS in one JavaScript monorepo.

**User guides:** [English](docs/USER-GUIDE.en.md) · [فارسی](docs/USER-GUIDE.fa.md)

**Developer setup:** [Local runbook](docs/DEVELOPER-RUNBOOK.md)

**AI handoff:** [Complete project guide](docs/AI-HANDOFF.md) · [Frontend skill](docs/skills/frontend/SKILL.md) · [Backend skill](docs/skills/backend/SKILL.md)

| Directory         | Purpose                                                                  |
| ----------------- | ------------------------------------------------------------------------ |
| `frontend/`       | Vite, React Router, Tailwind, public site and two administration layouts |
| `backend/`        | REST API, authentication, CMS, local storage and analytics               |
| `backend/prisma/` | Data model, SQL migrations, first-admin bootstrap, sample content        |
| `infrastructure/` | Nginx proxy, static server and backup script                             |

## Local and server startup

Run `docker compose up` from the repository root with Docker Compose v2. No .env file is required. After source changes use `docker compose up --build`.

Open http://localhost:8080/ or http://SERVER-IP:8080/ for Persian, /en/ for English, /admin for content and /super-admin for system administration. Check /api/health for readiness.

The backend applies migrations and seeds company content. DEMO_ADMIN_EMAIL and DEMO_ADMIN_PASSWORD in docker-compose.yml initialize the first administrator only when no users exist. Changing these values later does not reset an account.

Anyone with repository access can read the credentials and JWT key. Replace them privately before exposing the service. Put HTTPS in front of port 8080, preserve the original Host header and set X-Forwarded-Proto to https. Restrict direct access to the port behind the proxy.

PostgreSQL and uploads persist in named volumes. Avoid docker compose down -v unless intentionally erasing data. Run `sh infrastructure/scripts/backup.sh ../backups` to save a database dump and upload archive.

## Implementation status

The initial implementation covers localized public content and forms, CMS draft editing and publishing, typed page sections, product and project detail fields, local media upload, fixed administrative roles, audit records and automatic page view counts. Views use a random per-tab session ID, exclude query strings and fragments, and respect Do Not Track and Global Privacy Control. Signed-in admin visits are excluded. Publication snapshots a CMS draft into a separate public value so editing a draft leaves the current published content intact.

Remaining items include public SSR or prerendering with HTTP 404 responses, Lighthouse target verification, configurable roles and granular permissions, system settings and backup management interfaces, reference-aware media deletion, advanced taxonomy and navigation management, and browser coverage across Windows and production. Production rollout requires actual content, HTTPS and a reviewed security and recovery configuration.

### CMS conventions and browser smoke test

Publish a `MENU` entry with slug `main` to replace the localized public navigation. Use an empty target for the home page and paths such as `products` for other links. A `BANNER` entry with slug `home` adds a notice to the matching home page. Site name, logo and accent color come from the `SETTINGS` entry with slug `site`.

For the browser smoke test, use a seeded disposable installation, supply its Super Admin credentials via `E2E_EMAIL` and `E2E_PASSWORD`, and set `E2E_BASE_URL` and `BROWSER_PATH` when needed. Run `npm run test:e2e -w frontend`. The test submits a sample quotation.

Docker builds behind an enterprise TLS proxy can mount their trusted CA as an optional BuildKit secret named `build_ca`. Pass it with `docker build --secret id=build_ca,src=/path/to/trusted-ca.crt ...` or declare it under each service's `build.secrets` in a local Compose overlay.
