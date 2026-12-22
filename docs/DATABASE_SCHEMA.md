# Database and access model

[Foundation migration](../supabase/migrations/20261222000000_foundation.sql) is the executable definition. All 14 tables have RLS enabled and no client grants or policies. The access matrix below is the target for subsequent migrations. Each table has created_at (timestamptz, default now). Mutable rows marked * also have updated_at, initially now. Set it in the same database operation as each change. IDs are generated UUIDs except the Auth identity. Parenthesized pairs or triples are composite primary keys. A question mark marks nullable data.

## Relationships and constraints

| Table | Key and references | Other columns and checks |
| --- | --- | --- |
| profiles * | id → auth.users.id | name 1–80, avatar_path?, bio? ≤500 |
| profile_links | (profile_id → profiles, url) | HTTPS URL ≤2048 |
| communities * | id | unique lowercase slug 2–63, name 1–120, kind university or organization |
| community_members * | (community_id → communities, profile_id → profiles) | role member/admin, status pending/active/suspended/left |
| tasks * | id, (community_id, owner_id) → community_members | title 1–120, description 1–5000, category 1–60, kind collaboration/request/volunteer/project, reward? ≤200, deadline after creation, status open/in_progress/completed/cancelled |
| skills | id | unique trimmed lowercase name 1–60 |
| task_skills | (task_id → tasks, skill_id → skills) | required skills |
| profile_skills | (profile_id → profiles, skill_id → skills, kind) | kind skill or interest |
| task_interests | (task_id → tasks, profile_id → profiles) | private saved tasks |
| task_applications * | (task_id → tasks, applicant_id → profiles) | message? ≤1000, status pending/accepted/rejected/withdrawn |
| task_contributors * | (task_id → tasks, profile_id → profiles) | status invited/active/declined/removed/left |
| task_comments | id, task_id → tasks, author_id? → profiles | body 1–2000, kind comment/update |
| notifications | id, recipient_id → profiles, task_id → tasks | kind application/accepted/rejected/update/comment/invitation, read_at? timestamptz |
| attachments | id, task_id → tasks, uploader_id? → profiles | unique object_path, media_type JPEG/PNG/PDF, size_bytes 1–10485760 |

One membership row per person per community. Task visibility derives from community_id. Membership existence does not establish active status. A task can have multiple contributors. Derive work history from owned tasks and active contributions to completed tasks. Derive activity from task events and visible updates.

## Deletion and indexes

Foreign keys cascade except for ownership, referenced skills and author/uploader attribution. Ownership restricts deleting a membership, including through profile or community deletion. Transfer or explicitly retire owned work first. Suspend or leave via status. Referenced skills require unlinking first. Removing a profile clears author/uploader IDs on retained content. Delete Storage objects separately through Storage APIs before removing metadata.

Primary and unique keys provide exact lookups. Reverse indexes cover membership by profile/status, both skill joins, interests by profile/time, applications and contributions by person/status, comments by author, attachments by task and uploader, and notifications by task. Feed uses community/status/created_at/id with descending time and ID. Other indexes cover owner/community, upcoming open deadlines, simple GIN title/description search, chronological task discussion and recipient/time inbox. Add category/type indexes only after measuring.

## Planned authenticated policies

Start with no anonymous grants. For every task-derived row resolve the parent and require an active membership for (task.community_id, auth.uid()) on every read and write. Check both old and new rows on updates. Use column grants for editable fields. Never trust actor IDs supplied in a form.

| Resource | Read | Write |
| --- | --- | --- |
| Profiles, links and tags | Self or an active peer sharing a community. Limit returned affiliations and history to shared communities | Self only, identity immutable |
| Communities and membership | Own membership, active peers in that community, admins reviewing their pending queue | Atomic create with creator as admin. Join by slug creates only own pending row. Only active admins decide requests. Prevent self-promotion and removal of last admin |
| Tasks and task skills | Members of that community | Insert as self in open state. Active owner alone edits content, skills or closes. Freeze owner and community |
| Skills and interests | Authenticated skill catalog, own bookmarks only | Curated catalog, self bookmarks |
| Applications | Applicant or task owner | Active non-owner applies as self to open unexpired task with pending status. Applicant withdraws pending only. Owner decides pending only |
| Contributors | Team sees roster. Invitees see their own row | Owner invites active members or removes contributors. Only invitee responds. Only accepted application or invitation activates a member |
| Comments and updates | Owner or active contributor | Same, author must be self, task must be live. Owner alone posts updates |
| Notifications | Recipient only with continued task access | Trusted event writer inserts. Recipient can only set read_at |
| Attachments | Parent task visibility | Owner only with uploader equal to actor, matching private Storage checks |

Avoid recursive membership policies. Start with self membership reads. Use a narrowly scoped private helper for peer checks if needed. For multi-row changes lock the task and affected memberships, recheck state and use one transaction. Prefer invoker functions. Where elevated privileges are essential, fix search_path, qualify all objects, revoke public execution and explicitly authorize each transition. Test as actual client roles.
