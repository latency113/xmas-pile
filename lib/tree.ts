export const TREE_W = 88;
export const TREE_H = 104;
export const TREE_CENTER = 44;

export type Pixel = { x: number; y: number; fill: string };
export type LightPixel = Pixel & { delay: number; duration: number };

type Tier = {
  top: number;
  bottom: number;
  half: number;
};

const TIERS: readonly Tier[] = [
  { top: 12, bottom: 31, half: 10 },
  { top: 25, bottom: 46, half: 17 },
  { top: 39, bottom: 62, half: 24 },
  { top: 54, bottom: 76, half: 30 },
  { top: 68, bottom: 88, half: 36 },
];

const LIGHT_COLORS = [
  '#ff4d5e',
  '#ffd23f',
  '#4aa8ff',
  '#6ee7ff',
  '#ff9ad5',
  '#ff9a3c',
  '#fff7ea',
];

function makeRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function tierHalfAt(tier: Tier, y: number): number {
  if (y < tier.top || y > tier.bottom) return -1;
  const span = tier.bottom - tier.top + 1;
  const progress = (y - tier.top + 1) / span;
  const curved = Math.pow(progress, 0.92);
  const serration = y > tier.top + 2 && y % 3 === 0 ? 1 : 0;
  return Math.max(1, Math.floor(tier.half * curved) + serration);
}

function halfAt(y: number): number {
  let half = -1;
  for (const tier of TIERS) {
    half = Math.max(half, tierHalfAt(tier, y));
  }
  return half;
}

/** How wide (in cells) the tree silhouette is at row y. -1 means no tree there. */
export function treeHalfAt(y: number): number {
  return halfAt(y);
}

function buildTree() {
  const random = makeRandom(20261225);
  const grid = new Map<string, string>();
  const setCell = (x: number, y: number, fill: string) => {
    if (x < 0 || x >= TREE_W || y < 0 || y >= TREE_H) return;
    grid.set(`${x},${y}`, fill);
  };

  // 1. Trunk (textured bark, slightly flared root)
  for (let y = 87; y <= 99; y++) {
    const half = y >= 97 ? 5 : 4;
    for (let x = TREE_CENTER - half; x <= TREE_CENTER + half; x++) {
      const dx = x - TREE_CENTER;
      let fill = '#714628';
      if (dx <= -half + 1) fill = '#94613b';
      else if (dx === -1) fill = '#825230';
      else if (dx >= half - 1) fill = '#422514';
      else if (dx >= 1) fill = '#5a361d';
      if ((x + y) % 5 === 0 && dx > -half && dx < half) fill = '#52301a';
      setCell(x, y, fill);
    }
  }

  // Soft snow drift + cast shadow around trunk base
  for (let x = TREE_CENTER - 16; x <= TREE_CENTER + 16; x++) {
    const dist = Math.abs(x - TREE_CENTER);
    if (dist <= 9) {
      setCell(x, 100, dist <= 5 ? '#7c98cc' : '#a3bce6');
      setCell(x, 101, dist <= 6 ? '#99b4e2' : '#c6dafa');
    } else if (dist <= 13) {
      setCell(x, 100, '#c6dafa');
    }
  }
  for (let x = TREE_CENTER - 7; x <= TREE_CENTER + 7; x++) {
    const dist = Math.abs(x - TREE_CENTER);
    setCell(x, 99, dist <= 4 ? '#8da7d9' : '#dbe8ff');
    if (dist <= 5) setCell(x, 98, dist % 2 === 0 ? '#eef5ff' : '#d2e2ff');
  }

  // 2. Layered pine boughs (render bottom tier -> top tier so upper tiers overlap naturally)
  for (let t = TIERS.length - 1; t >= 0; t--) {
    const tier = TIERS[t];
    const span = tier.bottom - tier.top + 1;

    // Cast shadow on the tier immediately below
    if (t < TIERS.length - 1) {
      for (let x = TREE_CENTER - tier.half; x <= TREE_CENTER + tier.half; x++) {
        if (Math.abs(x - TREE_CENTER) % 4 !== 0) {
          setCell(x, tier.bottom + 1, '#0b3320');
          if (Math.abs(x - TREE_CENTER) % 2 === 0) {
            setCell(x, tier.bottom + 2, '#0f422a');
          }
        }
      }
    }

    for (let y = tier.top; y <= tier.bottom; y++) {
      const half = tierHalfAt(tier, y);
      if (half < 0) continue;
      const vNorm = (y - tier.top) / Math.max(1, span - 1);

      for (let x = TREE_CENTER - half; x <= TREE_CENTER + half; x++) {
        const dx = x - TREE_CENTER;
        const hNorm = dx / Math.max(1, half);
        const roll = random();

        // Directional lighting from top-left + needle texture
        let lightScore = (1 - vNorm) * 0.45 - hNorm * 0.35 + (roll - 0.5) * 0.45;
        if (Math.abs(dx) >= half - 1) lightScore += 0.18;
        if (y >= tier.bottom - 1) lightScore -= 0.18;

        let fill = '#1a6e46';
        if (lightScore < -0.25) fill = '#0f452c';
        else if (lightScore < -0.02) fill = '#145a39';
        else if (lightScore > 0.38) fill = '#35b470';
        else if (lightScore > 0.16) fill = '#238b57';

        setCell(x, y, fill);
      }
    }

    // Scalloped hanging bough tips along tier bottom
    const bottomHalf = tierHalfAt(tier, tier.bottom);
    for (let x = TREE_CENTER - bottomHalf; x <= TREE_CENTER + bottomHalf; x++) {
      const dx = Math.abs(x - TREE_CENTER);
      if (dx % 4 === 1 || dx % 5 === 0) {
        const edgeLight = x < TREE_CENTER ? '#25915b' : '#145a39';
        setCell(x, tier.bottom + 1, edgeLight);
      }
    }

    // Snow tufts resting on outer branch tips & lower bough steps
    for (let x = TREE_CENTER - bottomHalf; x <= TREE_CENTER + bottomHalf; x++) {
      const dx = Math.abs(x - TREE_CENTER);
      const onTip = dx >= bottomHalf - 3;
      const onWave = (x + t * 2) % 6 === 0 || (x + t * 2) % 6 === 1;
      if (onTip || onWave) {
        setCell(x, tier.bottom - 1, '#eef5ff');
        setCell(x, tier.bottom, dx % 2 === 0 ? '#dbe8ff' : '#bdd3f5');
      }
    }
    const midY = Math.floor((tier.top + tier.bottom) / 2);
    const midHalf = tierHalfAt(tier, midY);
    for (const side of [-1, 1]) {
      const sx = TREE_CENTER + side * midHalf;
      setCell(sx, midY, '#eef5ff');
      setCell(sx - side, midY, '#d5e4ff');
      setCell(sx, midY + 1, '#b7cef2');
    }
  }

  // 3. Draped golden-amber garland curves on tiers 1..4
  for (let t = 1; t < TIERS.length; t++) {
    const tier = TIERS[t];
    const yMid = Math.round(tier.top + (tier.bottom - tier.top) * 0.52);
    const half = Math.max(4, tierHalfAt(tier, yMid) - 2);
    const sag = 3 + t * 0.6;
    for (let x = TREE_CENTER - half; x <= TREE_CENTER + half; x++) {
      const norm = (x - TREE_CENTER) / half;
      const gy = Math.round(yMid - 1 + sag * (1 - norm * norm));
      if (gy <= tier.bottom - 1) {
        const shimmer = (x + t) % 4 === 0;
        setCell(x, gy, shimmer ? '#fff2ad' : '#f2b632');
        setCell(x, gy + 1, shimmer ? '#ffd23f' : '#c47b19');
      }
    }
  }

  // 4. Built-in classic pixel baubles (small 2x2 glass accents with specular dot)
  const baubleColors: ReadonlyArray<readonly [string, string]> = [
    ['#ff4d5e', '#a81d32'],
    ['#4aa8ff', '#1c5fb3'],
    ['#ffd23f', '#c98212'],
    ['#ff9ad5', '#b54689'],
  ];
  const baubleSpots: ReadonlyArray<readonly [number, number]> = [
    [41, 24],
    [47, 27],
    [37, 37],
    [50, 39],
    [44, 42],
    [33, 52],
    [54, 54],
    [39, 57],
    [49, 58],
    [29, 67],
    [58, 69],
    [36, 72],
    [51, 72],
    [26, 80],
    [60, 81],
    [33, 84],
    [45, 83],
    [54, 84],
  ];
  baubleSpots.forEach(([bx, by], idx) => {
    const [bright, dark] = baubleColors[idx % baubleColors.length];
    setCell(bx, by, '#fff7ea');
    setCell(bx + 1, by, bright);
    setCell(bx, by + 1, bright);
    setCell(bx + 1, by + 1, dark);
  });

  const cells: Pixel[] = [];
  for (const [key, fill] of grid) {
    const [xStr, yStr] = key.split(',');
    cells.push({ x: Number(xStr), y: Number(yStr), fill });
  }

  // 5. Detailed pixel star topper (13x13)
  const star: Pixel[] = [];
  const starShape = [
    '......w......',
    '......y......',
    '.....ywy.....',
    '.....yyy.....',
    '.yyyyywyyyyy.',
    '..yyyywyyyy..',
    '...yywwwyy...',
    '...yyyyyyy...',
    '..yyygygyyy..',
    '..yy.....yy..',
    '.y.........y.',
  ];
  starShape.forEach((row, dy) => {
    [...row].forEach((ch, dx) => {
      if (ch === '.') return;
      const cx = TREE_CENTER - 6 + dx;
      const cy = 3 + dy;
      const fill =
        ch === 'w'
          ? '#fff9d6'
          : ch === 'g'
            ? '#e39417'
            : dx <= 1 || dx >= 11 || dy >= 9
              ? '#f0a71d'
              : '#ffd23f';
      star.push({ x: cx, y: cy, fill });
    });
  });

  // 6. Twinkling fairy lights across tiers
  const lights: LightPixel[] = [];
  let index = 0;
  for (let t = 0; t < TIERS.length; t++) {
    const tier = TIERS[t];
    for (let y = tier.top + 4; y <= tier.bottom - 2; y += 5) {
      const half = tierHalfAt(tier, y);
      if (half < 3) continue;
      const count = half > 20 ? 5 : half > 12 ? 4 : 3;
      for (let i = 0; i < count; i++) {
        const span = Math.max(2, half * 2 - 4);
        const x = TREE_CENTER - half + 2 + Math.floor(random() * span);
        lights.push({
          x,
          y,
          fill: LIGHT_COLORS[index % LIGHT_COLORS.length],
          delay: Number(((index * 0.23) % 2.4).toFixed(2)),
          duration: 1.8 + (index % 3) * 0.55,
        });
        index += 1;
      }
    }
  }

  return { cells, lights, star };
}

export const tree = buildTree();

export const GROUND_W = 144;
export const GROUND_H = 24;

function buildGround() {
  const random = makeRandom(77);
  const cells: Pixel[] = [];
  for (let x = 0; x < GROUND_W; x++) {
    const wave = Math.sin(x * 0.14) * 2.1 + Math.cos(x * 0.06) * 1.1;
    const top = Math.max(2, Math.min(9, Math.round(5.4 + wave + random() * 0.9)));
    for (let y = top; y < GROUND_H; y++) {
      let fill = '#a6c0e8';
      if (y === top) fill = '#f5f9ff';
      else if (y <= top + 2) fill = '#dce8ff';
      else if (y <= top + 6) fill = '#c1d5f6';
      else if (y >= GROUND_H - 4) fill = '#8da9d8';
      // subtle pixel snow sparkle
      if (y > top + 1 && y < GROUND_H - 5 && random() > 0.965) {
        fill = '#eef5ff';
      }
      cells.push({ x, y, fill });
    }
  }
  return cells;
}

export const ground = buildGround();

const GROUND_TOPS = (() => {
  const tops = new Array<number>(GROUND_W).fill(GROUND_H);
  for (const cell of ground) tops[cell.x] = Math.min(tops[cell.x], cell.y);
  return tops;
})();

/** Top snow cell row in a ground column (0..GROUND_W-1). */
export function groundTopAt(cellX: number): number {
  return GROUND_TOPS[cellX] ?? GROUND_H;
}

export const HORIZON_W = 160;
export const HORIZON_H = 28;

/** Distant pixel pine skyline along the horizon for atmospheric fullscreen depth. */
function buildHorizon() {
  const random = makeRandom(9941);
  const cells: Pixel[] = [];
  let x = 0;
  while (x < HORIZON_W) {
    const gap = Math.floor(random() * 4);
    x += gap;
    if (x >= HORIZON_W) break;
    // Leave center clear behind the hero tree so the silhouette reads cleanly
    if (x >= 56 && x <= 104) {
      x += 4;
      continue;
    }
    const height = 8 + Math.floor(random() * 14);
    const halfMax = Math.max(2, Math.floor(height * 0.34));
    const center = x + halfMax;
    const tone = random() > 0.5 ? '#101d47' : '#142352';
    const snowTone = '#243a73';

    for (let dy = 0; dy < height; dy++) {
      const y = HORIZON_H - height + dy;
      const w = Math.max(0, Math.floor(((dy + 1) / height) * halfMax));
      for (let px = center - w; px <= center + w; px++) {
        if (px < 0 || px >= HORIZON_W) continue;
        const isEdgeSnow = dy < height - 2 && (px === center - w || (dy === 0 && px === center));
        cells.push({ x: px, y, fill: isEdgeSnow ? snowTone : tone });
      }
    }
    x = center + halfMax + 1;
  }
  return cells;
}

export const horizon = buildHorizon();
