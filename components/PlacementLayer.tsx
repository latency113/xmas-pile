'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { GiftSprite } from './GiftSprite';
import { TREE_ORNAMENT_RATIO, dropTargetAt, type SceneBox } from '@/lib/layout';
import type { GiftKind, GiftPlace } from '@/lib/types';

type Props = {
  kind: GiftKind;
  saving: boolean;
  error: string | null;
  onConfirm: (place: GiftPlace, x: number, y: number) => void;
  onCancel: () => void;
};

const defaultPoint = (box: SceneBox) => ({
  x: box.tree.left + box.tree.width * 0.5,
  y: box.tree.top + box.tree.height * 0.38,
});

export function PlacementLayer({ kind, saving, error, onConfirm, onCancel }: Props) {
  const layerRef = useRef<HTMLDivElement | null>(null);
  const trayRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const [box, setBox] = useState<SceneBox | null>(null);
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    // the form modal just closed; keep keyboard + screen reader users inside the new step
    trayRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const measure = (): SceneBox | null => {
      const layer = layerRef.current;
      if (!layer) return null;
      const scene = layer.parentElement;
      const treeEl = scene?.querySelector<HTMLElement>('.tree');
      if (!scene || !treeEl) return null;
      const layerRect = layer.getBoundingClientRect();
      const treeRect = treeEl.getBoundingClientRect();
      if (layerRect.width <= 0 || layerRect.height <= 0) return null;
      return {
        width: layerRect.width,
        height: layerRect.height,
        tree: {
          left: treeRect.left - layerRect.left,
          top: treeRect.top - layerRect.top,
          width: treeRect.width,
          height: treeRect.height,
        },
      };
    };

    const sync = () => {
      const next = measure();
      if (!next) return;
      setBox(next);
      setPoint(defaultPoint(next));
    };

    sync();
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !saving) onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel, saving]);

  const locate = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (saving || event.button > 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    draggingRef.current = true;
    setPoint(locate(event));
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (saving) return;
    if (!draggingRef.current && event.pointerType !== 'mouse') return;
    setPoint(locate(event));
  };

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (saving) return;
    const next = locate(event);
    setPoint(next);
    if (!box) return;
    const spot = dropTargetAt(next.x, next.y, box);
    if (spot) onConfirm(spot.place, spot.x, spot.y);
  };

  const onPointerCancel = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    draggingRef.current = false;
  };

  const onPointerLeave = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || draggingRef.current || saving || !box) return;
    setPoint(defaultPoint(box));
  };

  const spot = useMemo(
    () => (box && point ? dropTargetAt(point.x, point.y, box) : null),
    [box, point],
  );

  let ghost: React.ReactNode = null;
  if (box && spot) {
    if (spot.place === 'tree') {
      ghost = (
        <div
          className="place-ghost place-ghost-tree"
          style={{
            left: box.tree.left + (box.tree.width * spot.x) / 100,
            top: box.tree.top + (box.tree.height * spot.y) / 100,
            width: box.tree.width * TREE_ORNAMENT_RATIO,
          }}
          aria-hidden="true"
        >
          <GiftSprite kind={kind} />
        </div>
      );
    } else {
      ghost = (
        <div
          className="place-ghost place-ghost-ground"
          style={{
            left: (box.width * spot.x) / 100,
            top: (box.height * spot.y) / 100,
          }}
          aria-hidden="true"
        >
          <GiftSprite kind={kind} />
        </div>
      );
    }
  } else if (point) {
    ghost = (
      <div
        className="place-ghost place-ghost-miss"
        style={{ left: point.x, top: point.y }}
        aria-hidden="true"
      >
        <GiftSprite kind={kind} />
      </div>
    );
  }

  const where = spot
    ? spot.place === 'tree'
      ? 'จุดวาง: บนต้นไม้'
      : 'จุดวาง: ใต้ต้นไม้'
    : point
      ? 'วางตรงนี้ไม่ได้ — เลือกบนต้นไม้หรือบนหิมะ'
      : 'กำลังเตรียมที่วาง...';

  return (
    <>
      <div
        ref={layerRef}
        className="place-layer"
        aria-hidden="true"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onPointerLeave={onPointerLeave}
      />
      {ghost}
      <div
        ref={trayRef}
        className="place-tray"
        role="group"
        aria-label="เลือกที่วางของขวัญ"
        tabIndex={-1}
      >
        <p>
          <b>ลากหรือแตะเพื่อวางของขวัญ</b>
          <br />
          <span className={spot ? 'place-where' : 'place-where bad'}>{where}</span>
          {error ? (
            <span className="place-error" role="alert">
              {error}
            </span>
          ) : null}
        </p>
        <div className="place-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel} disabled={saving}>
            ยกเลิก
          </button>
          <button
            type="button"
            className="btn btn-gold btn-sm"
            onClick={() => spot && onConfirm(spot.place, spot.x, spot.y)}
            disabled={!spot || saving}
          >
            {saving ? 'กำลังวาง...' : 'วางตรงนี้'}
          </button>
        </div>
      </div>
    </>
  );
}
