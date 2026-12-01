-- Belajar Cyber global chat schema.
-- Enable Anonymous Sign-ins in Supabase Auth before using the browser client.
create table if not exists public.global_chat_messages (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 2 and 24),
  body text not null check (char_length(body) between 1 and 400),
  created_at timestamptz not null default now(),
  constraint global_chat_no_links check (body !~* '(https?://|www\\.)')
);
create index if not exists global_chat_messages_created_at_idx
  on public.global_chat_messages (created_at desc);

alter table public.global_chat_messages enable row level security;
grant usage on schema public to authenticated;
grant select, insert on public.global_chat_messages to authenticated;
grant usage, select on sequence public.global_chat_messages_id_seq to authenticated;

drop policy if exists "chat messages readable by signed-in sessions" on public.global_chat_messages;
create policy "chat messages readable by signed-in sessions"
  on public.global_chat_messages for select to authenticated using (true);
drop policy if exists "sessions can post as themselves" on public.global_chat_messages;
create policy "sessions can post as themselves"
  on public.global_chat_messages for insert to authenticated
  with check (user_id = (select auth.uid()) and nickname ~ '^[[:alnum:]_ -]{2,24}$');

create or replace function public.enforce_global_chat_limits()
returns trigger language plpgsql set search_path = public
as $$
declare
  recent_count integer;
  hourly_count integer;
begin
  -- Serialize concurrent sends from the same user so parallel requests cannot bypass limits.
  perform pg_advisory_xact_lock(hashtextextended(new.user_id::text, 0));
  if new.body ~* '(https?://|www\\.)' then
    raise exception 'Links are not allowed in global chat';
  end if;
  if new.body ~* '(password|kata sandi|otp|kode verifikasi)[[:space:]]*[:=]' then
    raise exception 'Do not post secrets';
  end if;
  select count(*) into recent_count from public.global_chat_messages
    where user_id = new.user_id and created_at > now() - interval '30 seconds';
  select count(*) into hourly_count from public.global_chat_messages
    where user_id = new.user_id and created_at > now() - interval '1 hour';
  if recent_count >= 5 or hourly_count >= 20 then
    raise exception 'Rate limit: slow down';
  end if;
  return new;
end;
$$;
drop trigger if exists global_chat_rate_limit on public.global_chat_messages;
create trigger global_chat_rate_limit before insert on public.global_chat_messages
  for each row execute function public.enforce_global_chat_limits();

create table if not exists public.global_chat_reports (
  id bigint generated always as identity primary key,
  message_id bigint not null references public.global_chat_messages(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (char_length(reason) between 3 and 120),
  created_at timestamptz not null default now()
);
alter table public.global_chat_reports enable row level security;
grant insert on public.global_chat_reports to authenticated;
grant usage, select on sequence public.global_chat_reports_id_seq to authenticated;
drop policy if exists "sessions can report messages" on public.global_chat_reports;
create policy "sessions can report messages"
  on public.global_chat_reports for insert to authenticated
  with check (reporter_id = (select auth.uid()));

-- Add only the chat messages table to the existing Realtime publication.
do $$
begin
  if not exists (select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public'
      and tablename = 'global_chat_messages') then
    alter publication supabase_realtime add table public.global_chat_messages;
  end if;
end $$;
