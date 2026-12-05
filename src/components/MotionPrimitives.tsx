import React, { lazy, Suspense, useEffect, useRef, memo } from 'react';
import { m, type HTMLMotionProps } from 'motion/react';
import { usePerformanceMode } from '../utils/performance';

const LazyDesktopTiltCard = lazy(() =>
  import('./DesktopMotionEffects').then((mod) => ({
    default: mod.DesktopTiltSpotlightCard,
  }))
);

const LazyDesktopMagneticItem = lazy(() =>
  import('./DesktopMotionEffects').then((mod) => ({
    default: mod.DesktopMagneticItem,
  }))
);

export function useFinePointer(): boolean {
  return usePerformanceMode().isFinePointer;
}

interface TiltSpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  maxTilt?: number;
  magneticStrength?: number;
  as?: 'div' | 'section';
  ariaLabel?: string;
  disableTilt?: boolean;
  disableTapScale?: boolean;
  dataFlipped?: boolean;
  onClick?: React.MouseEventHandler<HTMLElement>;
  onPointerEnter?: React.PointerEventHandler<HTMLElement>;
  onFocusCapture?: React.FocusEventHandler<HTMLElement>;
}

export const TiltSpotlightCard = memo(function TiltSpotlightCard(
  props: TiltSpotlightCardProps
) {
  const { mode, isFinePointer, prefersReduced } = usePerformanceMode();
  const {
    children,
    className = '',
    as = 'div',
    ariaLabel,
    disableTapScale = false,
    dataFlipped,
    onClick,
    onPointerEnter,
    onFocusCapture,
  } = props;

  const dataFlippedAttr = dataFlipped === undefined ? undefined : String(dataFlipped);

  const fallbackTag =
    as === 'section' ? (
      <section
        aria-label={ariaLabel}
        data-flipped={dataFlippedAttr}
        onClick={onClick}
        onPointerEnter={onPointerEnter}
        onFocusCapture={onFocusCapture}
        className={`relative h-full ${className}`}
      >
        {children}
      </section>
    ) : (
      <div
        aria-label={ariaLabel}
        data-flipped={dataFlippedAttr}
        onClick={onClick}
        onPointerEnter={onPointerEnter}
        onFocusCapture={onFocusCapture}
        className={`relative h-full ${className}`}
      >
        {children}
      </div>
    );

  if (mode === 'desktop' && isFinePointer && !prefersReduced) {
    return (
      <Suspense fallback={fallbackTag}>
        <LazyDesktopTiltCard {...props} />
      </Suspense>
    );
  }

  if (mode === 'lite' || prefersReduced || disableTapScale) {
    return fallbackTag;
  }

  const MotionTag = as === 'section' ? m.section : m.div;
  return (
    <MotionTag
      aria-label={ariaLabel}
      data-flipped={dataFlippedAttr}
      onClick={onClick}
      onPointerEnter={onPointerEnter}
      onFocusCapture={onFocusCapture}
      whileTap={{ scale: 0.986 }}
      transition={{ duration: 0.14 }}
      className={`relative h-full ${className}`}
    >
      {children}
    </MotionTag>
  );
});

interface MagneticItemProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}

export const MagneticItem = memo(function MagneticItem({
  children,
  className = '',
  ...props
}: MagneticItemProps) {
  const { mode, isFinePointer, prefersReduced } = usePerformanceMode();

  if (mode === 'desktop' && isFinePointer && !prefersReduced) {
    return (
      <Suspense fallback={<div className={className}>{children}</div>}>
        <LazyDesktopMagneticItem className={className} {...props}>
          {children}
        </LazyDesktopMagneticItem>
      </Suspense>
    );
  }

  return <div className={className}>{children}</div>;
});

interface ScrambleTextProps {
  text: string;
  className?: string;
  delayMs?: number;
}

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export const ScrambleText = memo(function ScrambleText({
  text,
  className = '',
  delayMs = 80,
}: ScrambleTextProps) {
  const { isLiteMode, prefersReduced } = usePerformanceMode();
  const spanRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;
    if (prefersReduced || isLiteMode) {
      el.textContent = text;
      return;
    }

    let frameId = 0;
    let startTime = 0;
    let lastDraw = 0;
    const duration = 420;

    const timeout = window.setTimeout(() => {
      const step = (now: number) => {
        if (!startTime) startTime = now;
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);

        if (progress >= 1) {
          el.textContent = text;
          return;
        }

        if (now - lastDraw >= 40) {
          lastDraw = now;
          const revealedCount = Math.floor(progress * text.length);
          let next = '';
          for (let i = 0; i < text.length; i++) {
            const ch = text[i];
            if (ch === ' ') {
              next += ' ';
            } else if (i < revealedCount) {
              next += ch;
            } else {
              next += SCRAMBLE_CHARS[(Math.random() * SCRAMBLE_CHARS.length) | 0];
            }
          }
          el.textContent = next;
        }

        frameId = window.requestAnimationFrame(step);
      };

      frameId = window.requestAnimationFrame(step);
    }, delayMs);

    return () => {
      window.clearTimeout(timeout);
      if (frameId) window.cancelAnimationFrame(frameId);
      el.textContent = text;
    };
  }, [text, delayMs, prefersReduced, isLiteMode]);

  return (
    <span ref={spanRef} className={className}>
      {text}
    </span>
  );
});

interface SplitCharactersProps {
  text: string;
  className?: string;
  stagger?: number;
  delay?: number;
}

export const SplitCharacters = memo(function SplitCharacters({
  text,
  className = '',
  stagger = 0.03,
  delay = 0.06,
}: SplitCharactersProps) {
  const { isLiteMode, isMobileMode, prefersReduced } = usePerformanceMode();

  if (prefersReduced || isLiteMode || isMobileMode) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={`inline-block ${className}`} aria-label={text}>
      {text.split('').map((char, i) => (
        <m.span
          key={`${char}-${i}`}
          aria-hidden="true"
          className="inline-block"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.38,
            delay: delay + i * stagger,
            ease: [0.16, 1, 0.3, 1],
          }}
        >
          {char === ' ' ? '\u00A0' : char}
        </m.span>
      ))}
    </span>
  );
});

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  direction?: 'up' | 'down' | 'left' | 'right' | 'scale';
  delay?: number;
  duration?: number;
  amount?: number;
}

export const ScrollReveal = memo(function ScrollReveal({
  children,
  className = '',
  direction = 'up',
  delay = 0,
  duration = 0.45,
  amount = 0.1,
}: ScrollRevealProps) {
  const { isLiteMode, isMobileMode, prefersReduced } = usePerformanceMode();

  if (prefersReduced || isLiteMode) {
    return <div className={className}>{children}</div>;
  }

  // On mobile, keep subtle vertical slide without hiding LCP content at opacity 0
  if (isMobileMode) {
    return <div className={className}>{children}</div>;
  }

  const initialOffset =
    direction === 'up'
      ? { y: 22, x: 0, scale: 1 }
      : direction === 'down'
      ? { y: -20, x: 0, scale: 1 }
      : direction === 'left'
      ? { x: 22, y: 0, scale: 1 }
      : direction === 'right'
      ? { x: -22, y: 0, scale: 1 }
      : { x: 0, y: 12, scale: 0.96 };

  return (
    <m.div
      initial={{
        opacity: 0,
        ...initialOffset,
      }}
      whileInView={{
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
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
    </m.div>
  );
});
