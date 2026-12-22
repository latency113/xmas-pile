-- ============================================================
-- XMAS PILE — Supabase schema
-- Run this whole file in Supabase Dashboard → SQL Editor.
-- Safe to run more than once.
-- ============================================================

create extension if not exists pgcrypto;

create table if not exists public.gifts (
  id uuid primary key default gen_random_uuid(),
  giver text not null,
  kind text not null,
  message text,
  slot integer not null,
  created_at timestamptz not null default now(),
  constraint gifts_giver_len check (char_length(btrim(giver)) between 1 and 24),
  constraint gifts_kind_valid check (
    kind in ('box', 'sock', 'ring', 'teddy', 'candy', 'ornament', 'book', 'mug', 'star')
  ),
  constraint gifts_message_len check (message is null or char_length(message) <= 80),
  constraint gifts_slot_nonneg check (slot >= 0)
);

create unique index if not exists gifts_slot_key on public.gifts (slot);

alter table public.gifts enable row level security;

-- Everyone may read the pile.
drop policy if exists "gifts are readable by everyone" on public.gifts;
create policy "gifts are readable by everyone"
  on public.gifts
  for select
  using (true);

-- Writes go through add_gift() only, so two people never fight over a slot.
revoke insert, update, delete on public.gifts from anon, authenticated;
grant select on public.gifts to anon, authenticated;

create or replace function public.add_gift(
  p_giver text,
  p_kind text,
  p_message text default null
)
returns public.gifts
language plpgsql
security definer
set search_path = public
as $$
declare
  result public.gifts;
  clean_giver text := btrim(coalesce(p_giver, ''));
  clean_message text := nullif(btrim(coalesce(p_message, '')), '');
begin
  if char_length(clean_giver) not between 1 and 24 then
    raise exception 'invalid giver';
  end if;

  if p_kind is null or p_kind not in (
    'box', 'sock', 'ring', 'teddy', 'candy', 'ornament', 'book', 'mug', 'star'
  ) then
    raise exception 'invalid kind';
  end if;

  if clean_message is not null and char_length(clean_message) > 80 then
    raise exception 'invalid message';
  end if;

  -- Serialize slot assignment under concurrent inserts.
  perform pg_advisory_xact_lock(918273645);

  insert into public.gifts (giver, kind, message, slot)
  values (
    clean_giver,
    p_kind,
    clean_message,
    coalesce((select max(slot) from public.gifts), -1) + 1
  )
  returning * into result;

  return result;
end;
$$;

revoke all on function public.add_gift(text, text, text) from public;
grant execute on function public.add_gift(text, text, text) to anon, authenticated;

-- Push new gifts to every open browser.
do $$
begin
  alter publication supabase_realtime add table public.gifts;
exception
  when duplicate_object then null;
end $$;
