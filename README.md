# portfolio

Wiki + resume site for Harry Thomas. Hosts latest resume PDF and shared user/CRM API endpoints.

## Quick start

```
pnpm install
cp .env.sample .env.local
pnpm run dev
```

See [AGENTS.md](./AGENTS.md) and [CONTRIBUTING.md](./CONTRIBUTING.md)

## Package manager

Use pnpm 11.24.0, pinned in `package.json`. Install it with
`npm install --global pnpm@11.24.0` if pnpm is not available.
Run `pnpm install --frozen-lockfile` after cloning. Commit `pnpm-lock.yaml`
when dependencies change; do not generate npm or Yarn lockfiles.

## Node.js runtime

Use Node.js 24 for local development, validation, and deployment.
The runtime is declared in `package.json` and `.nvmrc`.

## User registrations

The pages build without a database. For `POST /api/user`, set `DATABASE_URL`
in `.env.local` to a local PostgreSQL database and run `pnpm db:migrate`.
Leave `DISCORD_WEBHOOK_URL` unset to disable registration notifications.

Run `pnpm db:generate` after schema changes and commit the generated files in
`drizzle/`. The production Vercel build applies migrations through
`DATABASE_URL_UNPOOLED`. Runtime queries use the pooled `DATABASE_URL`.
Preview deployments share the production database and skip migrations.

CI tests the built API with a disposable PostgreSQL service. To repeat the test
locally, start the built app on port 3000 with a disposable database and Discord
disabled. Export the same local `DATABASE_URL` in a second terminal and run
`node --test tests/user-api.integration.mjs`.

Vercel Web Analytics and Speed Insights load in the root layout.
