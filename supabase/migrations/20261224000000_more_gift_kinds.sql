-- ============================================================
-- Add 9 new gift kinds (18 total).
-- Run after 20261219000200_manual_placement.sql. Safe to run more than once.
-- ============================================================

alter table public.gifts drop constraint if exists gifts_kind_valid;
alter table public.gifts
  add constraint gifts_kind_valid check (
    kind in (
      'box',
      'sock',
      'ring',
      'teddy',
      'candy',
      'ornament',
      'book',
      'mug',
      'star',
      'bell',
      'wreath',
      'gingerbread',
      'snowman',
      'cake',
      'hat',
      'globe',
      'mitten',
      'candle'
    )
  );

create or replace function public.add_gift(
  p_giver text,
  p_kind text,
  p_message text default null,
  p_place text default 'ground',
  p_x double precision default null,
  p_y double precision default null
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
    'box', 'sock', 'ring', 'teddy', 'candy', 'ornament', 'book', 'mug', 'star',
    'bell', 'wreath', 'gingerbread', 'snowman', 'cake', 'hat', 'globe', 'mitten', 'candle'
  ) then
    raise exception 'invalid kind';
  end if;

  if clean_message is not null and char_length(clean_message) > 80 then
    raise exception 'invalid message';
  end if;

  if clean_place not in ('ground', 'tree') then
    raise exception 'invalid place';
  end if;

  if (p_x is null) <> (p_y is null) then
    raise exception 'invalid position';
  end if;

  if p_x is not null and (p_x not between 0 and 100 or p_y not between 0 and 100) then
    raise exception 'invalid position';
  end if;

  -- Serialize slot assignment under concurrent inserts.
  perform pg_advisory_xact_lock(918273645);

  insert into public.gifts (giver, kind, message, place, slot, x, y)
  values (
    clean_giver,
    p_kind,
    clean_message,
    clean_place,
    coalesce((select max(slot) from public.gifts where place = clean_place), -1) + 1,
    p_x,
    p_y
  )
  returning * into result;

  return result;
end;
$$;

revoke all on function public.add_gift(text, text, text, text, double precision, double precision) from public;
grant execute on function public.add_gift(text, text, text, text, double precision, double precision) to anon, authenticated;
