-- Baseline only. Replace the grant assertion with actor tests as access opens.
begin;
create extension if not exists pgtap with schema extensions;
select plan(2);

create temporary table expected as
select unnest(array[
  'profiles','profile_links','communities','community_members','tasks','skills','task_skills',
  'profile_skills','task_interests','task_applications','task_contributors','task_comments',
  'notifications','attachments'
]) as name;

select is(
  (select count(*) from expected e join pg_class c
    on c.oid = to_regclass('public.' || e.name) where c.relrowsecurity),
  14::bigint, 'All foundation tables exist with RLS enabled'
);

select is(
  (select count(*) from expected e cross join (values ('anon'), ('authenticated')) as r(actor)
    where has_table_privilege(r.actor::name, 'public.' || e.name, 'SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER')),
  0::bigint, 'Client roles have no table grants'
);
select * from finish();
rollback;
