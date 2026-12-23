# Development guide

## Start locally

Use Node 24 and npm 11. From the repository root on a machine with npm registry access, run the following once. Skip the copy if .env.local already exists.

```sh
npm install
cp -n .env.example .env.local
npx playwright install chromium
npm run dev
```

Open http://localhost:3000. The public page works with no keys. Use npm ci for clean installs. Review npm audit before each release. On Windows, clone to a short path such as C:\dev, because Turbopack fails when full file paths pass 260 characters.

| Variable                      | When to set                                                                                               |
| ----------------------------- | --------------------------------------------------------------------------------------------------------- |
| NEXT_PUBLIC_APP_URL           | Local default http://localhost:3000. Set to the correct HTTPS origin for each deployment before building. |
| NEXT_PUBLIC_SUPABASE_URL      | Required for either database client. Use the API URL for the selected project.                            |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Required with the URL. Use the public anon key or public publishable key.                                 |
| SUPABASE_SERVICE_ROLE_KEY     | Leave empty for normal development. Only trusted administration may use the server-only accessor.         |

Configuration is parsed on use in lib/env. Restart after changing local variables. Public values are bundled at build time. Never paste CLI status output into issues.

## Database workflow

Install and start Docker. The Supabase CLI comes with npm install, so prefix its commands with npx. Run these against a disposable local development stack.

```sh
npx supabase start
npx supabase status
npm run db:reset
npm run test:db
npm run demo
```

The reset deletes local database contents, replays migrations and runs the empty seed. Skip the reset if local data must be preserved. Copy only the appropriate API values into .env.local. npm run demo needs an empty database. Every new function or policy needs allowed and refused cases in access.test.sql.

Create changes with `supabase migration new descriptive_name`. Review generated SQL, run a clean local replay and tests, then regenerate types with `npm run db:types`. Keep policies and grants in the same transaction as their tables. Never edit migrations already deployed.

For a hosted development project, create a separate Supabase project, verify its Postgres version matches config.toml, then run `supabase login`, `supabase link --project-ref YOUR_DEV_REF` and `supabase db push --dry-run`. Verify the target and pending migrations before using `supabase db push`. Set that project's URL and public key. Configure Auth site URL and custom SMTP and the two email templates in supabase/templates per environment. No bucket is needed until upload policies exist.

## Quality gates

| Command                               | Purpose                                                                           |
| ------------------------------------- | --------------------------------------------------------------------------------- |
| npm run dev                           | Next development server                                                           |
| npm run typecheck                     | Generate route types and check strict TypeScript                                  |
| npm run lint                          | Next Core Web Vitals and TypeScript rules                                         |
| npm run format / npm run format:check | Write or check Prettier formatting                                                |
| npm test                              | Vitest unit tests                                                                 |
| npm run test:db                       | Access tests as real client roles, needs the local stack                          |
| npm run test:integration              | Concurrent decisions, needs the local stack                                       |
| npm run test:e2e                      | Playwright and axe against a production build on port 3100, needs the local stack |
| npm run build / npm start             | Production build with Webpack and local production server                         |

Webpack avoids a Turbopack CSS worker port restriction in the initialization sandbox. A development server still needs permission to bind a port. Use Vitest for validators and transitions. Use React Testing Library with a jsdom test environment for interactive components. Test accessible names and outcomes. Use Playwright for public and signed-in journeys. Keep fixtures isolated from production.

## Collaboration

Initialize Git with `git init -b main` if needed. Check `git status --short` and verify .env.local is ignored before staging. Use a GitHub pull request from feat/short-name, fix/short-name or docs/short-name. Include rationale, checks, migration impact and screenshots for UI changes. Keep main releasable. Use Vercel previews with separate environment values. Never use production member data for previews.

Follow [AGENTS.md](../AGENTS.md). Keep route modules thin, colocate feature tests under tests/, use named domain types and prefer narrow database projections. Add dependencies only with a stated use. Review the [design system](DESIGN_SYSTEM.md) before adding primitives through shadcn. Inspect generated changes for token compatibility.
