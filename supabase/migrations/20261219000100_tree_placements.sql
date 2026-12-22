-- ============================================================
-- Gifts can hang on the tree ("tree") as well as sit on the snow ("ground").
-- Run after 20261219000000_init.sql. Safe to run more than once.
-- ============================================================

alter table public.gifts
  add column if not exists place text not null default 'ground';

alter table public.gifts drop constraint if exists gifts_place_valid;
alter table public.gifts
  add constraint gifts_place_valid check (place in ('ground', 'tree'));

-- slots are counted per place now: ground 0,1,2... and tree 0,1,2...
drop index if exists public.gifts_slot_key;
create unique index if not exists gifts_place_slot_key on public.gifts (place, slot);

-- signature changes (new p_place argument), so replace the old function
drop function if exists public.add_gift(text, text, text);

create or replace function public.add_gift(
  p_giver text,
  p_kind text,
  p_message text default null,
  p_place text default 'ground'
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
  clean_place text := coalesce(p_place, 'ground');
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

  if clean_place not in ('ground', 'tree') then
    raise exception 'invalid place';
  end if;

  -- Serialize slot assignment under concurrent inserts.
  perform pg_advisory_xact_lock(918273645);

  insert into public.gifts (giver, kind, message, place, slot)
  values (
    clean_giver,
    p_kind,
    clean_message,
    clean_place,
    coalesce((select max(slot) from public.gifts where place = clean_place), -1) + 1
  )
  returning * into result;

  return result;
end;
$$;

revoke all on function public.add_gift(text, text, text, text) from public;
grant execute on function public.add_gift(text, text, text, text) to anon, authenticated;
