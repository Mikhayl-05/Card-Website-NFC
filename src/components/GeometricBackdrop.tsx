import React, { useEffect, useRef } from 'react';
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'motion/react';
import backdropImg from '../assets/images/navy_aqua_backdrop_1795969515693.jpg';
import { useFinePointer } from './MotionPrimitives';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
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

export function GeometricBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReduced = useReducedMotion();
  const isFinePointer = useFinePointer();

  const { scrollY } = useScroll();
  const scrollShiftBg = useTransform(scrollY, [0, 800], [0, -45]);
  const scrollShiftSvg = useTransform(scrollY, [0, 800], [0, -70]);
  const scrollRotateSvg = useTransform(scrollY, [0, 800], [0, 12]);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const smoothX = useSpring(px, { stiffness: 60, damping: 24, mass: 1 });
  const smoothY = useSpring(py, { stiffness: 60, damping: 24, mass: 1 });

  const bgMoveX = useTransform(smoothX, [-1, 1], [16, -16]);
  const bgMoveY = useTransform(smoothY, [-1, 1], [12, -12]);
  const orbMoveX = useTransform(smoothX, [-1, 1], [-26, 26]);
  const orbMoveY = useTransform(smoothY, [-1, 1], [-20, 20]);

  useEffect(() => {
    if (prefersReduced || !isFinePointer) return;

    const handleMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      px.set(nx);
      py.set(ny);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, [prefersReduced, isFinePointer, px, py]);

  // Dynamic interactive particle & wave field
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReduced) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let tick = 0;
    const pointer = { x: -9999, y: -9999 };
    const isMobile = width < 768;
    const count = isMobile ? 22 : 40;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.42,
      vy: -(Math.random() * 0.25 + 0.1),
      r: Math.random() * 1.9 + 0.9,
      color: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
      alpha: Math.random() * 0.42 + 0.22,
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

    window.addEventListener('resize', resize);
    if (isFinePointer) {
      window.addEventListener('mousemove', onMouseMove, { passive: true });
      document.addEventListener('mouseleave', onMouseLeave);
    }

    const draw = () => {
      if (document.hidden) {
        rafId = window.requestAnimationFrame(draw);
        return;
      }

      tick += 0.015;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        const dxp = p.x - pointer.x;
        const dyp = p.y - pointer.y;
        const distP = Math.hypot(dxp, dyp);
        if (distP < 160 && distP > 1) {
          const force = (1 - distP / 160) * 0.05;
          p.vx += (dxp / distP) * force;
          p.vy += (dyp / distP) * force;
        }

        // Gentle organic wave sway
        p.x += p.vx + Math.sin(tick + p.phase) * 0.16;
        p.y += p.vy + Math.cos(tick * 0.8 + p.phase) * 0.08;

        p.vx *= 0.99;
        p.vy = p.vy * 0.99 - 0.002;
        if (p.vy < -0.55) p.vy = -0.35;

        if (p.x < -24) p.x = width + 24;
        if (p.x > width + 24) p.x = -24;
        if (p.y < -24) {
          p.y = height + 24;
          p.x = Math.random() * width;
        }
        if (p.y > height + 24) p.y = -24;

        const pulseAlpha = p.alpha + Math.sin(tick * 1.6 + p.phase) * 0.12;
        const highlight = distP < 160 ? 0.35 * (1 - distP / 160) : 0;
        const finalAlpha = Math.max(0.1, Math.min(pulseAlpha + highlight, 0.9));

        // Soft halo on brighter particles
        if (p.r > 1.8 || highlight > 0.1) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, (p.r + highlight * 1.5) * 2.4, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.color}, ${finalAlpha * 0.16})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + highlight * 1.4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${finalAlpha})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 140) {
            const lineAlpha = (1 - dist / 140) * 0.16;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(66, 209, 229, ${lineAlpha})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
        }
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [prefersReduced, isFinePointer]);

  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      aria-hidden="true"
    >
      {/* Parallax architectural glass backdrop texture */}
      <motion.div
        className="absolute -inset-8"
        style={
          prefersReduced
            ? undefined
            : { x: bgMoveX, y: bgMoveY, translateY: scrollShiftBg, scale: 1.06 }
        }
      >
        <img
          src={backdropImg}
          alt=""
          className="h-full w-full object-cover opacity-30 mix-blend-screen"
          loading="eager"
          decoding="async"
        />
      </motion.div>

      {/* Navy foundation vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 88% 78% at 50% 35%, rgba(25, 31, 76, 0.36) 0%, rgba(18, 23, 59, 0.86) 72%, rgba(12, 16, 44, 0.98) 100%)',
        }}
      />

      {/* Dynamic Drifting Aurora & Mesh Gradient Waves */}
      <motion.div
        className="absolute inset-0"
        style={prefersReduced ? undefined : { x: orbMoveX, y: orbMoveY }}
      >
        {/* Ocean Blue drifting wave */}
        <motion.div
          className="absolute -left-32 -top-28 h-[480px] w-[480px] rounded-full opacity-35 blur-[110px]"
          style={{ background: 'radial-gradient(circle, #367DA7 0%, transparent 70%)' }}
          animate={
            prefersReduced
              ? undefined
              : {
                  x: [0, 75, -25, 0],
                  y: [0, 45, 80, 0],
                  scale: [1, 1.16, 0.96, 1],
                }
          }
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Aqua aurora current */}
        <motion.div
          className="absolute -right-24 top-1/5 h-[420px] w-[420px] rounded-full opacity-28 blur-[120px]"
          style={{ background: 'radial-gradient(circle, #42D1E5 0%, transparent 72%)' }}
          animate={
            prefersReduced
              ? undefined
              : {
                  x: [0, -85, 25, 0],
                  y: [0, 65, -35, 0],
                  scale: [1, 1.14, 0.94, 1],
                }
          }
          transition={{ duration: 19, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        />

        {/* Crimson subtle horizon glow */}
        <motion.div
          className="absolute bottom-[-130px] left-1/4 h-[380px] w-[380px] rounded-full opacity-24 blur-[120px]"
          style={{ background: 'radial-gradient(circle, #B0214F 0%, transparent 72%)' }}
          animate={
            prefersReduced
              ? undefined
              : {
                  x: [0, 90, -40, 0],
                  y: [0, -50, 15, 0],
                  scale: [1, 1.12, 0.95, 1],
                }
          }
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut', delay: 2.5 }}
        />

        {/* Muted Gold warm caustic accent */}
        <motion.div
          className="absolute bottom-12 right-1/5 h-[260px] w-[260px] rounded-full opacity-16 blur-[95px]"
          style={{ background: 'radial-gradient(circle, #B7A762 0%, transparent 72%)' }}
          animate={
            prefersReduced
              ? undefined
              : {
                  x: [0, -55, 35, 0],
                  y: [0, -40, 30, 0],
                  scale: [1, 1.2, 0.92, 1],
                }
          }
          transition={{ duration: 17, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
        />

        {/* Diagonal drifting glass light ribbon */}
        {!prefersReduced && (
          <motion.div
            className="absolute -left-1/4 top-1/3 h-[180px] w-[150%] -rotate-12 opacity-[0.09] blur-[45px]"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, #42D1E5 35%, #5B95B5 55%, #B7A762 72%, transparent 100%)',
            }}
            animate={{
              x: ['-12%', '12%', '-12%'],
              y: [-20, 28, -20],
              opacity: [0.06, 0.13, 0.06],
            }}
            transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
      </motion.div>

      {/* Interactive particle constellation & wave canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full opacity-85"
      />

      {/* Animated geometric SVG linework linked to scroll */}
      <motion.svg
        className="absolute inset-0 h-full w-full opacity-[0.18]"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
        viewBox="0 0 1440 900"
        fill="none"
        style={
          prefersReduced
            ? undefined
            : { y: scrollShiftSvg, rotate: scrollRotateSvg }
        }
      >
        <defs>
          <linearGradient id="geom-aqua" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#42D1E5" stopOpacity="0.68" />
            <stop offset="50%" stopColor="#5B95B5" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#B7A762" stopOpacity="0.45" />
          </linearGradient>
        </defs>
        <motion.circle
          cx="1160"
          cy="180"
          r="240"
          stroke="url(#geom-aqua)"
          strokeWidth="1"
          initial={prefersReduced ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
        />
        <motion.circle
          cx="1160"
          cy="180"
          r="150"
          stroke="#5B95B5"
          strokeOpacity="0.45"
          strokeWidth="1"
          strokeDasharray="4 6"
          style={{ transformOrigin: '1160px 180px' }}
          animate={prefersReduced ? undefined : { rotate: 360 }}
          transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
        />
        <motion.circle
          cx="220"
          cy="740"
          r="210"
          stroke="#367DA7"
          strokeOpacity="0.45"
          strokeWidth="1"
          strokeDasharray="6 8"
          style={{ transformOrigin: '220px 740px' }}
          animate={prefersReduced ? undefined : { rotate: -360 }}
          transition={{ duration: 64, repeat: Infinity, ease: 'linear' }}
        />
        <motion.line
          x1="0"
          y1="680"
          x2="920"
          y2="0"
          stroke="url(#geom-aqua)"
          strokeWidth="1"
          initial={prefersReduced ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.2, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        />
        <motion.line
          x1="480"
          y1="900"
          x2="1440"
          y2="210"
          stroke="#5B95B5"
          strokeOpacity="0.28"
          strokeWidth="1"
          initial={prefersReduced ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.2, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
        />
      </motion.svg>
    </div>
  );
}
