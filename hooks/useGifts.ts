'use client';

import { useCallback, useEffect, useState } from 'react';
import { addGift, loadGifts, mergeGifts, subscribeToGifts } from '@/lib/store';
import type { Gift, NewGift } from '@/lib/types';

export function useGifts() {
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const loaded = await loadGifts();
      setGifts((prev) => mergeGifts(prev, loaded));
    } catch {
      setError('โหลดของขวัญไม่ได้ ลองตรวจสอบการเชื่อมต่อ Supabase');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
    const unsubscribe = subscribeToGifts((gift) => {
      setGifts((prev) => mergeGifts(prev, [gift]));
    });
    return unsubscribe;
  }, [reload]);

  const add = useCallback(async (input: NewGift) => {
    const gift = await addGift(input);
    setGifts((prev) => mergeGifts(prev, [gift]));
    return gift;
  }, []);

  return { gifts, loading, error, add, reload };
}
