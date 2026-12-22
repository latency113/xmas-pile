import { isConfigured, supabase } from './supabase';
import type { Gift, GiftKind, NewGift } from './types';

const STORAGE_KEY = 'xmas-pile:gifts:v1';
const NAME_KEY = 'xmas-pile:name';
const LOCAL_EVENT = 'xmas-pile:gift';

const SEED: Array<Pick<Gift, 'giver' | 'kind' | 'message' | 'place' | 'slot' | 'x' | 'y'>> = [
  { giver: 'น้องมิ้นท์', kind: 'teddy', message: 'ขอให้ปีนี้ใจดีกับทุกคนนะ', place: 'ground', slot: 0, x: null, y: null },
  { giver: 'พี่โจ', kind: 'sock', message: 'ถุงเท้าอุ่นๆ ใส่แล้วอย่าลืมกินวิตามิน', place: 'ground', slot: 1, x: null, y: null },
  { giver: 'คุณยาย', kind: 'candy', message: 'หวานๆ ไว้ก่อนนะลูก', place: 'ground', slot: 2, x: null, y: null },
  { giver: 'ออย', kind: 'ring', message: 'ของขวัญชิ้นเล็ก แต่ตั้งใจให้เลย', place: 'ground', slot: 3, x: null, y: null },
  { giver: 'ทีมงาน', kind: 'mug', message: 'โกโก้ร้อนหนึ่งแก้วสำหรับคืนหนาว', place: 'ground', slot: 4, x: null, y: null },
  { giver: 'ป๊า', kind: 'book', message: 'อ่านเล่นตอนว่างๆ นะ', place: 'ground', slot: 5, x: null, y: null },
  { giver: 'เจน', kind: 'ornament', message: 'เอาไปแขวนต้นไม้ปีหน้า', place: 'ground', slot: 6, x: null, y: null },
  { giver: 'เจน', kind: 'ornament', message: 'ลองแขวนบนต้นดูบ้าง', place: 'tree', slot: 0, x: 40.91, y: 35.58 },
  { giver: 'ทีมงาน', kind: 'star', message: 'ดาวอีกดวงสำหรับกิ่งบน', place: 'tree', slot: 1, x: 59.09, y: 35.58 },
];

const byPlacement = (a: Gift, b: Gift) =>
  a.place === b.place ? a.slot - b.slot : a.place.localeCompare(b.place);

export function sortGifts(gifts: Gift[]) {
  return [...gifts].sort(byPlacement);
}

export function mergeGifts(current: Gift[], incoming: Gift[]) {
  const map = new Map(current.map((gift) => [gift.id, gift]));
  for (const gift of incoming) map.set(gift.id, gift);
  return sortGifts([...map.values()]);
}

function readLocal(): Gift[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      // items saved before tree placements / manual coords existed may miss `place` or x/y
      const stored = JSON.parse(raw) as Array<Gift & { place?: string }>;
      return stored.map((gift) => {
        const hasSpot =
          typeof gift.x === 'number' &&
          Number.isFinite(gift.x) &&
          typeof gift.y === 'number' &&
          Number.isFinite(gift.y);
        return {
          ...gift,
          place: gift.place === 'tree' ? 'tree' : 'ground',
          x: hasSpot ? gift.x : null,
          y: hasSpot ? gift.y : null,
        };
      });
    }
  } catch {
    // ignore broken storage
  }
  const seeded = SEED.map((gift, index) => ({
    ...gift,
    id: `seed-${index}`,
    created_at: new Date(Date.now() - (SEED.length - index) * 36e5).toISOString(),
  }));
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
  return seeded;
}

function writeLocal(gifts: Gift[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(gifts));
}

export function getSavedName(): string {
  if (typeof window === 'undefined') return '';
  return window.localStorage.getItem(NAME_KEY) ?? '';
}

export function saveName(name: string) {
  try {
    window.localStorage.setItem(NAME_KEY, name);
  } catch {
    // storage can be disabled; the gift still goes through
  }
}

export async function loadGifts(): Promise<Gift[]> {
  if (!supabase) return sortGifts(readLocal());

  const { data, error } = await supabase
    .from('gifts')
    .select('id, giver, kind, message, place, slot, x, y, created_at')
    .order('slot', { ascending: true })
    .limit(500);

  if (error) throw error;
  return (data ?? []) as Gift[];
}

export async function addGift(input: NewGift): Promise<Gift> {
  const message = input.message.trim() || null;
  const place = input.place === 'tree' ? 'tree' : 'ground';

  if (!supabase) {
    const gifts = readLocal();
    const gift: Gift = {
      id:
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `local-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      giver: input.giver.trim(),
      kind: input.kind as GiftKind,
      message,
      place,
      slot:
        gifts
          .filter((item) => item.place === place)
          .reduce((max, item) => Math.max(max, item.slot), -1) + 1,
      x: input.x,
      y: input.y,
      created_at: new Date().toISOString(),
    };
    writeLocal([...gifts, gift]);
    window.dispatchEvent(new CustomEvent<Gift>(LOCAL_EVENT, { detail: gift }));
    return gift;
  }

  const { data, error } = await supabase.rpc('add_gift', {
    p_giver: input.giver.trim(),
    p_kind: input.kind,
    p_message: message,
    p_place: place,
    p_x: input.x,
    p_y: input.y,
  });

  if (error) throw error;
  // PostgREST usually returns a single object for a composite result; accept a one-row array too.
  const gift = (Array.isArray(data) ? data[0] : data) as Gift | null;
  if (!gift?.id) throw new Error('empty response from add_gift');
  return gift;
}

export function subscribeToGifts(onGift: (gift: Gift) => void): () => void {
  const client = supabase;
  if (!isConfigured || !client) {
    const handler = (event: Event) => onGift((event as CustomEvent<Gift>).detail);
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      for (const gift of readLocal()) onGift(gift);
    };
    window.addEventListener(LOCAL_EVENT, handler);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(LOCAL_EVENT, handler);
      window.removeEventListener('storage', onStorage);
    };
  }

  const channel = client
    .channel('xmas-pile-gifts')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'gifts' },
      (payload) => onGift(payload.new as Gift),
    )
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}
