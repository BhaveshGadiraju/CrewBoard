-- Acts as real client roles to prove what each person can and cannot do.
begin;
create extension if not exists pgtap with schema extensions;
select plan(43);

create schema tests;
grant usage on schema tests to authenticated;
create function tests.id(who text) returns uuid language sql immutable as
  $$ select md5('crewboard-' || who)::uuid $$;
create function tests.act(who text) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims',
    json_build_object('sub', tests.id(who), 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);
end $$;
create table tests.made (label text primary key, id uuid);
grant select, insert on tests.made to authenticated;
create function tests.made(what text) returns uuid language sql stable as
  $$ select id from tests.made where label = what $$;

insert into auth.users (id, email)
  select tests.id(n), n || '@example.test'
  from unnest(array['maya','eli','jo','sam','outsider']) n;

-- Maya's community, with Eli, Jo and Sam as members.
do $$
declare who text;
begin
  foreach who in array array['maya','eli','jo','sam','outsider'] loop
    perform tests.act(who);
    perform public.save_profile(initcap(who), '', '', '{}', '{}', '{}');
  end loop;
  perform tests.act('maya');
  perform public.create_community('Film club', 'film-club', 'organization', '', false);
  perform tests.act('outsider');
  perform public.create_community('Elsewhere', 'elsewhere', 'organization', '', false);
  foreach who in array array['eli','jo','sam'] loop
    perform tests.act(who);
    perform public.request_join('film-club');
  end loop;
  reset role;
  insert into tests.made select 'club', id from public.communities where slug = 'film-club';
end $$;

-- Membership
select tests.act('eli');
select is((select count(*) from public.communities), 0::bigint, 'A pending member cannot read the community');
select throws_ok($$select public.decide_membership(tests.made('club'), tests.id('eli'), 'approve')$$,
  'P0001', 'NOT_FOUND', 'A pending member cannot approve themselves');
select throws_ok($$update public.community_members set status = 'active'$$, '42501', null,
  'Members cannot edit membership rows');

select tests.act('maya');
select is((select count(*) from public.notifications where kind = 'join_request'), 3::bigint, 'Admins hear about join requests');
select lives_ok($$select public.decide_membership(tests.made('club'), tests.id(n), 'approve')
  from unnest(array['eli','jo','sam']) n$$, 'An admin approves members');
select throws_ok($$select public.decide_membership(tests.made('club'), tests.id('maya'), 'demote')$$,
  'P0001', 'CONFLICT', 'The last admin cannot be demoted');
select throws_ok($$select public.leave_community(tests.made('club'))$$, 'P0001', 'CONFLICT',
  'The last admin cannot leave');

select tests.act('eli');
select throws_ok($$select public.decide_membership(tests.made('club'), tests.id('eli'), 'promote')$$,
  'P0001', 'FORBIDDEN', 'A member cannot promote themselves');
select is((select count(*) from public.profiles), 4::bigint, 'Members see peers and nobody else');

-- Requests
select tests.act('maya');
select lives_ok($$insert into tests.made select 'poster', public.save_task(tests.made('club'), 'Film poster',
  'A poster for Friday', 'Graphic Design', 'request', now() + interval '3 days', '', '', 1,
  (select array_agg(id) from public.skills where name = 'graphic design'))$$, 'A member posts a request');
select throws_ok($$select public.save_task(tests.made('club'), 'Late', 'Too late', 'Other', 'request',
  now() - interval '1 day', '', '', 1, '{}')$$, 'P0001', 'INVALID', 'A past deadline is refused');

select tests.act('outsider');
select is((select count(*) from public.tasks), 0::bigint, 'Outsiders cannot see the request');
select is((select count(*) from public.explore_tasks()), 0::bigint, 'Outsiders cannot find it in Explore');
select throws_ok($$select public.apply_to_task(tests.made('poster'), 'hi')$$, 'P0001', 'NOT_FOUND',
  'Outsiders cannot apply');
select throws_ok($$select public.save_task(tests.made('club'), 'X', 'Y', 'Other', 'request',
  now() + interval '1 day', '', '', 1, '{}')$$, 'P0001', 'FORBIDDEN', 'Outsiders cannot post');

select tests.act('jo');
select is((select count(*) from public.explore_tasks(p_q => 'poster')), 1::bigint, 'Members find it by search');
select throws_ok($$select public.save_task(tests.made('club'), 'Mine now', 'Y', 'Other', 'request',
  now() + interval '1 day', '', '', 1, '{}', tests.made('poster'))$$, 'P0001', 'FORBIDDEN',
  'Members cannot edit someone else''s request');
select throws_ok($$select public.close_task(tests.made('poster'), 'cancelled')$$, 'P0001', 'FORBIDDEN',
  'Members cannot close someone else''s request');

-- Applications
select lives_ok($$select public.apply_to_task(tests.made('poster'), 'From Jo')$$, 'Jo applies');
select throws_ok($$select public.apply_to_task(tests.made('poster'), 'Again')$$, 'P0001', 'CONFLICT',
  'Applying twice is refused');
select tests.act('eli');
select lives_ok($$select public.apply_to_task(tests.made('poster'), 'From Eli')$$, 'Eli applies');
select is((select count(*) from public.task_applications), 1::bigint, 'Applicants see only their own application');
select throws_ok($$select public.decide_application(tests.made('poster'), tests.id('eli'), true)$$,
  'P0001', 'FORBIDDEN', 'Applicants cannot accept themselves');
select throws_ok($$select public.post_comment(tests.made('poster'), 'Hello')$$, 'P0001', 'FORBIDDEN',
  'Applicants cannot join the discussion');

select tests.act('maya');
select is((select count(*) from public.task_applications), 2::bigint, 'The owner sees every application');
select lives_ok($$select public.decide_application(tests.made('poster'), tests.id('eli'), true)$$, 'The owner accepts Eli');
select is((select status::text from public.tasks where id = tests.made('poster')), 'in_progress', 'A full team starts the work');
select is((select status::text from public.task_applications where applicant_id = tests.id('jo')), 'rejected',
  'Remaining applicants are answered');
select throws_ok($$select public.decide_application(tests.made('poster'), tests.id('jo'), true)$$,
  'P0001', 'CONFLICT', 'A stale decision is refused');

-- Private discussion
select tests.act('eli');
select lives_ok($$select public.post_comment(tests.made('poster'), 'First draft tonight')$$, 'The team can talk');
select throws_ok($$select public.post_comment(tests.made('poster'), 'Official', true)$$, 'P0001', 'FORBIDDEN',
  'Only the owner posts updates');
select tests.act('jo');
select is((select count(*) from public.task_comments), 0::bigint, 'Other members cannot read the discussion');
select is((select count(*) from public.task_contributors), 0::bigint, 'Other members cannot read the roster');
select is((select count(*) from public.notifications where recipient_id <> tests.id('jo')), 0::bigint,
  'Nobody reads another inbox');

-- Reports
select lives_ok($$select public.report_task(tests.made('poster'), 'Looks like spam')$$, 'A member reports a request');
select throws_ok($$select public.resolve_report(id, true) from public.reports$$, 'P0001', 'FORBIDDEN',
  'Reporters cannot moderate');

-- Completion and history
select tests.act('maya');
select is((select count(*) from public.reports), 1::bigint, 'Admins see reports');
select throws_ok($$select reporter_id from public.reports$$, '42501', null, 'Admins cannot see who reported');
select lives_ok($$select public.close_task(tests.made('poster'), 'completed')$$, 'The owner completes the work');
select throws_ok($$select public.post_comment(tests.made('poster'), 'Late')$$, 'P0001', 'CONFLICT',
  'A closed request is frozen');
select is((select count(*) from public.profile_history(tests.id('eli'))), 1::bigint, 'Finished work appears on the profile');

-- Suspension
select public.decide_membership(tests.made('club'), tests.id('eli'), 'suspend');
select tests.act('eli');
select is((select count(*) from public.tasks) + (select count(*) from public.task_comments), 0::bigint,
  'Suspension cuts off reading');
select throws_ok($$select public.request_join('film-club')$$, 'P0001', 'FORBIDDEN',
  'A suspended member cannot rejoin');

select * from finish();
rollback;
