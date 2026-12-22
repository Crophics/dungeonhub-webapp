# Deploying the web app

The production and staging workflows are skipped until the repository variable `DEPLOY_ENABLED` is `true`. They read every deploy target from this repository's settings and have no default.

## Before turning it on

Repository variables (Settings > Secrets and variables > Actions > Variables):

| Variable | Value |
| --- | --- |
| `VERCEL_SCOPE` | Slug of the Vercel team that owns the project |
| `STAGING_DOMAIN` | Staging host name, without `https://` |
| `SENTRY_ORG`, `SENTRY_PROJECT` | Only needed with `SENTRY_ISSUE_AUTH_TOKEN` |
| `DEPLOY_ENABLED` | `true`, set last |

Repository secrets: `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, `VERCEL_TOKEN`, `VERCEL_PROD_DEPLOYMENT_HOOK`, `TURSO_API_TOKEN`, `TURSO_PROD_DATABASE_NAME`. Optional: `SENTRY_ISSUE_AUTH_TOKEN`. The staging workflow expects a Turso database named `staging`.

Vercel project environment variables: `RAIDHUB_API_URL` (DungeonHub's own API; unset, it becomes `http://localhost:8000`), `DEPLOY_URL` (the public site address), `STAGING_DOMAIN`, `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, and the rest of `example.env`. Leave `APP_ENV` out: `local` makes the site use a file database. `NEXTAUTH_SECRET` and `RAIDHUB_CLIENT_SECRET` need new random values, not the ones in `example.env`.

The Bungie application needs its redirect URL set to `https://<domain>/api/auth/callback/bungie`.

## Deploying

A push to `main`, or a manual run of "Deploy to Production", deploys production. `main` still holds RaidHub's code, including its old workflows, until `dungeonhub` is merged into it. Do not add deploy secrets before that merge.
