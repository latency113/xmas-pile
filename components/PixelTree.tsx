'use client';

import { useEffect, useState } from 'react';
import {
  GROUND_H,
  GROUND_W,
  HORIZON_H,
  HORIZON_W,
  TREE_H,
  TREE_W,
  ground,
  horizon,
  tree,
} from '@/lib/tree';

const SHAKE_BITS = [
  { x: 24, y: 26, dx: -18, dy: 28, gold: false, delay: 0 },
  { x: 64, y: 28, dx: 20, dy: 26, gold: true, delay: 40 },
  { x: 30, y: 42, dx: -24, dy: 34, gold: true, delay: 20 },
  { x: 58, y: 44, dx: 22, dy: 32, gold: false, delay: 60 },
  { x: 18, y: 58, dx: -26, dy: 38, gold: false, delay: 30 },
  { x: 70, y: 60, dx: 26, dy: 36, gold: true, delay: 70 },
  { x: 42, y: 34, dx: -8, dy: 30, gold: true, delay: 10 },
  { x: 48, y: 52, dx: 10, dy: 34, gold: false, delay: 50 },
  { x: 26, y: 74, dx: -20, dy: 32, gold: true, delay: 40 },
  { x: 62, y: 74, dx: 20, dy: 30, gold: false, delay: 80 },
];

export function PixelTree({
  children,
  interactive = true,
}: {
  children?: React.ReactNode;
  interactive?: boolean;
}) {
  const [shakeCount, setShakeCount] = useState(0);
  const [shaking, setShaking] = useState(false);

  useEffect(() => {
    if (!shaking) return;
    const timer = window.setTimeout(() => setShaking(false), 850);
    return () => window.clearTimeout(timer);
  }, [shakeCount, shaking]);

  const handleShake = () => {
    if (!interactive) return;
    setShakeCount((prev) => prev + 1);
    setShaking(true);
  };

  const swayClass = shaking
    ? shakeCount % 2 === 1
      ? 'tree-sway is-shaking-a'
      : 'tree-sway is-shaking-b'
    : 'tree-sway';

  return (
    <div className="tree">
      <div className={swayClass}>
        <svg
          viewBox={`0 0 ${TREE_W} ${TREE_H}`}
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          {tree.cells.map((cell, index) => (
            <rect
              key={`c${index}`}
              x={cell.x}
              y={cell.y}
              width={1}
              height={1}
              fill={cell.fill}
            />
          ))}
          {tree.star.map((cell, index) => (
            <rect
              key={`s${index}`}
              x={cell.x}
              y={cell.y}
              width={1}
              height={1}
              fill={cell.fill}
              className="tree-star"
            />
          ))}
          {tree.lights.map((light, index) => (
            <rect
              key={`l${index}`}
              x={light.x}
              y={light.y}
              width={1}
              height={1}
              fill={light.fill}
              className="tree-light"
              style={{
                animationDelay: `${light.delay}s`,
                animationDuration: `${light.duration}s`,
              }}
            />
          ))}
        </svg>

        {interactive ? (
          <button
            type="button"
            className="tree-hit"
            onClick={handleShake}
            aria-label="คลิกเพื่อเขย่าต้นคริสต์มาส"
          />
        ) : null}

        {shaking ? (
          <div key={shakeCount} className="tree-burst" aria-hidden="true">
            {SHAKE_BITS.map((bit, index) => (
              <i
                key={index}
                className={bit.gold ? 'burst-dot burst-gold' : 'burst-dot'}
                style={
                  {
                    left: `${bit.x}%`,
                    top: `${bit.y}%`,
                    '--bx': `${bit.dx}px`,
                    '--by': `${bit.dy}px`,
                    animationDelay: `${bit.delay}ms`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        ) : null}

        {children}
      </div>
    </div>
  );
}

export function PixelGround() {
  return (
    <>
      <div className="horizon" aria-hidden="true">
        <svg
          viewBox={`0 0 ${HORIZON_W} ${HORIZON_H}`}
          preserveAspectRatio="xMidYMax slice"
          shapeRendering="crispEdges"
        >
          {horizon.map((cell, index) => (
            <rect
              key={index}
              x={cell.x}
              y={cell.y}
              width={1}
              height={1}
              fill={cell.fill}
            />
          ))}
        </svg>
      </div>
      <div className="ground" aria-hidden="true">
        <svg
          viewBox={`0 0 ${GROUND_W} ${GROUND_H}`}
          preserveAspectRatio="xMidYMax slice"
          shapeRendering="crispEdges"
        >
          {ground.map((cell, index) => (
            <rect
              key={index}
              x={cell.x}
              y={cell.y}
              width={1}
              height={1}
              fill={cell.fill}
            />
          ))}
        </svg>
      </div>
    </>
  );
}
