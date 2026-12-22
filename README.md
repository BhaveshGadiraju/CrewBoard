# Crewboard

**Good people. Great things. Together.**

Crewboard helps university communities post requests, discover projects and collaborate. This repository contains the foundation and a public introduction. Authentication, membership and task workflows are planned. The initial database migration denies all client access.

## Quick start

Use Node 24 and npm. Run from the repository root with registry access.

```sh
npm install
cp -n .env.example .env.local
npm run dev
```

Visit http://localhost:3000. The introduction needs no backend credentials. See the [development guide](docs/DEVELOPMENT_GUIDE.md) for environment setup, the first lockfile, database replay and verification.

## Where to begin

Read [agent instructions](AGENTS.md), [product goals](docs/PRD.md) and [architecture](docs/ARCHITECTURE.md) first. Check the [roadmap](docs/ROADMAP.md) for the next milestone. Follow the [design system](docs/DESIGN_SYSTEM.md) for routes and UI. Review the [database model](docs/DATABASE_SCHEMA.md), [action contracts](docs/API_SPEC.md) and [security requirements](docs/SECURITY.md) together before enabling access.

- app/ contains the public page, root layout, Tailwind tokens and future auth and platform route groups.
- components/ holds reusable UI and domain folders. lib/ contains environment access, Supabase client factories, validation and utilities.
- supabase/ holds local configuration, migrations, seed and database tests.
- tests/ contains Vitest and Playwright suites. docs/ records product and engineering decisions.

The next feature is verified authentication with profile ownership tests. Finish the foundation checks in the development guide first.
