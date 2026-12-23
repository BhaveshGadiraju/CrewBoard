-- Opens the product to signed-in members.
-- Reads: narrow SELECT grants filtered by RLS.
-- Writes: only through the functions below. Clients hold no table write privileges.
begin;

-- Columns and tables ---------------------------------------------------------

alter table public.profiles add column headline text check (length(headline) <= 100);

alter table public.communities
  add column description text check (length(description) <= 500),
  add column listed boolean not null default false;

alter table public.tasks
  add column contributors_needed smallint not null default 1 check (contributors_needed between 1 and 20),
  add column commitment text check (length(commitment) <= 60),
  add constraint tasks_community_id_fkey foreign key (community_id)
    references public.communities on delete restrict;

alter table public.notifications
  alter column task_id drop not null,
  add column community_id uuid references public.communities on delete cascade,
  add column actor_id uuid references public.profiles on delete set null,
  add constraint notification_subject check (num_nonnulls(task_id, community_id) = 1);
create index notifications_by_community on public.notifications (community_id);
create index notifications_by_actor on public.notifications (actor_id);
create index inbox_unread on public.notifications (recipient_id) where read_at is null;

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks on delete cascade,
  reporter_id uuid references public.profiles on delete set null,
  reason text not null check (length(trim(reason)) between 1 and 1000),
  status text not null default 'open' check (status in ('open', 'dismissed', 'removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (task_id, reporter_id)
);
create index reports_by_reporter on public.reports (reporter_id);
alter table public.reports enable row level security;
revoke all on table public.reports from public, anon, authenticated;

insert into public.skills (name) values
  ('accounting'), ('animation'), ('back-end development'), ('community outreach'), ('copywriting'),
  ('data analysis'), ('data visualization'), ('editing'), ('event planning'), ('film'),
  ('front-end development'), ('fundraising'), ('graphic design'), ('hardware'), ('illustration'),
  ('interviewing'), ('machine learning'), ('marketing'), ('mobile development'), ('music production'),
  ('photography'), ('presentation design'), ('product management'), ('public speaking'), ('research'),
  ('social media'), ('sound design'), ('statistics'), ('teaching'), ('translation'),
  ('ui design'), ('user research'), ('video editing'), ('web design'), ('writing')
on conflict (name) do nothing;

-- Private helpers ------------------------------------------------------------
-- Definer rights keep membership policies from recursing into themselves.

create schema private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create table private.rate_events (
  actor_id uuid not null,
  action text not null,
  created_at timestamptz not null default now()
);
create index rate_events_lookup on private.rate_events (actor_id, action, created_at);

create function private.fail(code text, reason text) returns void
language plpgsql immutable set search_path = '' as $$
begin
  raise exception using errcode = 'P0001', message = code, detail = reason;
end $$;

create function private.is_member(community uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.community_members m
    where m.community_id = community and m.profile_id = (select auth.uid()) and m.status = 'active'
  );
$$;

create function private.is_admin(community uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.community_members m
    where m.community_id = community and m.profile_id = (select auth.uid())
      and m.status = 'active' and m.role = 'admin'
  );
$$;

-- Active members see each other. Admins also see people in their join queue.
create function private.can_see_profile(person uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select person = (select auth.uid()) or exists (
    select 1
    from public.community_members me
    join public.community_members them using (community_id)
    where me.profile_id = (select auth.uid()) and me.status = 'active'
      and them.profile_id = person
      and (them.status = 'active' or (me.role = 'admin' and them.status in ('pending', 'suspended')))
  );
$$;

create function private.can_see_task(task uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.tasks t where t.id = task and private.is_member(t.community_id)
  );
$$;

create function private.owns_task(task uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.tasks t
    where t.id = task and t.owner_id = (select auth.uid()) and private.is_member(t.community_id)
  );
$$;

create function private.on_team(task uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.owns_task(task) or exists (
    select 1 from public.task_contributors c
    where c.task_id = task and c.profile_id = (select auth.uid()) and c.status = 'active'
      and private.can_see_task(task)
  );
$$;

create function private.team_size(task uuid) returns integer
language sql stable security definer set search_path = '' as $$
  select case when private.can_see_task(task) then (
    select count(*)::integer from public.task_contributors c
    where c.task_id = task and c.status = 'active'
  ) end;
$$;

revoke all on all functions in schema private from public;
grant execute on function private.is_member, private.is_admin, private.can_see_profile,
  private.can_see_task, private.owns_task, private.on_team, private.team_size to authenticated;

-- Internal only from here: never granted to client roles.

create function private.actor() returns uuid
language plpgsql stable set search_path = '' as $$
declare
  me uuid := auth.uid();
begin
  if me is null then perform private.fail('UNAUTHENTICATED', 'Sign in to continue.'); end if;
  return me;
end $$;

create function private.throttle(what text, most integer, span interval) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := private.actor();
begin
  -- Serialize per person and action so parallel calls cannot slip past the count.
  perform pg_advisory_xact_lock(hashtextextended(me::text || what, 0));
  delete from private.rate_events e
    where e.actor_id = me and e.action = what and e.created_at < now() - span;
  if (select count(*) from private.rate_events e where e.actor_id = me and e.action = what) >= most then
    perform private.fail('RATE_LIMITED', 'That''s a lot at once. Wait a little, then try again.');
  end if;
  insert into private.rate_events (actor_id, action) values (me, what);
end $$;

-- Locks the task and confirms the actor is still an active member of its community.
create function private.lock_task(task uuid, owner_only boolean) returns public.tasks
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := private.actor();
  found_task public.tasks;
begin
  select * into found_task from public.tasks t where t.id = task for update;
  if found_task.id is null or not private.is_member(found_task.community_id) then
    perform private.fail('NOT_FOUND', 'This request isn''t available.');
  end if;
  if owner_only and found_task.owner_id <> me then
    perform private.fail('FORBIDDEN', 'Only the person who posted this can do that.');
  end if;
  return found_task;
end $$;

create function private.require_live(task public.tasks) returns void
language plpgsql set search_path = '' as $$
begin
  if task.status not in ('open', 'in_progress') then
    perform private.fail('CONFLICT', 'This request is already closed.');
  end if;
end $$;

create function private.notify_task(person uuid, task uuid, event public.event_kind) returns void
language sql security definer set search_path = '' as $$
  insert into public.notifications (recipient_id, task_id, kind, actor_id)
  select person, task, event, auth.uid() where person is distinct from auth.uid();
$$;

create function private.start_if_ready(task uuid, force boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare
  t public.tasks;
  crew integer;
  person uuid;
begin
  select * into t from public.tasks where id = task;
  select count(*) into crew from public.task_contributors where task_id = task and status = 'active';
  if t.status <> 'open' or not (crew >= t.contributors_needed or (force and crew > 0)) then return; end if;
  update public.tasks set status = 'in_progress', updated_at = now() where id = task;
  for person in
    update public.task_applications set status = 'rejected', updated_at = now()
    where task_id = task and status = 'pending' returning applicant_id
  loop
    perform private.notify_task(person, task, 'rejected');
  end loop;
end $$;

revoke all on function private.fail, private.actor, private.throttle, private.lock_task,
  private.require_live, private.notify_task, private.start_if_ready from public;

-- Read policies --------------------------------------------------------------

grant select on public.profiles, public.profile_links, public.profile_skills, public.skills,
  public.communities, public.community_members, public.tasks, public.task_skills,
  public.task_interests, public.task_applications, public.task_contributors,
  public.task_comments, public.notifications to authenticated;
-- reporter_id stays unreadable, so admins cannot look up who reported.
grant select (id, task_id, reason, status, created_at) on public.reports to authenticated;

create policy "self and peers" on public.profiles for select to authenticated
  using (private.can_see_profile(id));
create policy "self and peers" on public.profile_links for select to authenticated
  using (private.can_see_profile(profile_id));
create policy "self and peers" on public.profile_skills for select to authenticated
  using (private.can_see_profile(profile_id));
create policy "catalog" on public.skills for select to authenticated using (true);

create policy "active members" on public.communities for select to authenticated
  using (private.is_member(id));
create policy "self, peers and admins" on public.community_members for select to authenticated
  using (
    profile_id = (select auth.uid())
    or (status = 'active' and private.is_member(community_id))
    or private.is_admin(community_id)
  );

create policy "active members" on public.tasks for select to authenticated
  using (private.is_member(community_id));
create policy "task visible" on public.task_skills for select to authenticated
  using (private.can_see_task(task_id));
create policy "own bookmarks" on public.task_interests for select to authenticated
  using (profile_id = (select auth.uid()) and private.can_see_task(task_id));
create policy "applicant or owner" on public.task_applications for select to authenticated
  using (
    (applicant_id = (select auth.uid()) and private.can_see_task(task_id))
    or private.owns_task(task_id)
  );
create policy "team, or own row" on public.task_contributors for select to authenticated
  using (
    (profile_id = (select auth.uid()) and private.can_see_task(task_id))
    or private.owns_task(task_id)
    or (status = 'active' and private.on_team(task_id))
  );
create policy "team only" on public.task_comments for select to authenticated
  using (private.on_team(task_id));
create policy "recipient with access" on public.notifications for select to authenticated
  using (
    recipient_id = (select auth.uid())
    and (private.can_see_task(task_id) or private.is_member(community_id))
  );
create policy "reporter or admin" on public.reports for select to authenticated
  using (
    reporter_id = (select auth.uid())
    or exists (
      select 1 from public.tasks t where t.id = task_id and private.is_admin(t.community_id)
    )
  );

-- Read functions -------------------------------------------------------------

-- Runs with the caller's rights, so RLS decides which tasks appear.
create function public.explore_tasks(
  p_community uuid default null, p_q text default null, p_category text default null,
  p_skill uuid default null, p_kind public.task_type default null,
  p_due_before timestamptz default null, p_status public.task_status default 'open',
  p_sort text default 'newest', p_after timestamptz default null, p_after_id uuid default null,
  p_matched boolean default false, p_limit integer default 20
) returns table (
  id uuid, title text, description text, category text, kind public.task_type,
  status public.task_status, deadline timestamptz, created_at timestamptz, reward text,
  commitment text, contributors_needed smallint, team_size integer, owner_id uuid, owner_name text,
  community_name text, community_slug text, skills text[], matches integer, saved boolean
)
language sql stable security invoker set search_path = '' as $$
  select t.id, t.title, t.description, t.category, t.kind, t.status, t.deadline, t.created_at,
    t.reward, t.commitment, t.contributors_needed, private.team_size(t.id), t.owner_id, p.name,
    c.name, c.slug, coalesce(s.names, '{}'), case when t.owner_id = (select auth.uid()) then 0 else coalesce(s.matches, 0) end,
    exists (select 1 from public.task_interests i where i.task_id = t.id)
  from public.tasks t
  join public.communities c on c.id = t.community_id
  left join public.profiles p on p.id = t.owner_id
  left join lateral (
    select array_agg(k.name order by k.name) as names,
      (count(*) filter (where exists (
        select 1 from public.profile_skills mine
        where mine.skill_id = k.id and mine.profile_id = (select auth.uid())
      )))::integer as matches
    from public.task_skills ts join public.skills k on k.id = ts.skill_id
    where ts.task_id = t.id
  ) s on true
  where (p_community is null or t.community_id = p_community)
    and t.status = p_status
    and (p_status <> 'open' or t.deadline > now())
    and (p_category is null or t.category = p_category)
    and (p_kind is null or t.kind = p_kind)
    and (p_due_before is null or t.deadline <= p_due_before)
    and (p_skill is null or exists (
      select 1 from public.task_skills f where f.task_id = t.id and f.skill_id = p_skill
    ))
    and (p_q is null
      or to_tsvector('simple', t.title || ' ' || t.description) @@ websearch_to_tsquery('simple', p_q))
    and (not p_matched or (s.matches > 0 and t.owner_id <> (select auth.uid())))
    and (p_after is null or p_after_id is null or case when p_sort = 'deadline'
      then (t.deadline, t.id) > (p_after, p_after_id)
      else (t.created_at, t.id) < (p_after, p_after_id) end)
  order by
    case when p_sort = 'deadline' then t.deadline end asc,
    case when p_sort = 'deadline' then t.id end asc,
    t.created_at desc, t.id desc
  limit least(greatest(p_limit, 1), 50);
$$;

-- Signed-in people can find listed groups, or preview one whose link they were given.
create function public.find_communities(p_slug text default null) returns table (
  id uuid, slug text, name text, kind text, description text, member_count integer,
  my_status public.member_status, my_role public.member_role
)
language sql stable security definer set search_path = '' as $$
  select c.id, c.slug, c.name, c.kind, c.description,
    (select count(*)::integer from public.community_members m
      where m.community_id = c.id and m.status = 'active'),
    mine.status, mine.role
  from public.communities c
  left join public.community_members mine
    on mine.community_id = c.id and mine.profile_id = (select auth.uid())
  where (select auth.uid()) is not null
    and case when p_slug is null then c.listed or mine.status in ('active', 'pending')
      else c.slug = lower(p_slug) end
  order by c.name
  limit 100;
$$;

-- Finished work, limited to communities the viewer belongs to.
create function public.profile_history(p_profile uuid) returns table (
  id uuid, title text, category text, community_name text, was_owner boolean, finished_at timestamptz
)
language sql stable security definer set search_path = '' as $$
  select t.id, t.title, t.category, c.name, t.owner_id = p_profile, t.updated_at
  from public.tasks t join public.communities c on c.id = t.community_id
  where t.status = 'completed' and private.can_see_profile(p_profile)
    and private.is_member(t.community_id)
    and (t.owner_id = p_profile or exists (
      select 1 from public.task_contributors k
      where k.task_id = t.id and k.profile_id = p_profile and k.status = 'active'
    ))
  order by t.updated_at desc limit 50;
$$;

-- Write functions ------------------------------------------------------------

create function public.save_profile(
  p_name text, p_headline text, p_bio text, p_skills uuid[], p_interests uuid[], p_links text[]
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := private.actor();
begin
  if cardinality(p_skills) > 20 or cardinality(p_interests) > 20 or cardinality(p_links) > 5 then
    perform private.fail('INVALID', 'Choose up to 20 skills, 20 interests and 5 links.');
  end if;
  insert into public.profiles (id, name, headline, bio)
  values (me, trim(p_name), nullif(trim(p_headline), ''), nullif(trim(p_bio), ''))
  on conflict (id) do update set name = excluded.name, headline = excluded.headline,
    bio = excluded.bio, updated_at = now();
  delete from public.profile_skills where profile_id = me;
  insert into public.profile_skills (profile_id, skill_id, kind)
    select me, x, 'skill' from (select distinct unnest(p_skills) x) a
    union all select me, x, 'interest' from (select distinct unnest(p_interests) x) b;
  delete from public.profile_links where profile_id = me;
  insert into public.profile_links (profile_id, url) select distinct me, unnest(p_links);
  return me;
end $$;

create function public.create_community(
  p_name text, p_slug text, p_kind text, p_description text, p_listed boolean
) returns text
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := private.actor();
  made uuid;
begin
  perform private.throttle('create_community', 5, interval '1 day');
  insert into public.communities (name, slug, kind, description, listed)
    values (trim(p_name), p_slug, p_kind, nullif(trim(p_description), ''), p_listed)
    on conflict (slug) do nothing returning id into made;
  if made is null then perform private.fail('CONFLICT', 'That web address is taken. Try another.'); end if;
  insert into public.community_members (community_id, profile_id, role, status)
    values (made, me, 'admin', 'active');
  return p_slug;
end $$;

create function public.request_join(p_slug text) returns public.member_status
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := private.actor();
  target uuid;
  current_status public.member_status;
begin
  perform private.throttle('request_join', 20, interval '1 hour');
  select id into target from public.communities where slug = p_slug;
  if target is null then perform private.fail('NOT_FOUND', 'We couldn''t find that community.'); end if;
  insert into public.community_members (community_id, profile_id) values (target, me)
    on conflict (community_id, profile_id) do nothing;
  select status into current_status from public.community_members
    where community_id = target and profile_id = me for update;
  if current_status = 'suspended' then
    perform private.fail('FORBIDDEN', 'You can''t join this community right now.');
  elsif current_status = 'active' then
    return current_status;
  end if;
  update public.community_members set status = 'pending', role = 'member', updated_at = now()
    where community_id = target and profile_id = me;
  delete from public.notifications
    where community_id = target and actor_id = me and kind = 'join_request';
  insert into public.notifications (recipient_id, community_id, kind, actor_id)
    select profile_id, target, 'join_request', me from public.community_members
    where community_id = target and role = 'admin' and status = 'active';
  return 'pending';
end $$;

-- Ends a person's part in every live task of a community they are losing access to.
create function private.release_member(community uuid, person uuid) returns void
language sql security definer set search_path = '' as $$
  update public.task_applications a set status = 'withdrawn', updated_at = now()
    from public.tasks t where t.id = a.task_id and t.community_id = community
    and a.applicant_id = person and a.status = 'pending';
  update public.task_contributors c set status = 'left', updated_at = now()
    from public.tasks t where t.id = c.task_id and t.community_id = community
    and t.status in ('open', 'in_progress') and c.profile_id = person
    and c.status in ('active', 'invited');
$$;
revoke all on function private.release_member from public;

create function public.decide_membership(p_community uuid, p_profile uuid, p_decision text)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := private.actor();
  target public.community_members;
begin
  -- Locking the community serializes admin changes, protecting the last admin.
  perform 1 from public.communities where id = p_community for update;
  if not private.is_member(p_community) then
    perform private.fail('NOT_FOUND', 'We couldn''t find that community.');
  elsif not private.is_admin(p_community) then
    perform private.fail('FORBIDDEN', 'Only community admins can do that.');
  end if;
  select * into target from public.community_members
    where community_id = p_community and profile_id = p_profile for update;
  if target.profile_id is null then perform private.fail('NOT_FOUND', 'That person isn''t here.'); end if;

  if p_decision = 'approve' and target.status in ('pending', 'suspended') then
    update public.community_members set status = 'active', updated_at = now()
      where community_id = p_community and profile_id = p_profile;
    insert into public.notifications (recipient_id, community_id, kind, actor_id)
      values (p_profile, p_community, 'join_approved', me);
  elsif p_decision = 'decline' and target.status = 'pending' then
    update public.community_members set status = 'left', updated_at = now()
      where community_id = p_community and profile_id = p_profile;
  elsif p_decision = 'promote' and target.status = 'active' then
    update public.community_members set role = 'admin', updated_at = now()
      where community_id = p_community and profile_id = p_profile;
  elsif p_decision in ('demote', 'suspend') and target.status = 'active' then
    if target.role = 'admin' and not exists (
      select 1 from public.community_members where community_id = p_community
        and role = 'admin' and status = 'active' and profile_id <> p_profile
    ) then
      perform private.fail('CONFLICT', 'A community needs at least one admin.');
    end if;
    update public.community_members set role = 'member', updated_at = now(),
      status = case when p_decision = 'suspend' then 'suspended'::public.member_status else status end
      where community_id = p_community and profile_id = p_profile;
    if p_decision = 'suspend' then perform private.release_member(p_community, p_profile); end if;
  else
    perform private.fail('CONFLICT', 'Something changed. Refresh and try again.');
  end if;
end $$;

create function public.leave_community(p_community uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := private.actor();
begin
  perform 1 from public.communities where id = p_community for update;
  if not private.is_member(p_community) then
    perform private.fail('NOT_FOUND', 'We couldn''t find that community.');
  end if;
  if exists (select 1 from public.tasks where community_id = p_community and owner_id = me
    and status in ('open', 'in_progress')) then
    perform private.fail('CONFLICT', 'Close the requests you posted here before you leave.');
  end if;
  if private.is_admin(p_community) and not exists (
    select 1 from public.community_members where community_id = p_community
      and role = 'admin' and status = 'active' and profile_id <> me
  ) then
    perform private.fail('CONFLICT', 'Make someone else an admin before you leave.');
  end if;
  perform private.release_member(p_community, me);
  update public.community_members set status = 'left', role = 'member', updated_at = now()
    where community_id = p_community and profile_id = me;
end $$;

create function public.save_task(
  p_community uuid, p_title text, p_description text, p_category text, p_kind public.task_type,
  p_deadline timestamptz, p_reward text, p_commitment text, p_needed integer, p_skills uuid[],
  p_task uuid default null
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := private.actor();
  t public.tasks;
  target uuid := p_task;
begin
  if cardinality(p_skills) > 10 then perform private.fail('INVALID', 'Choose up to 10 skills.'); end if;
  if p_task is null then
    if not private.is_member(p_community) then
      perform private.fail('FORBIDDEN', 'Join this community before posting in it.');
    end if;
    if p_deadline <= now() then perform private.fail('INVALID', 'Choose a deadline in the future.'); end if;
    perform private.throttle('create_task', 20, interval '1 day');
    insert into public.tasks (community_id, owner_id, title, description, category, kind, deadline,
      reward, commitment, contributors_needed)
    values (p_community, me, trim(p_title), trim(p_description), trim(p_category), p_kind, p_deadline,
      nullif(trim(p_reward), ''), nullif(trim(p_commitment), ''), p_needed)
    returning id into target;
  else
    t := private.lock_task(p_task, true);
    perform private.require_live(t);
    if p_deadline <> t.deadline and p_deadline <= now() then
      perform private.fail('INVALID', 'Choose a deadline in the future.');
    end if;
    update public.tasks set title = trim(p_title), description = trim(p_description),
      category = trim(p_category), kind = p_kind, deadline = p_deadline,
      reward = nullif(trim(p_reward), ''), commitment = nullif(trim(p_commitment), ''),
      contributors_needed = p_needed, updated_at = now() where id = p_task;
    delete from public.task_skills where task_id = p_task;
  end if;
  insert into public.task_skills (task_id, skill_id) select distinct target, unnest(p_skills);
  if p_task is not null then perform private.start_if_ready(p_task, false); end if;
  return target;
end $$;

create function public.start_task(p_task uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  t public.tasks := private.lock_task(p_task, true);
begin
  if t.status <> 'open' then perform private.fail('CONFLICT', 'This request has already started.'); end if;
  if private.team_size(p_task) = 0 then
    perform private.fail('CONFLICT', 'Add at least one person before you start.');
  end if;
  perform private.start_if_ready(p_task, true);
end $$;

-- Shared by owners closing their work and admins removing reported work.
create function private.finish_task(task uuid, outcome public.task_status) returns void
language plpgsql security definer set search_path = '' as $$
declare
  person uuid;
begin
  update public.tasks set status = outcome, updated_at = now() where id = task;
  for person in update public.task_applications set status = 'rejected', updated_at = now()
    where task_id = task and status = 'pending' returning applicant_id
  loop perform private.notify_task(person, task, 'rejected'); end loop;
  update public.task_contributors set status = 'removed', updated_at = now()
    where task_id = task and status = 'invited';
  for person in select profile_id from public.task_contributors where task_id = task and status = 'active'
  loop perform private.notify_task(person, task, outcome::text::public.event_kind); end loop;
end $$;
revoke all on function private.finish_task from public;

create function public.close_task(p_task uuid, p_outcome public.task_status) returns void
language plpgsql security definer set search_path = '' as $$
declare
  t public.tasks := private.lock_task(p_task, true);
begin
  perform private.require_live(t);
  if p_outcome not in ('completed', 'cancelled') then
    perform private.fail('INVALID', 'Choose complete or cancel.');
  elsif p_outcome = 'completed' and t.status <> 'in_progress' then
    perform private.fail('CONFLICT', 'Start the work with your crew before you complete it.');
  end if;
  perform private.finish_task(p_task, p_outcome);
end $$;

create function public.set_saved(p_task uuid, p_saved boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := private.actor();
begin
  if p_saved then
    if not private.can_see_task(p_task) then
      perform private.fail('NOT_FOUND', 'This request isn''t available.');
    end if;
    insert into public.task_interests (task_id, profile_id) values (p_task, me) on conflict do nothing;
  else
    delete from public.task_interests where task_id = p_task and profile_id = me;
  end if;
end $$;

create function public.apply_to_task(p_task uuid, p_message text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := private.actor();
  t public.tasks := private.lock_task(p_task, false);
begin
  if t.owner_id = me then perform private.fail('FORBIDDEN', 'You posted this request.'); end if;
  if t.status <> 'open' or t.deadline <= now() then
    perform private.fail('CONFLICT', 'This request isn''t taking applications.');
  end if;
  if exists (select 1 from public.task_contributors where task_id = p_task and profile_id = me
    and status in ('invited', 'active', 'removed')) then
    perform private.fail('CONFLICT', 'You already have an invitation or a place on this team.');
  end if;
  perform private.throttle('apply', 30, interval '1 hour');
  insert into public.task_applications (task_id, applicant_id, message)
    values (p_task, me, nullif(trim(p_message), ''))
    on conflict (task_id, applicant_id) do update
      set status = 'pending', message = excluded.message, updated_at = now()
      where public.task_applications.status = 'withdrawn';
  if not found then perform private.fail('CONFLICT', 'You''ve already applied.'); end if;
  perform private.notify_task(t.owner_id, p_task, 'application');
end $$;

create function public.withdraw_application(p_task uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := private.actor();
  t public.tasks := private.lock_task(p_task, false);
begin
  update public.task_applications set status = 'withdrawn', updated_at = now()
    where task_id = t.id and applicant_id = me and status = 'pending';
  if not found then perform private.fail('CONFLICT', 'This application was already decided.'); end if;
end $$;

create function public.decide_application(p_task uuid, p_applicant uuid, p_accept boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare
  t public.tasks := private.lock_task(p_task, true);
begin
  if t.status <> 'open' then
    perform private.fail('CONFLICT', 'This request is no longer taking applications.');
  end if;
  if p_accept and t.deadline <= now() then
    perform private.fail('CONFLICT', 'The deadline has passed. Extend it to accept people.');
  end if;
  update public.task_applications
    set status = case when p_accept then 'accepted' else 'rejected' end::public.application_status,
      updated_at = now()
    where task_id = p_task and applicant_id = p_applicant and status = 'pending';
  if not found then perform private.fail('CONFLICT', 'This application was already decided.'); end if;
  if p_accept then
    if not exists (select 1 from public.community_members where community_id = t.community_id
      and profile_id = p_applicant and status = 'active') then
      perform private.fail('CONFLICT', 'This person is no longer in the community.');
    end if;
    insert into public.task_contributors (task_id, profile_id, status) values (p_task, p_applicant, 'active')
      on conflict (task_id, profile_id) do update set status = 'active', updated_at = now();
    perform private.notify_task(p_applicant, p_task, 'accepted');
    perform private.start_if_ready(p_task, false);
  else
    perform private.notify_task(p_applicant, p_task, 'rejected');
  end if;
end $$;

create function public.invite_to_task(p_task uuid, p_profile uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  t public.tasks := private.lock_task(p_task, true);
begin
  perform private.require_live(t);
  if p_profile = t.owner_id or not exists (select 1 from public.community_members
    where community_id = t.community_id and profile_id = p_profile and status = 'active') then
    perform private.fail('INVALID', 'Choose someone else from this community.');
  end if;
  if exists (select 1 from public.task_applications
    where task_id = p_task and applicant_id = p_profile and status = 'pending') then
    perform private.fail('CONFLICT', 'They''ve already applied. Accept their application instead.');
  end if;
  perform private.throttle('invite', 30, interval '1 hour');
  insert into public.task_contributors (task_id, profile_id) values (p_task, p_profile)
    on conflict (task_id, profile_id) do update set status = 'invited', updated_at = now()
      where public.task_contributors.status not in ('invited', 'active');
  if not found then perform private.fail('CONFLICT', 'They''re already invited or on the team.'); end if;
  perform private.notify_task(p_profile, p_task, 'invitation');
end $$;

create function public.respond_to_invite(p_task uuid, p_accept boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := private.actor();
  t public.tasks := private.lock_task(p_task, false);
begin
  perform private.require_live(t);
  update public.task_contributors
    set status = case when p_accept then 'active' else 'declined' end::public.contributor_status,
      updated_at = now()
    where task_id = p_task and profile_id = me and status = 'invited';
  if not found then perform private.fail('CONFLICT', 'This invitation is no longer open.'); end if;
  if p_accept then
    perform private.notify_task(t.owner_id, p_task, 'accepted');
    perform private.start_if_ready(p_task, false);
  end if;
end $$;

create function public.remove_contributor(p_task uuid, p_profile uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  t public.tasks := private.lock_task(p_task, true);
begin
  perform private.require_live(t);
  update public.task_contributors set status = 'removed', updated_at = now()
    where task_id = p_task and profile_id = p_profile and status in ('active', 'invited');
  if not found then perform private.fail('CONFLICT', 'They''re no longer on the team.'); end if;
end $$;

create function public.leave_task(p_task uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := private.actor();
  t public.tasks := private.lock_task(p_task, false);
begin
  perform private.require_live(t);
  update public.task_contributors set status = 'left', updated_at = now()
    where task_id = p_task and profile_id = me and status = 'active';
  if not found then perform private.fail('CONFLICT', 'You''re not on this team.'); end if;
  perform private.notify_task(t.owner_id, p_task, 'left');
end $$;

create function public.post_comment(p_task uuid, p_body text, p_update boolean default false) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := private.actor();
  t public.tasks := private.lock_task(p_task, false);
  made uuid;
  person uuid;
begin
  if not private.on_team(p_task) then
    perform private.fail('FORBIDDEN', 'Only the team can post here.');
  elsif p_update and t.owner_id <> me then
    perform private.fail('FORBIDDEN', 'Only the person who posted this can share updates.');
  end if;
  perform private.require_live(t);
  perform private.throttle('comment', 30, interval '5 minutes');
  insert into public.task_comments (task_id, author_id, body, kind)
    values (p_task, me, trim(p_body), case when p_update then 'update' else 'comment' end)
    returning id into made;
  for person in
    select t.owner_id union
    select profile_id from public.task_contributors where task_id = p_task and status = 'active'
  loop
    -- One unread message alert per task is enough.
    if p_update or not exists (select 1 from public.notifications where recipient_id = person
      and task_id = p_task and kind = 'comment' and read_at is null) then
      perform private.notify_task(person, p_task,
        case when p_update then 'update' else 'comment' end::public.event_kind);
    end if;
  end loop;
  return made;
end $$;

create function public.mark_read(p_notification uuid default null) returns void
language sql security definer set search_path = '' as $$
  update public.notifications set read_at = now()
  where recipient_id = (select auth.uid()) and read_at is null
    and (p_notification is null or id = p_notification);
$$;

create function public.report_task(p_task uuid, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := private.actor();
  t public.tasks := private.lock_task(p_task, false);
begin
  if t.owner_id = me then perform private.fail('FORBIDDEN', 'You posted this request.'); end if;
  perform private.throttle('report', 10, interval '1 day');
  insert into public.reports (task_id, reporter_id, reason) values (p_task, me, trim(p_reason))
    on conflict (task_id, reporter_id) do nothing;
  if not found then perform private.fail('CONFLICT', 'You''ve already reported this.'); end if;
end $$;

create function public.resolve_report(p_report uuid, p_remove boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare
  target uuid;
  t public.tasks;
begin
  select task_id into target from public.reports where id = p_report;
  t := private.lock_task(target, false);
  if not private.is_admin(t.community_id) then
    perform private.fail('FORBIDDEN', 'Only community admins can do that.');
  end if;
  update public.reports set status = case when p_remove then 'removed' else 'dismissed' end,
    updated_at = now()
    where status = 'open' and (id = p_report or (p_remove and task_id = target));
  if not found then perform private.fail('CONFLICT', 'This report was already handled.'); end if;
  if p_remove and t.status in ('open', 'in_progress') then
    perform private.finish_task(target, 'cancelled');
    perform private.notify_task(t.owner_id, target, 'cancelled');
  end if;
end $$;

-- Supabase grants new public functions to every role by default. Undo that, then allow
-- exactly this list for signed-in people.
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

do $$
declare
  f regprocedure;
begin
  for f in select p.oid::regprocedure from pg_proc p
    where p.pronamespace = 'public'::regnamespace and p.proname = any (array[
      'explore_tasks', 'find_communities', 'profile_history', 'save_profile', 'create_community',
      'request_join', 'decide_membership', 'leave_community', 'save_task', 'start_task', 'close_task',
      'set_saved', 'apply_to_task', 'withdraw_application', 'decide_application', 'invite_to_task',
      'respond_to_invite', 'remove_contributor', 'leave_task', 'post_comment', 'mark_read',
      'report_task', 'resolve_report'])
  loop
    execute format('revoke all on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;

commit;
