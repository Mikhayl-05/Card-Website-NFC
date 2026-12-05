import React, { lazy, Suspense, useEffect, useRef, memo } from 'react';
import backdropDesktopWebp from '../assets/images/navy_aqua_backdrop.webp';
import backdropMobileWebp from '../assets/images/navy_aqua_backdrop_mobile.webp';
import { usePerformanceMode } from '../utils/performance';

const LazyDesktopBackdropLayers = lazy(() => import('./DesktopBackdropLayers'));

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  rgb: string;
  alpha: number;
  phase: number;
}

const PARTICLE_COLORS = [
  '66, 209, 229',  // Aqua
  '54, 125, 167',  // Ocean Blue
  '222, 210, 214', // Soft Blush
  '183, 167, 98',  // Muted Gold
  '176, 33, 79',   // Crimson
];

const StaticGeometricSvg = memo(function StaticGeometricSvg() {
  return (
    <svg
      className="absolute inset-0 h-full w-full opacity-[0.16]"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 1440 900"
      fill="none"
    >
      <defs>
        <linearGradient id="geom-aqua" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#42D1E5" stopOpacity="0.68" />
          <stop offset="50%" stopColor="#5B95B5" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#B7A762" stopOpacity="0.45" />
        </linearGradient>
      </defs>
      <circle cx="1160" cy="180" r="240" stroke="url(#geom-aqua)" strokeWidth="1" />
      <circle
        cx="1160"
        cy="180"
        r="150"
        stroke="#5B95B5"
        strokeOpacity="0.45"
        strokeWidth="1"
        strokeDasharray="4 6"
      />
      <circle
        cx="220"
        cy="740"
        r="210"
        stroke="#367DA7"
        strokeOpacity="0.45"
        strokeWidth="1"
        strokeDasharray="6 8"
      />
      <line x1="0" y1="680" x2="920" y2="0" stroke="url(#geom-aqua)" strokeWidth="1" />
      <line
        x1="480"
        y1="900"
        x2="1440"
        y2="210"
        stroke="#5B95B5"
        strokeOpacity="0.28"
        strokeWidth="1"
      />
    </svg>
  );
});

const StaticBackdropShell = memo(function StaticBackdropShell() {
  return (
    <>
      <div className="absolute inset-0">
        <picture>
          <source media="(max-width: 767px)" srcSet={backdropMobileWebp} type="image/webp" />
          <img
            src={backdropDesktopWebp}
            alt=""
            width={768}
            height={429}
            draggable={false}
            className="h-full w-full object-cover opacity-22"
            loading="eager"
            decoding="async"
          />
        </picture>
      </div>

      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 88% 78% at 50% 35%, rgba(25, 31, 76, 0.42) 0%, rgba(18, 23, 59, 0.88) 72%, rgba(12, 16, 44, 0.98) 100%)',
        }}
      />

      <div
        className="absolute -left-24 -top-24 h-[360px] w-[360px] rounded-full opacity-40"
        style={{
          background:
            'radial-gradient(circle, rgba(54, 125, 167, 0.58) 0%, rgba(54, 125, 167, 0.18) 42%, transparent 72%)',
        }}
      />
      <div
        className="absolute -right-24 top-1/5 h-[320px] w-[320px] rounded-full opacity-35"
        style={{
          background:
            'radial-gradient(circle, rgba(66, 209, 229, 0.48) 0%, rgba(66, 209, 229, 0.14) 42%, transparent 72%)',
        }}
      />
      <div
        className="absolute -bottom-24 left-1/6 h-[300px] w-[300px] rounded-full opacity-28"
        style={{
          background:
            'radial-gradient(circle, rgba(176, 33, 79, 0.45) 0%, rgba(176, 33, 79, 0.12) 42%, transparent 72%)',
        }}
      />

      <StaticGeometricSvg />
    </>
  );
});

export const GeometricBackdrop = memo(function GeometricBackdrop() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { mode, isFinePointer, isMobileMode, isLiteMode, prefersReduced } =
    usePerformanceMode();

  const enableCanvas = !isLiteMode && !prefersReduced;

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || !enableCanvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let rafId = 0;
    let startTimeoutId = 0;
    let idleId = 0;
    let disposed = false;
    let isVisibleInViewport = true;
    let isTabVisible = !document.hidden;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let tick = 0;
    let lastFrameTime = 0;
    const minFrameMs = isMobileMode ? 33 : 16;
    const pointer = { x: -9999, y: -9999 };

    const particleCount = isMobileMode ? 10 : width >= 1024 ? 26 : 18;
    const maxDist = isMobileMode ? 105 : 135;
    const maxDistSq = maxDist * maxDist;
    const pointerRadiusSq = 150 * 150;

    const applySize = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      const dpr = isMobileMode ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      width = nextW;
      height = nextH;
      canvas.width = Math.round(nextW * dpr);
      canvas.height = Math.round(nextH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    applySize();

    const particles: Particle[] = Array.from({ length: particleCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.36,
      vy: -(Math.random() * 0.22 + 0.08),
      r: Math.random() * 1.6 + 0.9,
      rgb: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
      alpha: Math.random() * 0.38 + 0.24,
      phase: Math.random() * Math.PI * 2,
    }));

    const onMouseMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };

    const onMouseLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        if (w !== width || Math.abs(h - height) > 90) {
          applySize();
        }
      }, 160);
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const draw = (now: number) => {
      if (disposed || !isTabVisible || !isVisibleInViewport) {
        rafId = 0;
        return;
      }

      if (now - lastFrameTime < minFrameMs) {
        rafId = window.requestAnimationFrame(draw);
        return;
      }
      const dtFactor = lastFrameTime ? Math.min((now - lastFrameTime) / 16.67, 2.5) : 1;
      lastFrameTime = now;
      tick += 0.014 * dtFactor;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        let highlight = 0;

        if (!isMobileMode && isFinePointer) {
          const dxp = p.x - pointer.x;
          const dyp = p.y - pointer.y;
          const distPSq = dxp * dxp + dyp * dyp;
          if (distPSq < pointerRadiusSq && distPSq > 1) {
            const distP = Math.sqrt(distPSq);
            const ratio = 1 - distP / 150;
            const force = ratio * 0.045;
            p.vx += (dxp / distP) * force;
            p.vy += (dyp / distP) * force;
            highlight = 0.32 * ratio;
          }
        }

        p.x += (p.vx + Math.sin(tick + p.phase) * 0.14) * dtFactor;
        p.y += (p.vy + Math.cos(tick * 0.8 + p.phase) * 0.07) * dtFactor;

        p.vx *= 0.99;
        p.vy = p.vy * 0.99 - 0.0015;
        if (p.vy < -0.5) p.vy = -0.32;

        if (p.x < -20) p.x = width + 20;
        else if (p.x > width + 20) p.x = -20;

        if (p.y < -20) {
          p.y = height + 20;
          p.x = Math.random() * width;
        } else if (p.y > height + 20) {
          p.y = -20;
        }

        const pulseAlpha = p.alpha + Math.sin(tick * 1.5 + p.phase) * 0.1;
        const finalAlpha = Math.max(0.12, Math.min(pulseAlpha + highlight, 0.88));

        if (!isMobileMode && (p.r > 1.8 || highlight > 0.1)) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, (p.r + highlight * 1.4) * 2.2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.rgb},${(finalAlpha * 0.15).toFixed(2)})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + highlight * 1.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.rgb},${finalAlpha.toFixed(2)})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < maxDistSq) {
            const lineAlpha = (1 - Math.sqrt(distSq) / maxDist) * 0.15;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(66,209,229,${lineAlpha.toFixed(2)})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
        }
      }

      rafId = window.requestAnimationFrame(draw);
    };

    const startLoop = () => {
      if (!disposed && !rafId && isTabVisible && isVisibleInViewport) {
        lastFrameTime = 0;
        rafId = window.requestAnimationFrame(draw);
      }
    };

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisibleInViewport = entries[0]?.isIntersecting ?? true;
        if (isVisibleInViewport) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(container);

    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    if (!isMobileMode && isFinePointer) {
      window.addEventListener('mousemove', onMouseMove, { passive: true });
      document.addEventListener('mouseleave', onMouseLeave);
    }

    // Defer initial canvas loop until after first paint / idle so hydration & LCP stay unblocked
    const ric = (window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    }).requestIdleCallback;

    if (ric) {
      idleId = ric(startLoop, { timeout: 220 });
    } else {
      startTimeoutId = window.setTimeout(startLoop, 120);
    }

    return () => {
      disposed = true;
      stopLoop();
      window.clearTimeout(startTimeoutId);
      if (idleId) {
        (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback?.(
          idleId
        );
      }
      window.clearTimeout(resizeTimer);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [enableCanvas, isMobileMode, isFinePointer]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      aria-hidden="true"
    >
      {mode === 'desktop' ? (
        <Suspense fallback={<StaticBackdropShell />}>
          <LazyDesktopBackdropLayers />
        </Suspense>
      ) : (
        <StaticBackdropShell />
      )}

      {enableCanvas && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full opacity-85"
        />
      )}
    </div>
  );
});
