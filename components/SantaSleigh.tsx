'use client';

import { useEffect, useState } from 'react';
import type { Pixel } from '@/lib/tree';

const SANTA_PALETTE: Record<string, string> = {
  k: '#1a0f1c',
  m: '#590d1b',
  d: '#8f172c',
  r: '#ff4d5e',
  h: '#ff8a94',
  w: '#fff9ee',
  c: '#dce7f7',
  f: '#ffd3b6',
  p: '#f59088',
  e: '#2c1610',
  y: '#ffd23f',
  o: '#d98c1a',
  n: '#8c522b',
  t: '#b87644',
  s: '#5e3317',
  a: '#e5b378',
  b: '#4aa8ff',
  g: '#35d07f',
  u: '#6ee7ff',
};

const SLEIGH_ROWS = [
  '..........ww..................',
  '........wwrrrr................',
  '...........rrrrrr.............',
  '..........drrrrrrr............',
  '..........wwwwwwww............',
  '...........fffeff.............',
  '....bg.....fffpff.............',
  '...bbgg.y..wwwwww.............',
  '..snnnsgy..cwwwwrr............',
  '..snnnnsn.drrrrrrrw...........',
  '.snnnnnnnndrrkkyrrd...........',
  '.mmnnnnnnndrrrrrrrd........yy.',
  '.mrrrrrrrrrrrrrrrrd.......yyyy',
  '..mrrrrrrrrrrrrrrrrdddd...ywwy',
  '...mrrrrrrrrrrrrrrrrrrrdd.oyy.',
  '....mddddddddddddddddddddyo...',
  '.....myyyyyyyyyyyyyyyyyyo.....',
  '......mdddddddddddddddd.......',
  '.......yy.......yy............',
  '....yyyyyyyyyyyyyyyyyyy..yy...',
  '...yy.................yyyy....',
];

const DEER_BODY_ROWS = [
  '..........a..a.....',
  '...........aa.a....',
  '............aa.....',
  '...........tnnn....',
  '............nnenn..',
  '............nnnnnn.',
  '...........nnnr....',
  '...w......nnnry....',
  '..wwttttnnnnnry....',
  '...ttnnnnnnnnnw....',
  '....nnnnnnnnnnw....',
  '.....ssnnnnnss.....',
];

const DEER_LEGS_A = [
  '...nn........nn....',
  '..nn..........nn...',
  '.ss............ss..',
  '.k..............k..',
];

const DEER_LEGS_MID = [
  '....nn......nn.....',
  '...nn........nn....',
  '...ss........ss....',
  '...k..........k....',
];

const DEER_LEGS_B = [
  '.....nn....nn......',
  '......nn..nn.......',
  '......ss..ss.......',
  '......k....k.......',
];

function parseGrid(rows: string[], ox: number, oy: number, rudolphNose = false): Pixel[] {
  const cells: Pixel[] = [];
  rows.forEach((row, dy) => {
    [...row].forEach((ch, dx) => {
      if (ch === '.') return;
      let fill = SANTA_PALETTE[ch];
      if (rudolphNose && dy === 5 && dx === 17) {
        fill = '#ff4d5e';
      }
      if (fill) cells.push({ x: ox + dx, y: oy + dy, fill });
    });
  });
  return cells;
}

const DEER_OFFSETS: ReadonlyArray<{ x: number; y: number; rudolph?: boolean }> = [
  { x: 48, y: 8 },
  { x: 61, y: 6 },
  { x: 74, y: 4, rudolph: true },
];

const STATIC_CELLS: Pixel[] = [
  ...parseGrid(SLEIGH_ROWS, 12, 5),
  ...DEER_OFFSETS.flatMap((d) => parseGrid(DEER_BODY_ROWS, d.x, d.y, d.rudolph)),
];

const LEGS_FRAME_A: Pixel[] = DEER_OFFSETS.flatMap((d) => parseGrid(DEER_LEGS_A, d.x, d.y + 12));
const LEGS_FRAME_MID: Pixel[] = DEER_OFFSETS.flatMap((d) =>
  parseGrid(DEER_LEGS_MID, d.x, d.y + 12),
);
const LEGS_FRAME_B: Pixel[] = DEER_OFFSETS.flatMap((d) => parseGrid(DEER_LEGS_B, d.x, d.y + 12));

const SPARKLES: Array<Pixel & { delay: number }> = [
  { x: 1, y: 22, fill: '#6ee7ff', delay: 0.1 },
  { x: 3, y: 18, fill: '#ffd23f', delay: 0.5 },
  { x: 5, y: 25, fill: '#fff9ee', delay: 0.9 },
  { x: 7, y: 14, fill: '#ff9ad5', delay: 0.3 },
  { x: 8, y: 21, fill: '#ffd23f', delay: 0.7 },
  { x: 10, y: 25, fill: '#6ee7ff', delay: 0.2 },
  { x: 11, y: 17, fill: '#fff9ee', delay: 1.0 },
  { x: 13, y: 24, fill: '#ffd23f', delay: 0.4 },
];

const GREETINGS = [
  'โฮ่ โฮ่ โฮ่! สุขสันต์วันคริสต์มาส!',
  'ขอให้คืนนี้เต็มไปด้วยความสุขนะ!',
  'เมอร์รี่คริสต์มาส! วางของขวัญกันเถอะ!',
  'โฮ่ โฮ่ โฮ่! กวางเรนเดียร์พร้อมส่งความสุข!',
];

export function SantaSleigh({ interactive = true }: { interactive?: boolean }) {
  const [greetCount, setGreetCount] = useState(0);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(() => setActive(false), 2800);
    return () => window.clearTimeout(timer);
  }, [greetCount, active]);

  const handleGreet = () => {
    if (!interactive) return;
    setGreetCount((prev) => prev + 1);
    setActive(true);
  };

  const message = GREETINGS[(Math.max(1, greetCount) - 1) % GREETINGS.length];
  const cheerClass = active
    ? greetCount % 2 === 1
      ? 'santa-cheer is-cheering-a'
      : 'santa-cheer is-cheering-b'
    : 'santa-cheer';

  return (
    <div className="santa-track">
      <div className="santa-bob">
        <div className={cheerClass}>
          <button
            type="button"
            className="santa-hit"
            onClick={handleGreet}
            disabled={!interactive}
            aria-label="ทักทายซานตาคลอส"
          >
            <svg viewBox="0 0 96 28" shapeRendering="crispEdges" aria-hidden="true">
              {/* Golden reins linking Santa's hand and sleigh prow to the reindeer team */}
              <path
                d="M 31 14 Q 46 20 62 15 Q 69 15 75 13 Q 82 13 88 11"
                fill="none"
                stroke="#ffd23f"
                strokeWidth="0.6"
                strokeOpacity="0.85"
              />
              <path
                d="M 41 18 Q 52 21 62 15"
                fill="none"
                stroke="#d98c1a"
                strokeWidth="0.55"
                strokeOpacity="0.7"
              />

              {STATIC_CELLS.map((cell, index) => (
                <rect
                  key={`s${index}`}
                  x={cell.x}
                  y={cell.y}
                  width={1}
                  height={1}
                  fill={cell.fill}
                />
              ))}

              <g className="deer-legs deer-legs-a">
                {LEGS_FRAME_A.map((cell, index) => (
                  <rect
                    key={`la${index}`}
                    x={cell.x}
                    y={cell.y}
                    width={1}
                    height={1}
                    fill={cell.fill}
                  />
                ))}
              </g>
              <g className="deer-legs deer-legs-mid">
                {LEGS_FRAME_MID.map((cell, index) => (
                  <rect
                    key={`lm${index}`}
                    x={cell.x}
                    y={cell.y}
                    width={1}
                    height={1}
                    fill={cell.fill}
                  />
                ))}
              </g>
              <g className="deer-legs deer-legs-b">
                {LEGS_FRAME_B.map((cell, index) => (
                  <rect
                    key={`lb${index}`}
                    x={cell.x}
                    y={cell.y}
                    width={1}
                    height={1}
                    fill={cell.fill}
                  />
                ))}
              </g>

              {/* Rudolph glowing nose */}
              <rect x={91} y={9} width={1} height={1} fill="#ff6b7a" className="rudolph-nose" />

              {SPARKLES.map((sp, index) => (
                <rect
                  key={`p${index}`}
                  x={sp.x}
                  y={sp.y}
                  width={1}
                  height={1}
                  fill={sp.fill}
                  className="santa-sparkle"
                  style={{ animationDelay: `${sp.delay}s` }}
                />
              ))}
            </svg>
          </button>

          {active ? (
            <div key={greetCount} className="santa-bubble" role="status" aria-live="polite">
              {message}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
