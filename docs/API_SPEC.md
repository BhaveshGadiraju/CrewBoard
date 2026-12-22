# Planned application contracts

No application endpoint is live. Prefer typed Server Actions over a parallel REST API. Validate all route params, search params, form fields and uploads with strict Zod schemas on the server. Reject unknown fields, including actor, owner and role overrides. Use UUIDs, trimmed text with [database limits](DATABASE_SCHEMA.md), offset-aware ISO deadlines and distinct skill IDs. Derive the actor from verified Auth identity.

| Action | Input | Authorization and outcome |
| --- | --- | --- |
| signUp, signIn, signOut | email and password for first two, none for sign-out | Supabase Auth, generic confirmation and login errors |
| saveProfile | name, bio?, avatarPath?, skills, interests, HTTPS links | Self only, verify avatar ownership |
| createCommunity, requestJoin | name and slug, or slug only | Verified user creates group and admin atomically or requests pending membership |
| decideMembership | communityId, profileId, approve or suspend | Active admin only |
| createTask, editTask | communityId on creation or taskId on edit, title, description, category, kind, skillIds, deadline, reward? | Active member creates, active owner edits live work. Persist skill links atomically |
| saveInterest, apply | taskId plus saved boolean or optional message | Member saves privately or submits one pending application as non-owner |
| withdraw, decideApplication | taskId, additionally applicantId and accept/reject for decisions | Applicant withdraws or owner decides. Acceptance activates contributor and starts work |
| invite, respondToInvite, removeContributor | taskId plus profileId for owner actions or accept/decline for invitee | Owner manages roster. Validate active target and live task. Invitee alone may accept |
| postComment, postUpdate | taskId, body | Live team discussion or owner update |
| closeTask | taskId, completed or cancelled | Owner only. Freeze collaboration, resolve pending applications and revoke open invites atomically |
| markRead | notificationId | Recipient only, idempotent timestamp |
| prepareAttachment, finalizeAttachment | taskId, filename, size and type then upload ID | Owner only. Issue limited upload permission then verify bytes before linking |

New applications and decisions require open, unexpired work. First acceptance transitions to in_progress. Resolve remaining pending applications as rejected in that transaction. Use invitations to expand the team while in progress. Keep invitation and application states consistent by disallowing parallel pending entries for one person. Serialize decisions on the task row. Emit notifications in the same transaction. Return a conflict for stale decisions.

## Reads and errors

Server Components query the database with the user's token. Explore accepts communityId, optional q (1–100), category, skillId, kind, dueBefore and a validated (created_at,id) cursor. Return up to 20 visible results plus next cursor. Use parameterized full-text search. Scope detail, roster, profile and inbox projections separately.

Return either { ok: true, data } with minimal IDs or { ok: false, code, fields? }. Map invalid inputs to INVALID (400), missing identity to UNAUTHENTICATED (401), known forbidden actions to FORBIDDEN (403), absent or hidden rows to NOT_FOUND (404), races to CONFLICT (409), throttling to RATE_LIMITED (429) and unexpected failures to INTERNAL (500). Status numbers apply to HTTP handlers. Log a correlation ID and sanitized cause.

The planned GET /auth/callback handler exchanges a single-use code and redirects to a fixed internal path. Reject invalid codes without echoing them. Add no other HTTP routes until an external client needs them.
