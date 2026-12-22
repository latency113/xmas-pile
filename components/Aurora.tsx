'use client';

import { useEffect, useRef } from 'react';

const W = 512;
const H = 288;

const VERT_SRC = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p *= 2.05;
    a *= 0.5;
  }
  return v;
}

vec4 auroraCurtain(vec2 uv, float t, float offset, float heightScale, float strength) {
  float diag = 0.14 + (uv.x - 0.10) * 0.54 + offset;
  float hook = -0.095 * exp(-pow((uv.x - 0.24) / 0.095, 2.0)) * (1.0 - offset * 2.5);
  float wave =
    0.042 * sin(uv.x * 6.2 + t * 0.36 + offset * 4.0) +
    0.020 * cos(uv.x * 11.5 - t * 0.28);
  float base = diag + hook + wave;

  float dy = uv.y - base;
  // Tilted magnetic ray coordinate leaning slightly top-left
  vec2 rp = vec2(uv.x + dy * 0.28, dy);

  float n1 = fbm(vec2(rp.x * 7.5 + t * 0.07, rp.y * 1.4 - t * 0.06));
  float rays = fbm(vec2(rp.x * 19.0 - t * 0.05, rp.y * 0.8 + n1 * 1.6));
  float rayStructure = smoothstep(0.24, 0.82, rays * 0.72 + n1 * 0.42);

  float bottomFade = smoothstep(-0.075, 0.028, dy);
  float topDecay = exp(-max(0.0, dy) * (4.1 / heightScale + (1.0 - rayStructure) * 3.2));
  float horizMask = smoothstep(0.03, 0.22, uv.x) * (1.0 - smoothstep(0.82, 1.0, uv.x));
  float skyMask = 1.0 - smoothstep(0.78, 0.98, uv.y);

  float alpha = bottomFade * topDecay * (0.28 + 0.92 * rayStructure) * horizMask * skyMask * strength;

  float leftMix = 1.0 - smoothstep(0.10, 0.44, uv.x);
  float h = clamp(dy / (0.48 * heightScale), 0.0, 1.0);

  vec3 lime = vec3(0.44, 1.0, 0.50);
  vec3 emerald = vec3(0.10, 0.90, 0.54);
  vec3 teal = vec3(0.10, 0.76, 0.82);
  vec3 iceBlue = vec3(0.52, 0.76, 1.00);
  vec3 violet = vec3(0.58, 0.34, 0.95);

  vec3 lowCol = mix(emerald, lime, leftMix * (1.0 - smoothstep(0.0, 0.14, abs(dy))));
  vec3 col = mix(lowCol, teal, smoothstep(0.04, 0.28, h));
  col = mix(col, mix(iceBlue, violet, leftMix * 0.9), smoothstep(0.24, 0.76, h));

  return vec4(col * alpha, alpha);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float t = u_time;

  vec4 mainBand = auroraCurtain(uv, t, 0.0, 1.0, 0.92);
  vec4 upperBand = auroraCurtain(uv, t + 4.2, 0.16, 1.12, 0.52);

  // Soft luminous fold heart
  float foldDist = length((uv - vec2(0.24 + 0.015 * sin(t * 0.3), 0.15)) * vec2(1.0, 1.6));
  float foldGlow = exp(-foldDist * foldDist * 38.0) * 0.34;
  vec3 foldCol = vec3(0.32, 0.98, 0.56) * foldGlow;

  vec3 color = mainBand.rgb + upperBand.rgb * 0.85 + foldCol;
  float alpha = clamp(mainBand.a + upperBand.a * 0.65 + foldGlow, 0.0, 1.0);
  gl_FragColor = vec4(color, alpha);
}
`;

function initWebGL(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
  });
  if (!gl) return null;

  const compile = (type: number, src: string) => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  };

  const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
  if (!vs || !fs) return null;

  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  );

  const locPos = gl.getAttribLocation(prog, 'a_pos');
  const locRes = gl.getUniformLocation(prog, 'u_res');
  const locTime = gl.getUniformLocation(prog, 'u_time');

  gl.useProgram(prog);
  gl.enableVertexAttribArray(locPos);
  gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);
  gl.uniform2f(locRes, W, H);

  return {
    draw(time: number) {
      gl.viewport(0, 0, W, H);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(locTime, time);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    destroy() {
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}

export function Aurora() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = initWebGL(canvas);
    if (!renderer) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;
    const start = performance.now();

    const loop = (now: number) => {
      if (!document.hidden && !motionQuery.matches) {
        renderer.draw((now - start) * 0.001);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    const syncMotion = () => {
      window.cancelAnimationFrame(rafId);
      renderer.draw(0);
      if (!motionQuery.matches) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    syncMotion();
    motionQuery.addEventListener('change', syncMotion);
    return () => {
      window.cancelAnimationFrame(rafId);
      motionQuery.removeEventListener('change', syncMotion);
      renderer.destroy();
    };
  }, []);

  return (
    <div className="aurora" aria-hidden="true">
      <div className="aurora-glow" />
      <canvas ref={canvasRef} width={W} height={H} className="aurora-canvas" />
    </div>
  );
}
