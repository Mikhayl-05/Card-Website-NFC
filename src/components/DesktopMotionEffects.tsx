import React, { useRef, useState, useCallback, memo } from 'react';
import {
  m,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type HTMLMotionProps,
} from 'motion/react';

export interface TiltSpotlightCardProps {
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

export const DesktopTiltSpotlightCard = memo(function DesktopTiltSpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(66, 209, 229, 0.16)',
  maxTilt = 6,
  magneticStrength = 0,
  as = 'div',
  ariaLabel,
  disableTilt = false,
  disableTapScale = false,
  dataFlipped,
  onClick,
  onPointerEnter,
  onFocusCapture,
}: TiltSpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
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
      if (disableTilt) {
        mouseX.set(0.5);
        mouseY.set(0.5);
        return;
      }
      if (!cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const nx = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
      const ny = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);
      mouseX.set(nx);
      mouseY.set(ny);
      spotX.set(nx * 100);
      spotY.set(ny * 100);
    },
    [disableTilt, mouseX, mouseY, spotX, spotY]
  );

  const handleMouseEnter = useCallback(() => {
    if (!disableTilt) setIsHovered(true);
  }, [disableTilt]);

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

  const Component = as === 'section' ? m.section : m.div;

  return (
    <div style={{ perspective: '1100px' }} className="h-full">
      <Component
        ref={cardRef}
        aria-label={ariaLabel}
        data-flipped={dataFlipped === undefined ? undefined : String(dataFlipped)}
        onClick={onClick}
        onPointerEnter={onPointerEnter}
        onFocusCapture={onFocusCapture}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX: disableTilt ? 0 : rotateX,
          rotateY: disableTilt ? 0 : rotateY,
          x: magneticStrength > 0 ? translateX : 0,
          y: magneticStrength > 0 ? translateY : 0,
          transformStyle: 'preserve-3d',
        }}
        whileTap={disableTapScale ? undefined : { scale: 0.988 }}
        transition={{ type: 'spring', stiffness: 400, damping: 28 }}
        className={`relative ${className}`}
      >
        {!disableTilt && (
          <m.div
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
});

export interface MagneticItemProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}

export const DesktopMagneticItem = memo(function DesktopMagneticItem({
  children,
  strength = 6,
  className = '',
  ...props
}: MagneticItemProps) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 320, damping: 22, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 320, damping: 22, mass: 0.4 });

  const handleMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      x.set(dx * strength);
      y.set(dy * strength);
    },
    [strength, x, y]
  );

  const handleLeave = useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  return (
    <m.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x: springX, y: springY }}
      className={className}
      {...props}
    >
      {children}
    </m.div>
  );
});

export const DesktopScrollProgress = memo(function DesktopScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <m.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed left-0 right-0 top-0 z-40 h-[2px] origin-left bg-gradient-to-r from-[#367DA7] via-[#42D1E5] to-[#B7A762]"
    />
  );
});
