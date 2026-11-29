import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'motion/react';
import { useFinePointer } from './MotionPrimitives';

type CursorMode = 'default' | 'interactive' | 'featured' | 'avatar';

export function CursorSpotlight() {
  const isFinePointer = useFinePointer();
  const prefersReduced = useReducedMotion();
  const active = isFinePointer && !prefersReduced;

  const cursorX = useMotionValue(-120);
  const cursorY = useMotionValue(-120);

  const ringX = useSpring(cursorX, { stiffness: 260, damping: 26, mass: 0.5 });
  const ringY = useSpring(cursorY, { stiffness: 260, damping: 26, mass: 0.5 });

  const glowX = useSpring(cursorX, { stiffness: 120, damping: 28, mass: 0.9 });
  const glowY = useSpring(cursorY, { stiffness: 120, damping: 28, mass: 0.9 });

  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');

  useEffect(() => {
    if (!active) return;

    const handleMove = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const cursorZone = target?.closest('[data-cursor]')?.getAttribute('data-cursor');
      if (cursorZone === 'featured') {
        setMode('featured');
      } else if (cursorZone === 'avatar') {
        setMode('avatar');
      } else if (target?.closest('a, button')) {
        setMode('interactive');
      } else {
        setMode('default');
      }
    };

    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);
    const handleLeave = () => setVisible(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mousedown', handleDown, { passive: true });
    window.addEventListener('mouseup', handleUp, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [active, cursorX, cursorY]);

  if (!active) return null;

  const ringSize =
    mode === 'featured' ? 48 : mode === 'avatar' ? 44 : mode === 'interactive' ? 38 : 26;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {/* Ambient cursor-following Navy-Aqua radial light */}
      <motion.div
        className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          left: glowX,
          top: glowY,
          width: 440,
          height: 440,
          background:
            'radial-gradient(circle, rgba(66, 209, 229, 0.085) 0%, rgba(54, 125, 167, 0.035) 38%, transparent 70%)',
        }}
        animate={{ opacity: visible ? 1 : 0 }}
        transition={{ duration: 0.25 }}
      />

      {/* Contextual Aqua Glass follower ring */}
      <motion.div
        className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border backdrop-blur-[1px]"
        style={{
          left: ringX,
          top: ringY,
          borderColor:
            mode === 'featured'
              ? 'rgba(66, 209, 229, 0.72)'
              : mode === 'avatar'
              ? 'rgba(183, 167, 98, 0.7)'
              : mode === 'interactive'
              ? 'rgba(66, 209, 229, 0.55)'
              : 'rgba(91, 149, 181, 0.35)',
          backgroundColor:
            mode === 'interactive' || mode === 'featured'
              ? 'rgba(66, 209, 229, 0.06)'
              : 'transparent',
        }}
        animate={{
          width: ringSize,
          height: ringSize,
          scale: pressed ? 0.82 : 1,
          opacity: visible ? 1 : 0,
        }}
        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      />

      {/* Crisp center reticle dot */}
      <motion.div
        className="absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#42D1E5]"
        style={{ left: cursorX, top: cursorY }}
        animate={{
          scale: pressed ? 1.6 : mode === 'default' ? 1 : 0.65,
          opacity: visible ? 0.9 : 0,
        }}
        transition={{ duration: 0.12 }}
      />
    </div>
  );
}
