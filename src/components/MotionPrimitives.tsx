import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
  type HTMLMotionProps,
} from 'motion/react';

export function useFinePointer(): boolean {
  const [isFine, setIsFine] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setIsFine(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return isFine;
}

interface TiltSpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  maxTilt?: number;
  magneticStrength?: number;
  as?: 'div' | 'section';
  ariaLabel?: string;
}

export function TiltSpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(66, 209, 229, 0.16)',
  maxTilt = 6,
  magneticStrength = 0,
  as = 'div',
  ariaLabel,
}: TiltSpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const isFinePointer = useFinePointer();
  const prefersReduced = useReducedMotion();
  const enabled = isFinePointer && !prefersReduced;

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(50);
  const [isHovered, setIsHovered] = useState(false);

  const springConfig = { stiffness: 260, damping: 24, mass: 0.6 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(smoothY, [0, 1], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smoothX, [0, 1], [-maxTilt, maxTilt]);
  const translateX = useTransform(smoothX, [0, 1], [-magneticStrength, magneticStrength]);
  const translateY = useTransform(smoothY, [0, 1], [-magneticStrength, magneticStrength]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!enabled || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const nx = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
      const ny = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);
      mouseX.set(nx);
      mouseY.set(ny);
      spotX.set(nx * 100);
      spotY.set(ny * 100);
    },
    [enabled, mouseX, mouseY, spotX, spotY]
  );

  const handleMouseEnter = useCallback(() => {
    if (enabled) setIsHovered(true);
  }, [enabled]);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
  }, [mouseX, mouseY]);

  const spotlightBg = useTransform(
    [spotX, spotY],
    ([x, y]) =>
      `radial-gradient(380px circle at ${x}% ${y}%, ${spotlightColor}, transparent 68%)`
  );

  const Component = as === 'section' ? motion.section : motion.div;

  return (
    <div style={{ perspective: '1100px' }} className="h-full">
      <Component
        ref={cardRef}
        aria-label={ariaLabel}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={
          enabled
            ? {
                rotateX,
                rotateY,
                x: magneticStrength > 0 ? translateX : 0,
                y: magneticStrength > 0 ? translateY : 0,
                transformStyle: 'preserve-3d',
              }
            : undefined
        }
        whileTap={prefersReduced ? undefined : { scale: 0.988 }}
        transition={{ type: 'spring', stiffness: 400, damping: 28 }}
        className={`relative ${className}`}
      >
        {/* Mouse-following specular spotlight overlay */}
        {enabled && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 rounded-[inherit]"
            style={{ background: spotlightBg }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.2 }}
          />
        )}
        {children}
      </Component>
    </div>
  );
}

interface MagneticItemProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}

export function MagneticItem({
  children,
  strength = 6,
  className = '',
  ...props
}: MagneticItemProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isFinePointer = useFinePointer();
  const prefersReduced = useReducedMotion();
  const enabled = isFinePointer && !prefersReduced;

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 320, damping: 22, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 320, damping: 22, mass: 0.4 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={enabled ? { x: springX, y: springY } : undefined}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

interface ScrambleTextProps {
  text: string;
  className?: string;
  delayMs?: number;
}

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export function ScrambleText({ text, className = '', delayMs = 80 }: ScrambleTextProps) {
  const prefersReduced = useReducedMotion();
  const [displayed, setDisplayed] = useState(text);

  useEffect(() => {
    if (prefersReduced) {
      setDisplayed(text);
      return;
    }

    let frameId = 0;
    let startTime = 0;
    const duration = 520;

    const timeout = window.setTimeout(() => {
      const step = (now: number) => {
        if (!startTime) startTime = now;
        const progress = Math.min((now - startTime) / duration, 1);
        const revealedCount = Math.floor(progress * text.length);

        const next = text
          .split('')
          .map((char, idx) => {
            if (char === ' ') return ' ';
            if (idx < revealedCount) return char;
            return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
          })
          .join('');

        setDisplayed(next);

        if (progress < 1) {
          frameId = window.requestAnimationFrame(step);
        } else {
          setDisplayed(text);
        }
      };

      frameId = window.requestAnimationFrame(step);
    }, delayMs);

    return () => {
      window.clearTimeout(timeout);
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [text, delayMs, prefersReduced]);

  return <span className={className}>{displayed}</span>;
}

interface SplitCharactersProps {
  text: string;
  className?: string;
  stagger?: number;
  delay?: number;
}

export function SplitCharacters({
  text,
  className = '',
  stagger = 0.035,
  delay = 0.08,
}: SplitCharactersProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={`inline-block ${className}`} aria-label={text}>
      {text.split('').map((char, i) => (
        <motion.span
          key={`${char}-${i}`}
          aria-hidden="true"
          className="inline-block"
          initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{
            duration: 0.42,
            delay: delay + i * stagger,
            ease: [0.16, 1, 0.3, 1],
          }}
        >
          {char === ' ' ? '\u00A0' : char}
        </motion.span>
      ))}
    </span>
  );
}

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  direction?: 'up' | 'down' | 'left' | 'right' | 'scale';
  delay?: number;
  duration?: number;
  blur?: boolean;
  amount?: number;
}

export function ScrollReveal({
  children,
  className = '',
  direction = 'up',
  delay = 0,
  duration = 0.56,
  blur = true,
  amount = 0.12,
}: ScrollRevealProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const initialOffset =
    direction === 'up'
      ? { y: 26, x: 0, scale: 1 }
      : direction === 'down'
      ? { y: -22, x: 0, scale: 1 }
      : direction === 'left'
      ? { x: 26, y: 0, scale: 1 }
      : direction === 'right'
      ? { x: -26, y: 0, scale: 1 }
      : { x: 0, y: 14, scale: 0.94 };

  return (
    <motion.div
      initial={{
        opacity: 0,
        ...initialOffset,
        filter: blur ? 'blur(8px)' : 'blur(0px)',
      }}
      whileInView={{
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        filter: 'blur(0px)',
      }}
      viewport={{ once: true, amount }}
      transition={{
        duration,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

