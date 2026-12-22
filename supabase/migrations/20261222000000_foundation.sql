begin;

create type public.member_role as enum ('member', 'admin');
create type public.member_status as enum ('pending', 'active', 'suspended', 'left');
create type public.task_type as enum ('collaboration', 'request', 'volunteer', 'project');
create type public.task_status as enum ('open', 'in_progress', 'completed', 'cancelled');
create type public.application_status as enum ('pending', 'accepted', 'rejected', 'withdrawn');
create type public.contributor_status as enum ('invited', 'active', 'declined', 'removed', 'left');
create type public.event_kind as enum ('application', 'accepted', 'rejected', 'update', 'comment', 'invitation');

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null check (length(trim(name)) between 1 and 80),
  avatar_path text,
  bio text check (length(bio) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profile_links (
  profile_id uuid references public.profiles on delete cascade,
  url text check (length(url) <= 2048 and url like 'https://%'),
  created_at timestamptz not null default now(),
  primary key (profile_id, url)
);

create table public.communities (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9][a-z0-9-]{1,62}$'),
  name text not null check (length(trim(name)) between 1 and 120),
  kind text not null default 'university' check (kind in ('university','organization')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.community_members (
  community_id uuid references public.communities on delete cascade,
  profile_id uuid references public.profiles on delete cascade,
  role public.member_role not null default 'member',
  status public.member_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (community_id, profile_id)
);
create index members_by_profile on public.community_members (profile_id, status, community_id);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null,
  owner_id uuid not null,
  title text not null check (length(trim(title)) between 1 and 120),
  description text not null check (length(trim(description)) between 1 and 5000),
  category text not null check (length(trim(category)) between 1 and 60),
  kind public.task_type not null,
  reward text check (length(reward) <= 200),
  deadline timestamptz not null,
  status public.task_status not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (community_id, owner_id) references public.community_members on delete restrict,
  check (deadline > created_at)
);
create index tasks_feed on public.tasks (community_id, status, created_at desc, id desc);
create index tasks_owner on public.tasks (owner_id, community_id);
create index tasks_due on public.tasks (community_id, deadline) where status = 'open';
create index tasks_search on public.tasks using gin (to_tsvector('simple', title || ' ' || description));

create table public.skills (
  id uuid primary key default gen_random_uuid(),
  name text unique not null check (name = lower(trim(name)) and length(name) between 1 and 60),
  created_at timestamptz not null default now()
);

create table public.task_skills (
  task_id uuid references public.tasks on delete cascade,
  skill_id uuid references public.skills on delete restrict,
  created_at timestamptz not null default now(),
  primary key (task_id, skill_id)
);
create index tasks_by_skill on public.task_skills (skill_id, task_id);

create table public.profile_skills (
  profile_id uuid references public.profiles on delete cascade,
  skill_id uuid references public.skills on delete restrict,
  kind text check (kind in ('skill', 'interest')),
  created_at timestamptz not null default now(),
  primary key (profile_id, skill_id, kind)
);
create index profiles_by_skill on public.profile_skills (skill_id, profile_id);

create table public.task_interests (
  task_id uuid references public.tasks on delete cascade,
  profile_id uuid references public.profiles on delete cascade,
  created_at timestamptz not null default now(),
  primary key (task_id, profile_id)
);
create index interests_by_profile on public.task_interests (profile_id, created_at desc);

create table public.task_applications (
  task_id uuid references public.tasks on delete cascade,
  applicant_id uuid references public.profiles on delete cascade,
  message text check (length(message) <= 1000),
  status public.application_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (task_id, applicant_id)
);
create index applications_by_profile on public.task_applications (applicant_id, status);

create table public.task_contributors (
  task_id uuid references public.tasks on delete cascade,
  profile_id uuid references public.profiles on delete cascade,
  status public.contributor_status not null default 'invited',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (task_id, profile_id)
);
create index contributions_by_profile on public.task_contributors (profile_id, status);

create table public.task_comments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks on delete cascade,
  author_id uuid references public.profiles on delete set null,
  body text not null check (length(trim(body)) between 1 and 2000),
  kind text not null default 'comment' check (kind in ('comment', 'update')),
  created_at timestamptz not null default now()
);
create index discussion_order on public.task_comments (task_id, created_at, id);
create index comments_by_author on public.task_comments (author_id);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles on delete cascade,
  task_id uuid not null references public.tasks on delete cascade,
  kind public.event_kind not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index inbox on public.notifications (recipient_id, created_at desc);
create index notifications_by_task on public.notifications (task_id);

create table public.attachments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks on delete cascade,
  uploader_id uuid references public.profiles on delete set null,
  object_path text unique not null,
  media_type text not null check (media_type in ('image/png','image/jpeg','application/pdf')),
  size_bytes integer not null check (size_bytes between 1 and 10485760),
  created_at timestamptz not null default now()
);
create index attachments_by_task on public.attachments (task_id);
create index attachments_by_uploader on public.attachments (uploader_id);

-- Grant no application access until feature policies have isolation tests.
do $$
declare
  relation text;
begin
  foreach relation in array array[
    'profiles','profile_links','communities','community_members','tasks','skills','task_skills',
    'profile_skills','task_interests','task_applications','task_contributors','task_comments',
    'notifications','attachments'
  ] loop
    execute format('alter table public.%I enable row level security', relation);
    execute format('revoke all on table public.%I from public, anon, authenticated', relation);
  end loop;
end $$;

commit;
