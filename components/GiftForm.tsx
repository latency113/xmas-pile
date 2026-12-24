'use client';

import { useEffect, useMemo, useState } from 'react';
import { GiftSprite } from './GiftSprite';
import {
  GIFT_CATEGORIES,
  GIFT_KINDS,
  GIFT_KIND_CATEGORY,
  GIFT_LABELS,
  type GiftCategory,
  type GiftDraft,
  type GiftKind,
} from '@/lib/types';
import { getSavedName, saveName } from '@/lib/store';

type Props = {
  onClose: () => void;
  onSubmit: (input: GiftDraft) => Promise<void> | void;
};

export function GiftForm({ onClose, onSubmit }: Props) {
  const [giver, setGiver] = useState('');
  const [kind, setKind] = useState<GiftKind>('box');
  const [category, setCategory] = useState<GiftCategory>('all');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const visibleKinds = useMemo(
    () =>
      category === 'all'
        ? GIFT_KINDS
        : GIFT_KINDS.filter((option) => GIFT_KIND_CATEGORY[option] === category),
    [category],
  );

  useEffect(() => {
    setGiver(getSavedName());
  }, []);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const name = giver.trim();
    if (!name) {
      setError('ใส่ชื่อก่อนนะ จะได้รู้ว่าใครให้');
      return;
    }
    if (name.length > 24) {
      setError('ชื่อยาวเกินไป (ไม่เกิน 24 ตัวอักษร)');
      return;
    }
    if (message.length > 80) {
      setError('ข้อความยาวเกินไป (ไม่เกิน 80 ตัวอักษร)');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSubmit({ giver: name, kind, message: message.trim() });
      saveName(name);
    } catch {
      setError('วางของขวัญไม่สำเร็จ ลองอีกครั้งนะ');
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="gift-form-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="close" onClick={onClose} aria-label="ปิด">
          ×
        </button>

        <h2 id="gift-form-title" className="modal-title">
          วางของขวัญ
        </h2>
        <p className="modal-sub">เลือกของขวัญ กรอกชื่อ แล้วนำไปวางบนต้นไม้หรือบนหิมะเอง</p>

        <form onSubmit={submit}>
          <div className="field">
            <label htmlFor="giver">จากใคร</label>
            <input
              id="giver"
              name="giver"
              value={giver}
              onChange={(event) => setGiver(event.target.value)}
              maxLength={24}
              placeholder="ชื่อเล่นของคุณ"
              autoFocus
              autoComplete="nickname"
            />
          </div>

          <div className="field">
            <div className="picker-head">
              <span id="gift-kind-label" className="field-label">
                ของขวัญ ({GIFT_KINDS.length} แบบ)
              </span>
              <span className="picker-selected" aria-live="polite">
                <GiftSprite kind={kind} />
                <span>{GIFT_LABELS[kind]}</span>
              </span>
            </div>

            <div className="picker-tabs" role="tablist" aria-label="หมวดหมู่ของขวัญ">
              {GIFT_CATEGORIES.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  className="picker-tab"
                  aria-selected={category === tab.id}
                  onClick={() => setCategory(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="picker-scroll">
              <div className="picker" role="radiogroup" aria-labelledby="gift-kind-label">
                {visibleKinds.map((option) => (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    className="pick"
                    aria-checked={kind === option}
                    onClick={() => setKind(option)}
                  >
                    <GiftSprite kind={option} />
                    <span>{GIFT_LABELS[option]}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="field">
            <label htmlFor="message">
              ข้อความสั้นๆ <em>(ไม่บังคับ)</em>
            </label>
            <textarea
              id="message"
              name="message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              maxLength={80}
              rows={2}
              placeholder="สุขสันต์วันคริสต์มาส!"
            />
            <span className="counter">{message.length}/80</span>
          </div>

          {error ? (
            <p className="form-error" role="alert">
              {error}
            </p>
          ) : null}

          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>
              ยกเลิก
            </button>
            <button type="submit" className="btn btn-gold" disabled={saving}>
              {saving ? 'กำลังไปเลือกที่วาง...' : 'ไปเลือกที่วาง'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
