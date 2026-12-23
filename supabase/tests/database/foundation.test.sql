-- Structure and privileges. Behavior is covered in access.test.sql.
begin;
create extension if not exists pgtap with schema extensions;
select plan(5);

select is(
  (select count(*) from pg_class c where c.relnamespace = 'public'::regnamespace
    and c.relkind = 'r' and not c.relrowsecurity),
  0::bigint, 'Every public table has RLS enabled'
);
select is(
  (select count(*) from pg_class c cross join (values ('anon'), ('authenticated')) r(actor)
    where c.relnamespace = 'public'::regnamespace and c.relkind = 'r'
      and has_table_privilege(r.actor::name, c.oid, 'INSERT, UPDATE, DELETE, TRUNCATE')),
  0::bigint, 'Clients cannot write to any table directly'
);
select is(
  (select count(*) from pg_class c where c.relnamespace = 'public'::regnamespace
    and c.relkind = 'r' and has_table_privilege('anon', c.oid, 'SELECT')),
  0::bigint, 'Anonymous visitors cannot read any table'
);
select is(
  (select count(*) from pg_proc p where p.pronamespace in ('public'::regnamespace, 'private'::regnamespace)
    and has_function_privilege('anon', p.oid, 'EXECUTE')),
  0::bigint, 'Anonymous visitors cannot call any function'
);
select is(
  (select count(*) from pg_proc p where p.pronamespace = 'private'::regnamespace
    and has_function_privilege('authenticated', p.oid, 'EXECUTE')),
  7::bigint, 'Members can call only the read helpers, never internal functions'
);
select * from finish();
rollback;
