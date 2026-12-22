'use client';

import { useEffect } from 'react';
import { GiftSprite } from './GiftSprite';
import { GIFT_LABELS, PLACE_LABELS, type Gift } from '@/lib/types';

export function GiftCard({ gift, onClose }: { gift: Gift; onClose: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const when = new Date(gift.created_at).toLocaleString('th-TH', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="gift-card" role="dialog" aria-label={`ของขวัญจาก ${gift.giver}`}>
      <button type="button" className="close" onClick={onClose} aria-label="ปิด">
        ×
      </button>
      <div className="card-top">
        <GiftSprite kind={gift.kind} className="card-sprite" />
        <div>
          <p className="card-kind">{GIFT_LABELS[gift.kind]}</p>
          <p className="card-giver">
            จาก <b>{gift.giver}</b>
          </p>
        </div>
      </div>
      {gift.message ? <p className="card-msg">“{gift.message}”</p> : null}
      <p className="card-meta">
        {gift.place === 'tree' ? `${PLACE_LABELS.tree} · แขวนเมื่อ ` : `${PLACE_LABELS.ground} · วางเมื่อ `}
        {when}
      </p>
    </div>
  );
}
