import {
  GROUND_H,
  GROUND_W,
  TREE_CENTER,
  TREE_H,
  TREE_W,
  groundTopAt,
  treeHalfAt,
} from './tree';
import type { GiftPlace } from './types';

/** Height of the snow layer as a fraction of the scene (matches .ground CSS). */
const GROUND_HEIGHT = 0.32;

/** Ornament width as a fraction of the tree box width (matches .gift-tree CSS). */
export const TREE_ORNAMENT_RATIO = 0.084;

export type SceneBox = {
  /** scene padding-box size in px */
  width: number;
  height: number;
  /** tree box in px, relative to the scene padding box */
  tree: { left: number; top: number; width: number; height: number };
};

export type DropSpot = {
  place: GiftPlace;
  /** % of tree box for tree, % of scene for ground */
  x: number;
  y: number;
};

export type Placement = {
  x: number;
  y: number;
  scale: number;
  z: number;
};

export type TreePlacement = {
  /** tree-cell coordinates (0..88 wide, 0..104 tall) */
  x: number;
  y: number;
  scale: number;
};

const hash = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Anchor points on branches, ordered from the top of the tree down (88x104 grid). */
const TREE_SPOTS: ReadonlyArray<readonly [number, number]> = [
  [44, 24],
  [39.6, 29],
  [48.4, 29],
  [36, 36],
  [52, 36],
  [44, 38],
  [33.6, 42],
  [41, 43],
  [48, 41],
  [54.4, 42],
  [36, 48],
  [44, 49],
  [52, 48],
  [32, 54],
  [40, 55],
  [49, 54],
  [56.4, 55],
  [28.4, 60],
  [37, 61],
  [45, 59],
  [53, 61],
  [60.4, 60],
  [31.6, 68],
  [38, 70],
  [46, 69],
  [54, 70],
  [56.4, 67],
  [27, 75],
  [35, 76],
  [43, 75],
  [51, 76],
  [59, 75],
  [60.4, 73],
  [24.4, 80],
  [32, 81],
  [40, 80],
  [48, 81],
  [56, 80],
  [64, 81],
];

const ringSize = (ring: number) => 5 + ring * 3;

/**
 * Turns a slot number into a stable spot on the snowy ground around the tree.
 * Slots fill the closest arc first, then fan out towards the viewer.
 */
export function placement(slot: number): Placement {
  let ring = 0;
  let index = Math.max(0, Math.floor(slot));
  while (index >= ringSize(ring)) {
    index -= ringSize(ring);
    ring += 1;
  }

  const per = ringSize(ring);
  const t = per === 1 ? 0.5 : index / (per - 1);
  const angle = ((160 - t * 140) * Math.PI) / 180;
  const radiusX = Math.min(44, 23 + ring * 8);
  const radiusY = Math.min(12, 3.5 + ring * 2.2);

  const jitterX = (hash(slot + 1) - 0.5) * 3.4;
  const jitterY = (hash(slot + 101) - 0.5) * 2.6;

  const x = Math.min(97, Math.max(3, 50 + Math.cos(angle) * radiusX + jitterX));
  const y = Math.min(93, Math.max(76, 82 + Math.sin(angle) * radiusY + jitterY));
  const scale = 0.8 + Math.min(ring, 4) * 0.1;

  return { x, y, scale, z: Math.round(y * 10) };
}

/**
 * Stable hanging spot on the tree for a tree-placed gift.
 * Spots fill top to bottom, then cycle with a small jitter (and shrink a bit)
 * so extra ornaments keep piling onto branches without leaving the silhouette.
 */
export function treePlacement(slot: number): TreePlacement {
  const count = TREE_SPOTS.length;
  const index = Math.max(0, Math.floor(slot));
  const [baseX, baseY] = TREE_SPOTS[index % count];
  const lap = Math.floor(index / count);

  const jitterX = (hash(index + 41) - 0.5) * (lap === 0 ? 1.6 : 4.8);
  const jitterY = (hash(index + 97) - 0.5) * (lap === 0 ? 1.2 : 3.6);
  const y = Math.min(85, Math.max(17, baseY + jitterY));
  const half = Math.max(2, treeHalfAt(Math.floor(y)));
  const x = Math.min(
    TREE_CENTER + half - 1.2,
    Math.max(TREE_CENTER - half + 1.2, baseX + jitterX),
  );
  const scale = lap === 0 ? 1 : Math.max(0.72, 0.9 - lap * 0.05);

  return { x, y, scale };
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Where a user's manual drop lands. Drops inside the tree silhouette hang on a branch;
 * drops on the visible snow sit on the ground; everything else (sky, above the snow) is rejected.
 * Point and box are in the same px space (relative to the scene padding box).
 */
export function dropTargetAt(px: number, py: number, box: SceneBox): DropSpot | null {
  const { width, height, tree } = box;
  if (width <= 0 || height <= 0 || tree.width <= 0 || tree.height <= 0) return null;

  const tx = px - tree.left;
  const ty = py - tree.top;
  if (tx >= 0 && tx <= tree.width && ty >= 0 && ty <= tree.height) {
    const cellX = (tx / tree.width) * TREE_W;
    const cellY = (ty / tree.height) * TREE_H;
    const row = Math.floor(cellY);
    const half = row === 89 ? treeHalfAt(88) : treeHalfAt(row);
    if (row >= 12 && row <= 89 && half >= 1 && Math.abs(cellX - TREE_CENTER) <= half + 2) {
      return {
        place: 'tree',
        x: round2((tx / tree.width) * 100),
        y: round2((ty / tree.height) * 100),
      };
    }
  }

  const gx = (px / width) * 100;
  const gy = (py / height) * 100;
  if (gx < 3 || gx > 97 || gy > 95) return null;

  const column = Math.min(GROUND_W - 1, Math.max(0, Math.floor((gx / 100) * GROUND_W)));
  const snowTop = (1 - GROUND_HEIGHT + (groundTopAt(column) / GROUND_H) * GROUND_HEIGHT) * 100;
  if (gy + 0.2 < snowTop) return null;

  return {
    place: 'ground',
    x: round2(gx),
    y: round2(Math.max(gy, snowTop)),
  };
}
