"use client";

import { useEffect, useRef } from "react";

export type CelebrationMode = "burst" | "party";

type Props = {
  mode: CelebrationMode;
  reducedMotion: boolean;
  onComplete?: () => void;
};

type Shape = "rect" | "ribbon" | "circle" | "star" | "heart";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  size: number;
  color: string;
  shape: Shape;
  rotation: number;
  vRot: number;
  tilt: number;
  vTilt: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  alpha: number;
  life: number;
  maxLife: number;
};

const PALETTE = [
  "#ff5c8d",
  "#ffd166",
  "#ff8fb3",
  "#74c0fc",
  "#8ce99a",
  "#d0bfff",
  "#ffa94d",
  "#fff0b8",
  "#f783ac",
];

function createParticle(
  x: number,
  y: number,
  angle: number,
  speed: number,
  overrides: Partial<Particle> = {},
): Particle {
  const shapes: Shape[] = ["rect", "rect", "ribbon", "circle", "star", "heart"];
  const shape = overrides.shape ?? shapes[Math.floor(Math.random() * shapes.length)];
  return {
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    gravity: overrides.gravity ?? 0.24 + Math.random() * 0.12,
    drag: overrides.drag ?? 0.982,
    size: overrides.size ?? (shape === "ribbon" ? 11 + Math.random() * 7 : 6 + Math.random() * 6),
    color: overrides.color ?? PALETTE[Math.floor(Math.random() * PALETTE.length)],
    shape,
    rotation: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.2,
    tilt: Math.random() * Math.PI * 2,
    vTilt: 0.08 + Math.random() * 0.14,
    swayAmp: 0.35 + Math.random() * 0.65,
    swayFreq: 0.04 + Math.random() * 0.04,
    phase: Math.random() * Math.PI * 2,
    alpha: 1,
    life: 0,
    maxLife: overrides.maxLife ?? 170 + Math.random() * 70,
  };
}

function drawStar(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const radius = i % 2 === 0 ? r : r * 0.45;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const px = Math.cos(angle) * radius;
    const py = Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function drawHeart(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  const topY = -r * 0.35;
  ctx.moveTo(0, r * 0.75);
  ctx.bezierCurveTo(-r * 1.1, r * 0.1, -r * 0.95, -r * 0.9, 0, topY);
  ctx.bezierCurveTo(r * 0.95, -r * 0.9, r * 1.1, r * 0.1, 0, r * 0.75);
  ctx.closePath();
  ctx.fill();
}

export default function CelebrationCanvas({ mode, reducedMotion, onComplete }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const particles: Particle[] = [];
    const scaleCount = (n: number) => (reducedMotion ? Math.max(12, Math.round(n * 0.35)) : n);

    const spawnCannon = (originX: number, originY: number, baseAngle: number, spread: number, count: number, powerScale = 1) => {
      const minDim = Math.min(width, height);
      const total = scaleCount(count);
      for (let i = 0; i < total; i += 1) {
        const angle = baseAngle + (Math.random() - 0.5) * spread;
        const speed = (minDim * 0.017 + Math.random() * minDim * 0.022) * powerScale;
        particles.push(createParticle(originX, originY, angle, speed));
      }
    };

    const spawnRadial = (cx: number, cy: number, count: number, powerScale = 1) => {
      const minDim = Math.min(width, height);
      const total = scaleCount(count);
      for (let i = 0; i < total; i += 1) {
        const angle = (i / total) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        const speed = (4 + Math.random() * minDim * 0.018) * powerScale;
        particles.push(
          createParticle(cx, cy, angle, speed, {
            gravity: 0.18 + Math.random() * 0.1,
            maxLife: 150 + Math.random() * 60,
          }),
        );
      }
    };

    const spawnTopShower = (count: number) => {
      for (let i = 0; i < count; i += 1) {
        particles.push(
          createParticle(Math.random() * width, -15 - Math.random() * 40, Math.PI / 2 + (Math.random() - 0.5) * 0.4, 2 + Math.random() * 4, {
            gravity: 0.09 + Math.random() * 0.06,
            drag: 0.99,
            maxLife: 220 + Math.random() * 80,
          }),
        );
      }
    };

    const timers: number[] = [];

    if (mode === "burst") {
      spawnRadial(width * 0.5, height * 0.48, 72, 0.95);
      spawnCannon(width * 0.18, height * 0.85, -Math.PI * 0.36, 0.45, 28, 0.9);
      spawnCannon(width * 0.82, height * 0.85, -Math.PI * 0.64, 0.45, 28, 0.9);
    } else {
      // Stage 1 (t=0): Dual side party popper cannons!
      spawnCannon(width * 0.05, height * 0.88, -Math.PI * 0.34, 0.48, 110, 1.12);
      spawnCannon(width * 0.95, height * 0.88, -Math.PI * 0.66, 0.48, 110, 1.12);

      // Stage 2 (t=380ms): Center heart & star celebratory burst
      timers.push(
        window.setTimeout(() => {
          spawnRadial(width * 0.5, height * 0.44, 95, 1.05);
        }, 380),
      );

      // Stage 3 (t=1050ms): Second cross-cannon volley + gentle top confetti rain
      timers.push(
        window.setTimeout(() => {
          spawnCannon(width * 0.06, height * 0.72, -Math.PI * 0.25, 0.42, 65, 1.0);
          spawnCannon(width * 0.94, height * 0.72, -Math.PI * 0.75, 0.42, 65, 1.0);
          spawnTopShower(55);
        }, 1050),
      );
    }

    let rafId = 0;
    const maxDuration = mode === "party" ? 4600 : 2500;
    const startTime = performance.now();

    const render = (now: number) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life += 1;
        p.vx = p.vx * p.drag + Math.sin(p.life * p.swayFreq + p.phase) * p.swayAmp * 0.14;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;
        p.tilt += p.vTilt;

        const remainingRatio = Math.max(0, 1 - p.life / p.maxLife);
        p.alpha = remainingRatio < 0.25 ? remainingRatio / 0.25 : 1;

        if (p.life >= p.maxLife || p.y > height + 60) {
          particles.splice(i, 1);
          continue;
        }

        const scaleX = Math.cos(p.tilt);
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(Math.max(0.22, Math.abs(scaleX)), 1);
        ctx.fillStyle = p.color;

        if (p.shape === "rect") {
          ctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
        } else if (p.shape === "ribbon") {
          ctx.fillRect(-p.size * 0.7, -p.size * 0.18, p.size * 1.4, p.size * 0.36);
        } else if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.38, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === "star") {
          drawStar(ctx, p.size * 0.52);
        } else {
          drawHeart(ctx, p.size * 0.55);
        }
        ctx.restore();
      }

      if (particles.length > 0 && elapsed < maxDuration + 1500) {
        rafId = window.requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
        onComplete?.();
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [mode, reducedMotion, onComplete]);

  return (
    <div className="celebration-layer" aria-hidden="true">
      <canvas ref={canvasRef} className="celebration-canvas" />
      {mode === "party" && !reducedMotion && (
        <>
          <div className="cannon-popper cannon-left">
            <span className="cannon-cone">🎉</span>
            <span className="cannon-flash" />
          </div>
          <div className="cannon-popper cannon-right">
            <span className="cannon-cone">🎉</span>
            <span className="cannon-flash" />
          </div>
        </>
      )}
    </div>
  );
}
