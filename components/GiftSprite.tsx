import { GIFT_KINDS, PALETTE, SPRITES, type GiftKind } from '@/lib/types';

function SpritePixels({ kind }: { kind: GiftKind }) {
  return (
    <>
      {SPRITES[kind].flatMap((row, y) =>
        [...row].map((ch, x) => {
          if (ch === '.') return null;
          return (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={1}
              height={1}
              fill={PALETTE[ch] ?? '#ff00ff'}
            />
          );
        }),
      )}
    </>
  );
}

/** All sprites live in one hidden SVG sheet so each gift only needs a <use>. */
export function SpriteSheet() {
  return (
    <svg
      width="0"
      height="0"
      style={{ position: 'absolute' }}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {GIFT_KINDS.map((kind) => (
          <symbol key={kind} id={`sprite-${kind}`} viewBox="0 0 16 16">
            <SpritePixels kind={kind} />
          </symbol>
        ))}
      </defs>
    </svg>
  );
}

export function GiftSprite({ kind, className }: { kind: GiftKind; className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      <use href={`#sprite-${kind}`} />
    </svg>
  );
}
