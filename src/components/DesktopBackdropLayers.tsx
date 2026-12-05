import React, { useEffect, memo } from 'react';
import {
  m,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import backdropDesktopWebp from '../assets/images/navy_aqua_backdrop.webp';
import backdropMobileWebp from '../assets/images/navy_aqua_backdrop_mobile.webp';

const DesktopGeometricSvg = memo(function DesktopGeometricSvg() {
  return (
    <svg
      className="absolute inset-0 h-full w-full opacity-[0.16]"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 1440 900"
      fill="none"
    >
      <defs>
        <linearGradient id="geom-aqua-desktop" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#42D1E5" stopOpacity="0.68" />
          <stop offset="50%" stopColor="#5B95B5" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#B7A762" stopOpacity="0.45" />
        </linearGradient>
      </defs>
      <circle cx="1160" cy="180" r="240" stroke="url(#geom-aqua-desktop)" strokeWidth="1" />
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
      <line x1="0" y1="680" x2="920" y2="0" stroke="url(#geom-aqua-desktop)" strokeWidth="1" />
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

const DesktopBackdropLayers = memo(function DesktopBackdropLayers() {
  const { scrollY } = useScroll();
  const scrollShiftBg = useTransform(scrollY, [0, 800], [0, -40]);
  const scrollShiftSvg = useTransform(scrollY, [0, 800], [0, -60]);
  const scrollRotateSvg = useTransform(scrollY, [0, 800], [0, 10]);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const smoothX = useSpring(px, { stiffness: 60, damping: 24, mass: 1 });
  const smoothY = useSpring(py, { stiffness: 60, damping: 24, mass: 1 });

  const bgMoveX = useTransform(smoothX, [-1, 1], [14, -14]);
  const bgMoveY = useTransform(smoothY, [-1, 1], [10, -10]);
  const orbMoveX = useTransform(smoothX, [-1, 1], [-22, 22]);
  const orbMoveY = useTransform(smoothY, [-1, 1], [-18, 18]);

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      px.set((e.clientX / window.innerWidth) * 2 - 1);
      py.set((e.clientY / window.innerHeight) * 2 - 1);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, [px, py]);

  return (
    <>
      <m.div
        className="absolute -inset-8"
        style={{ x: bgMoveX, y: bgMoveY, translateY: scrollShiftBg, scale: 1.06 }}
      >
        <picture>
          <source media="(max-width: 767px)" srcSet={backdropMobileWebp} type="image/webp" />
          <img
            src={backdropDesktopWebp}
            alt=""
            width={1376}
            height={768}
            draggable={false}
            className="h-full w-full object-cover opacity-30 mix-blend-screen"
            loading="eager"
            decoding="async"
          />
        </picture>
      </m.div>

      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 88% 78% at 50% 35%, rgba(25, 31, 76, 0.36) 0%, rgba(18, 23, 59, 0.86) 72%, rgba(12, 16, 44, 0.98) 100%)',
        }}
      />

      <m.div className="absolute inset-0" style={{ x: orbMoveX, y: orbMoveY }}>
        <m.div
          className="absolute -left-40 -top-36 h-[640px] w-[640px] rounded-full opacity-40"
          style={{
            background:
              'radial-gradient(circle, rgba(54, 125, 167, 0.65) 0%, rgba(54, 125, 167, 0.22) 38%, transparent 70%)',
          }}
          animate={{ x: [0, 56, -18, 0], y: [0, 34, 60, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        />

        <m.div
          className="absolute -right-36 top-1/6 h-[580px] w-[580px] rounded-full opacity-35"
          style={{
            background:
              'radial-gradient(circle, rgba(66, 209, 229, 0.55) 0%, rgba(66, 209, 229, 0.16) 40%, transparent 70%)',
          }}
          animate={{ x: [0, -64, 20, 0], y: [0, 50, -28, 0] }}
          transition={{ duration: 21, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        />

        <div
          className="absolute bottom-[-180px] left-1/5 h-[540px] w-[540px] rounded-full opacity-30"
          style={{
            background:
              'radial-gradient(circle, rgba(176, 33, 79, 0.52) 0%, rgba(176, 33, 79, 0.14) 40%, transparent 70%)',
          }}
        />

        <div
          className="absolute bottom-4 right-1/6 h-[400px] w-[400px] rounded-full opacity-22"
          style={{
            background:
              'radial-gradient(circle, rgba(183, 167, 98, 0.45) 0%, rgba(183, 167, 98, 0.12) 38%, transparent 70%)',
          }}
        />
      </m.div>

      <m.div
        className="absolute inset-0"
        style={{ y: scrollShiftSvg, rotate: scrollRotateSvg }}
      >
        <DesktopGeometricSvg />
      </m.div>
    </>
  );
});

export default DesktopBackdropLayers;
