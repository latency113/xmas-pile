'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Aurora } from './Aurora';
import { GiftCard } from './GiftCard';
import { GiftForm } from './GiftForm';
import { GiftSprite, SpriteSheet } from './GiftSprite';
import { PixelGround, PixelTree } from './PixelTree';
import { PlacementLayer } from './PlacementLayer';
import { SantaSleigh } from './SantaSleigh';
import { Snowfall } from './Snowfall';
import { useGifts } from '@/hooks/useGifts';
import { placement, treePlacement } from '@/lib/layout';
import { TREE_H, TREE_W } from '@/lib/tree';
import { GIFT_LABELS, PLACE_LABELS, type Gift, type GiftDraft, type GiftPlace } from '@/lib/types';

export function XmasApp() {
  const { gifts, loading, error, add, reload } = useGifts();
  const [formOpen, setFormOpen] = useState(false);
  const [pending, setPending] = useState<GiftDraft | null>(null);
  const [placingSaving, setPlacingSaving] = useState(false);
  const [placingError, setPlacingError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Gift | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const people = useMemo(
    () => new Set(gifts.map((gift) => gift.giver.trim().toLowerCase())).size,
    [gifts],
  );
  const treeGifts = useMemo(() => gifts.filter((gift) => gift.place === 'tree'), [gifts]);
  const groundGifts = useMemo(() => gifts.filter((gift) => gift.place !== 'tree'), [gifts]);

  const openForm = useCallback(() => {
    setSelected(null);
    setPending(null);
    setPlacingError(null);
    setFormOpen(true);
  }, []);

  const closeForm = useCallback(() => setFormOpen(false), []);
  const closeCard = useCallback(() => setSelected(null), []);

  const handleDraft = useCallback((draft: GiftDraft) => {
    setFormOpen(false);
    setSelected(null);
    setPlacingError(null);
    setPending(draft);
  }, []);

  const handlePlace = useCallback(
    async (place: GiftPlace, x: number, y: number) => {
      if (!pending || placingSaving) return;
      setPlacingSaving(true);
      setPlacingError(null);
      try {
        await add({ ...pending, place, x, y });
        setPending(null);
        setToast('วางของขวัญเรียบร้อย ขอบคุณนะ!');
      } catch {
        setPlacingError('วางของขวัญไม่สำเร็จ ลองอีกครั้งนะ');
      } finally {
        setPlacingSaving(false);
      }
    },
    [add, pending, placingSaving],
  );

  const cancelPlace = useCallback(() => {
    if (placingSaving) return;
    setPending(null);
    setPlacingError(null);
  }, [placingSaving]);

  return (
    <main className="page">
      <SpriteSheet />

      {!pending ? (
        <header className="topbar">
          <div className="brand">
            <h1>XMAS PILE</h1>
            <p>ช่วยกันประดับของขวัญบนต้นคริสต์มาส</p>
          </div>

          <div className="hud">
            <div className="hud-stats">
              <span className="chip">
                <b>{gifts.length}</b>
                <span>ของขวัญ</span>
              </span>
            </div>
            <button type="button" className="btn btn-gold" onClick={openForm}>
              + วางของขวัญ
            </button>
          </div>
        </header>
      ) : null}

      {error ? (
        <div className="alert" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => void reload()}>
            ลองอีกครั้ง
          </button>
        </div>
      ) : null}

      <section className="scene" aria-label="ต้นคริสต์มาสและกองของขวัญ">
        <Aurora />
        <div className="glow" />
        <SantaSleigh interactive={!pending} />
        <Snowfall />
        <PixelGround />

        <PixelTree interactive={!pending}>
          {treeGifts.map((gift, index) => {
            const spot = treePlacement(gift.slot);
            const gx = gift.x;
            const gy = gift.y;
            const x = gx !== null && gy !== null ? gx : (spot.x / TREE_W) * 100;
            const y = gx !== null && gy !== null ? gy : (spot.y / TREE_H) * 100;
            const scale = gx !== null && gy !== null ? 1 : spot.scale;
            const style = {
              left: `${x.toFixed(3)}%`,
              top: `${y.toFixed(3)}%`,
              '--os': scale,
              animationDelay: `${Math.min(index, 16) * 45}ms`,
            } as React.CSSProperties;

            return (
              <button
                key={gift.id}
                type="button"
                className="gift gift-tree"
                style={style}
                onClick={() => setSelected(gift)}
                aria-label={`ของขวัญจาก ${gift.giver}: ${GIFT_LABELS[gift.kind]} (${PLACE_LABELS.tree})`}
              >
                <GiftSprite kind={gift.kind} />
              </button>
            );
          })}
        </PixelTree>

        {groundGifts.map((gift, index) => {
          const spot = placement(gift.slot);
          const gx = gift.x;
          const gy = gift.y;
          const manual = gx !== null && gy !== null;
          const x = manual ? gx : spot.x;
          const y = manual ? gy : spot.y;
          const style = {
            left: `${x}%`,
            top: `${y}%`,
            zIndex: 10 + (manual ? Math.round(gy * 10) : spot.z),
            '--s': manual ? 1 : spot.scale,
            animationDelay: `${Math.min(index, 24) * 35}ms`,
          } as React.CSSProperties;

          return (
            <button
              key={gift.id}
              type="button"
              className="gift"
              style={style}
              onClick={() => setSelected(gift)}
              aria-label={`ของขวัญจาก ${gift.giver}: ${GIFT_LABELS[gift.kind]} (${PLACE_LABELS.ground})`}
            >
              <GiftSprite kind={gift.kind} />
            </button>
          );
        })}

        {pending ? (
          <PlacementLayer
            kind={pending.kind}
            saving={placingSaving}
            error={placingError}
            onConfirm={(place, x, y) => void handlePlace(place, x, y)}
            onCancel={cancelPlace}
          />
        ) : null}

        {!loading && !pending && gifts.length === 0 ? (
          <button type="button" className="empty" onClick={openForm}>
            ยังไม่มีของขวัญ
            <span>+ วางชิ้นแรกเลย</span>
          </button>
        ) : null}

        {loading ? <p className="loading">กำลังโหลดของขวัญ...</p> : null}
      </section>

      {!pending ? (
        <footer className="foot">
          <span>คลิกของขวัญเพื่ออ่านข้อความ · คลิกต้นไม้หรือซานต้าเพื่อเล่นลูกเล่น</span>
          <span className="foot-credit">
            Developed by <b>khan.nn03</b>
          </span>
        </footer>
      ) : null}

      {selected ? <GiftCard gift={selected} onClose={closeCard} /> : null}
      {formOpen ? <GiftForm onClose={closeForm} onSubmit={handleDraft} /> : null}
      {toast ? (
        <div className="toast" role="status">
          {toast}
        </div>
      ) : null}
    </main>
  );
}
