const FLAKES = Array.from({ length: 50 }, (_, index) => {
  const rand = (salt: number) => {
    const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
    return value - Math.floor(value);
  };
  const layer = index % 3;
  return {
    left: rand(1) * 100,
    size: layer === 0 ? 2 : layer === 1 ? 3 + Math.round(rand(2)) : 4 + Math.round(rand(2) * 2),
    duration: layer === 0 ? 12 + rand(3) * 6 : layer === 1 ? 9 + rand(3) * 5 : 7 + rand(3) * 4,
    delay: -rand(4) * 18,
    opacity: layer === 0 ? 0.25 + rand(5) * 0.25 : 0.45 + rand(5) * 0.42,
    drift: (rand(6) - 0.5) * 42,
  };
});

const STARS = Array.from({ length: 28 }, (_, index) => {
  const rand = (salt: number) => {
    const value = Math.sin(index * 7.317 + salt * 33.91) * 24634.6345;
    return value - Math.floor(value);
  };
  return {
    left: rand(1) * 96 + 2,
    top: rand(2) * 58 + 2,
    size: rand(3) > 0.78 ? 3 : 2,
    delay: rand(4) * 5,
  };
});

export function Snowfall() {
  return (
    <div className="snow" aria-hidden="true">
      {STARS.map((star, index) => (
        <i
          key={`star-${index}`}
          className="sky-star"
          style={{
            left: `${star.left.toFixed(2)}%`,
            top: `${star.top.toFixed(2)}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animationDelay: `${star.delay.toFixed(2)}s`,
          }}
        />
      ))}
      {FLAKES.map((flake, index) => (
        <i
          key={`flake-${index}`}
          className="flake"
          style={
            {
              left: `${flake.left.toFixed(2)}%`,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              opacity: flake.opacity.toFixed(3),
              animationDuration: `${flake.duration.toFixed(2)}s`,
              animationDelay: `${flake.delay.toFixed(2)}s`,
              '--drift': `${flake.drift.toFixed(2)}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
