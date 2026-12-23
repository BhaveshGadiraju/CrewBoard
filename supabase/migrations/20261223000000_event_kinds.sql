-- New enum values must be committed before later migrations can use them.
alter type public.event_kind add value if not exists 'completed';
alter type public.event_kind add value if not exists 'cancelled';
alter type public.event_kind add value if not exists 'join_request';
alter type public.event_kind add value if not exists 'join_approved';
alter type public.event_kind add value if not exists 'left';
