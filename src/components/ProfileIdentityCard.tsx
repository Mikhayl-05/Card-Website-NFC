import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import type { ProfileConfig } from '../config/profile';
import { TiltSpotlightCard, SplitCharacters, ScrollReveal } from './MotionPrimitives';

interface ProfileIdentityCardProps {
  profile: ProfileConfig;
}

export function ProfileIdentityCard({ profile }: ProfileIdentityCardProps) {
  const [imgStage, setImgStage] = useState<'primary' | 'fallback' | 'monogram'>('primary');
  const [pulseCount, setPulseCount] = useState(0);
  const prefersReduced = useReducedMotion();

  const handleImageError = () => {
    if (imgStage === 'primary') {
      setImgStage('fallback');
    } else {
      setImgStage('monogram');
    }
  };

  const activeSrc =
    imgStage === 'primary' ? profile.avatarSrc : profile.avatarFallbackSrc;

  const triggerNfcPulse = () => {
    setPulseCount((c) => c + 1);
  };

  return (
    <ScrollReveal direction="scale" delay={0.04} duration={0.6} className="h-full">
      <TiltSpotlightCard
        as="section"
        ariaLabel="Profile identity"
        maxTilt={5}
        spotlightColor="rgba(66, 209, 229, 0.18)"
        className="glass-surface relative flex h-full flex-col justify-between overflow-hidden rounded-3xl p-6 sm:p-8"
      >
        {/* Subtle atmospheric ambient washes */}
        <div
          className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full opacity-25 blur-3xl"
          style={{ background: 'radial-gradient(circle, #42D1E5 0%, transparent 70%)' }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-16 -left-16 h-40 w-40 rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #B0214F 0%, transparent 70%)' }}
          aria-hidden="true"
        />

        <div
          className="relative z-10 flex flex-col items-center text-center lg:items-start lg:text-left"
          style={{ transform: 'translateZ(18px)' }}
        >
          {/* Interactive Avatar Frame with NFC tap ripple */}
          <div className="relative mb-5" data-cursor="avatar">
            <AnimatePresence>
              {pulseCount > 0 && !prefersReduced && (
                <motion.span
                  key={pulseCount}
                  aria-hidden="true"
                  initial={{ scale: 0.92, opacity: 0.75 }}
                  animate={{ scale: 1.58, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none absolute inset-0 rounded-2xl border border-[#42D1E5]"
                />
              )}
            </AnimatePresence>

            <motion.button
              type="button"
              onClick={triggerNfcPulse}
              aria-label="Mikhayl avatar — tap for NFC ripple"
              whileHover={prefersReduced ? undefined : { scale: 1.03, y: -2 }}
              whileTap={prefersReduced ? undefined : { scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              className="group relative block h-24 w-24 cursor-pointer overflow-hidden rounded-2xl border border-[#42D1E5]/45 bg-[#191F4C] p-1 shadow-[0_12px_32px_-8px_rgba(66,209,229,0.28)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#42D1E5] sm:h-28 sm:w-28"
            >
              {imgStage === 'monogram' ? (
                <div className="flex h-full w-full items-center justify-center rounded-xl bg-gradient-to-br from-[#2A4C6A] to-[#191F4C] font-display text-3xl font-extrabold text-[#DED2D6]">
                  M
                </div>
              ) : (
                <motion.img
                  src={activeSrc}
                  alt={`${profile.displayName} profile avatar`}
                  onError={handleImageError}
                  referrerPolicy="no-referrer"
                  initial={prefersReduced ? false : { scale: 1.08, filter: 'blur(6px)' }}
                  animate={{ scale: 1, filter: 'blur(0px)' }}
                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full w-full rounded-xl object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="eager"
                  decoding="async"
                />
              )}
            </motion.button>
          </div>

          {/* Character-staggered Display Name */}
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl text-balance">
            <SplitCharacters text={profile.displayName} delay={0.12} stagger={0.04} />
          </h1>

          {/* Role Blur-to-Focus Reveal */}
          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 8, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.45, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="mt-2 text-sm font-semibold tracking-wide text-[#42D1E5]"
          >
            {profile.role}
          </motion.p>

          {/* Clean unboxed metadata */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="mt-1.5 flex flex-wrap items-center justify-center gap-2 text-xs text-[#DED2D6]/70 lg:justify-start"
          >
            <span>@{profile.username}</span>
            <span aria-hidden="true">·</span>
            <span>{profile.location}</span>
          </motion.div>

          {/* Indonesian NFC Bio */}
          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 10, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.5, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 max-w-md text-[15px] leading-relaxed text-[#DED2D6]/90"
          >
            {profile.shortBio}
          </motion.p>
        </div>

        {/* Animated hairline divider + quote */}
        <div
          className="relative z-10 mt-6 pt-4 text-center lg:text-left"
          style={{ transform: 'translateZ(12px)' }}
        >
          <motion.div
            initial={prefersReduced ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.65, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="mb-4 h-px w-full origin-left bg-gradient-to-r from-[#42D1E5]/35 via-[#5B95B5]/25 to-transparent"
            aria-hidden="true"
          />
          <motion.p
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="text-xs italic tracking-wide text-[#B7A762]/90"
          >
            “{profile.signatureQuote}”
          </motion.p>
        </div>
      </TiltSpotlightCard>
    </ScrollReveal>
  );
}
