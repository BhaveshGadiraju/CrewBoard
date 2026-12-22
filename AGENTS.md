# Working on Crewboard

1. Read [the PRD](docs/PRD.md) and [architecture](docs/ARCHITECTURE.md) before implementing a feature. Check its [roadmap phase](docs/ROADMAP.md).
2. Keep App Router entry points in app/, shared and domain UI in components/, environment and data utilities in lib/, and SQL in supabase/migrations/.
3. Use strict TypeScript. Narrow unknowns and avoid unchecked casts.
4. Keep components focused and reusable. Prefer Server Components and small client boundaries.
5. Write the smallest understandable implementation. Extract abstractions only when they solve a present problem.
6. Prefer straightforward functions and existing framework features.
7. Validate all external inputs with Zod on the server, including route params, query strings and uploads.
8. Enforce authorization on the server and through RLS. Read [security](docs/SECURITY.md) and the [schema](docs/DATABASE_SCHEMA.md) first. Test denials as real client roles.
9. Never expose secrets, commit credentials or pass service-role access to the browser.
10. Keep mock data in isolated tests. No fabricated production records, sessions or integrations.
11. Explain new dependencies and their cost before adding them. Use npm.
12. Inspect the working tree first. Preserve unrelated changes and avoid unrelated rewrites.
13. Test important logic and failure cases. Run lint, typecheck, unit tests and build. Run relevant browser and database tests. Report blocked checks.
14. Update affected docs, contracts and diagrams with architectural changes. Add forward migrations for deployed schemas.
15. Explain significant technical decisions, trade-offs and unresolved questions in the handoff.

Follow [development conventions](docs/DEVELOPMENT_GUIDE.md). The initial database deliberately denies client access. Open only the required operations with tested policies.
