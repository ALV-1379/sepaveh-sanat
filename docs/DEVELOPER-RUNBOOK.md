# Running Sepaveh Sanat

See [startup instructions](../README.md#local-and-server-startup). Use `docker compose ps` and `docker compose logs backend db nginx` to diagnose startup issues.

## Optional native Node workflow

Use Node.js 22.12 or newer, npm, and a running PostgreSQL instance with a disposable development database. The commands below use Bash or WSL. In PowerShell, set each environment variable with `$env:NAME = 'value'` instead of `export`.

In terminal 1, replace the database credentials and JWT secret with your local values.

```bash
npm ci
npm run generate -w backend
export DATABASE_URL='postgresql://sepaveh:YOUR_DB_PASSWORD@127.0.0.1:5432/sepaveh'
export JWT_SECRET='YOUR_SEPARATE_RANDOM_SECRET_AT_LEAST_32_CHARACTERS'
export APP_ORIGIN='http://localhost:5173'
export NODE_ENV=development
export DEMO_ADMIN_EMAIL='dev-admin@example.com'
export DEMO_ADMIN_PASSWORD='choose-a-private-local-password'
npm run migrate -w backend
npm run seed -w backend
npm run dev -w backend
```

In terminal 2, from the repository root:

```bash
npm run dev -w frontend -- --port 5173 --strictPort
```

Open [localhost:5173](http://localhost:5173/). Vite proxies `/api` to the backend on port 3000. If you change the frontend port, change `APP_ORIGIN` to the exact browser origin. If you change the backend port, set `API_PROXY` before starting Vite. A local PostgreSQL URL uses `127.0.0.1` and the database's published port. The Compose URL uses its internal hostname `db`.

## Checks before opening a pull request

```bash
npm ci
npm run generate -w backend
npm run lint
npm run format:check
npm test
npm run build
```

Use `npm run format` to apply Prettier. For database integration tests, set `DATABASE_URL` to a disposable test database and run `npm run migrate -w backend` before `npm test`. The database integration test skips if the variable is absent.

For the browser smoke test, run against a seeded disposable installation with Chromium available. Set `E2E_BASE_URL` to the site origin and set `E2E_EMAIL` and `E2E_PASSWORD` to the development admin credentials. Use `BROWSER_PATH` if Chromium is installed somewhere other than `/usr/bin/chromium`. Then run:

```bash
npm run test:e2e -w frontend
```

The browser test downloads the catalog and submits a sample quotation, then verifies the record in the admin inbox.
