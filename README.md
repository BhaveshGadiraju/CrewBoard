# Crewboard

**Good people. Great things. Together.**

Crewboard helps people in a university, club or group ask for help, find work worth joining and finish it together. Members post requests, others apply, the owner picks a crew and the team talks in private until the work is done.

## Quick start

You need Node 24, npm 11 and Docker (running).

```sh
npm install
cp -n .env.example .env.local
npx supabase start
npm run demo
npm run dev
```

Copy `API_URL` and `PUBLISHABLE_KEY` from `npx supabase status -o json` into `.env.local` before `npm run dev`. Then open http://localhost:3000. `npm run demo` fills an empty local database with a fictional campus. Its accounts and password are in [scripts/demo.mjs](scripts/demo.mjs). Emails sent by the local stack appear at http://localhost:54324.

The public page works without any credentials.

## Where to begin

Read [agent instructions](AGENTS.md), [product goals](docs/PRD.md) and [architecture](docs/ARCHITECTURE.md) first, then the [roadmap](docs/ROADMAP.md) for what is done and what is next. The [design system](docs/DESIGN_SYSTEM.md) covers the UI. Review the [database model](docs/DATABASE_SCHEMA.md), [action contracts](docs/API_SPEC.md) and [security requirements](docs/SECURITY.md) together before changing access.

- app/ holds pages, layouts and Server Actions. (auth) is public, (platform) needs a session.
- components/ holds the form system, brand figures and domain UI.
- lib/ holds environment access, the session client, reads, validation and the action wrapper.
- supabase/ holds configuration, email templates, migrations and access tests.
- tests/ holds unit, race and browser tests. scripts/ holds local-only helpers.
