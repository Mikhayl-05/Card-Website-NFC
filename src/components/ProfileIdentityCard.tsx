import React, { useState, useCallback, memo } from 'react';
import { m, AnimatePresence } from 'motion/react';
import { QrCode } from 'lucide-react';
import type { ProfileConfig } from '../config/profile';
import type { Translations } from '../config/i18n';
import { TiltSpotlightCard, SplitCharacters, ScrollReveal } from './MotionPrimitives';
import { usePerformanceMode } from '../utils/performance';

interface ProfileIdentityCardProps {
  profile: ProfileConfig;
  t: Translations['identity'];
  onOpenQr: () => void;
}

export const ProfileIdentityCard = memo(function ProfileIdentityCard({
  profile,
  t,
  onOpenQr,
}: ProfileIdentityCardProps) {
  const [imgStage, setImgStage] = useState<'primary' | 'fallback' | 'monogram'>('primary');
  const [pulseCount, setPulseCount] = useState(0);
  const { mode, isMobileMode, isLiteMode, prefersReduced } = usePerformanceMode();

  const handleImageError = useCallback(() => {
    setImgStage((prev) => (prev === 'primary' ? 'fallback' : 'monogram'));
  }, []);

  const handleAvatarClick = useCallback(() => {
    setPulseCount((c) => c + 1);
    onOpenQr();
  }, [onOpenQr]);

  const activeSrc =
    imgStage === 'primary' ? profile.avatarSrc : profile.avatarFallbackSrc;
  const disableMotion = prefersReduced || isLiteMode || isMobileMode;
  const depthStyle = mode === 'desktop' ? { transform: 'translateZ(18px)' } : undefined;
  const footerDepthStyle = mode === 'desktop' ? { transform: 'translateZ(12px)' } : undefined;

  return (
    <ScrollReveal direction="scale" delay={0.04} duration={0.48} className="h-full">
      <TiltSpotlightCard
        as="section"
        ariaLabel={t.sectionAria}
        maxTilt={5}
        spotlightColor="rgba(66, 209, 229, 0.18)"
        className="glass-surface relative flex h-full flex-col justify-between overflow-hidden rounded-3xl p-6 sm:p-8"
      >
        {/* Subtle atmospheric ambient washes (zero blur filter cost) */}
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-30"
          style={{
            background:
              'radial-gradient(circle, rgba(66, 209, 229, 0.45) 0%, rgba(66, 209, 229, 0.12) 45%, transparent 72%)',
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-16 -left-16 h-52 w-52 rounded-full opacity-25"
          style={{
            background:
              'radial-gradient(circle, rgba(176, 33, 79, 0.42) 0%, rgba(176, 33, 79, 0.1) 45%, transparent 72%)',
          }}
          aria-hidden="true"
        />

        <div
          className="relative z-10 flex flex-col items-center text-center lg:items-start lg:text-left"
          style={depthStyle}
        >
          {/* Interactive Avatar Frame — opens Profile QR Modal */}
          <div className="relative mb-5" data-cursor="avatar">
            <AnimatePresence>
              {pulseCount > 0 && !prefersReduced && (
                <m.span
                  key={pulseCount}
                  aria-hidden="true"
                  initial={{ scale: 0.92, opacity: 0.75 }}
                  animate={{ scale: 1.58, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none absolute inset-0 rounded-2xl border border-[#42D1E5]"
                />
              )}
            </AnimatePresence>

            <m.button
              type="button"
              onClick={handleAvatarClick}
              aria-label={t.avatarAria}
              title={t.qrHint}
              whileHover={disableMotion || isMobileMode ? undefined : { scale: 1.03, y: -2 }}
              whileTap={prefersReduced ? undefined : { scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              className="group relative block h-24 w-24 cursor-pointer overflow-visible rounded-2xl border border-[#42D1E5]/45 bg-[#191F4C] p-1 shadow-[0_12px_28px_-8px_rgba(66,209,229,0.24)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#42D1E5] sm:h-28 sm:w-28"
            >
              <span className="block h-full w-full overflow-hidden rounded-xl">
                {imgStage === 'monogram' ? (
                  <div className="flex h-full w-full items-center justify-center rounded-xl bg-gradient-to-br from-[#2A4C6A] to-[#191F4C] font-display text-3xl font-extrabold text-[#DED2D6]">
                    M
                  </div>
                ) : (
                  <picture className="block h-full w-full">
                    {imgStage === 'primary' && (
                      <source srcSet={profile.avatarWebpSrc} type="image/webp" />
                    )}
                    <img
                      src={activeSrc}
                      alt={`${profile.displayName} profile avatar`}
                      width={112}
                      height={112}
                      onError={handleImageError}
                      referrerPolicy="no-referrer"
                      className="h-full w-full rounded-xl object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="eager"
                      decoding="async"
                      fetchPriority="high"
                    />
                  </picture>
                )}
              </span>

              {/* Subtle QR affordance badge */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-lg border border-[#42D1E5]/60 bg-[#0F1435]/95 text-[#42D1E5] shadow-[0_4px_12px_rgba(15,20,53,0.7)] transition-transform duration-200 group-hover:scale-110"
              >
                <QrCode className="h-3.5 w-3.5" />
              </span>
            </m.button>
          </div>

          {/* Character-staggered Display Name */}
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl text-balance">
            <SplitCharacters text={profile.displayName} delay={0.08} stagger={0.035} />
          </h1>

          {/* Role Reveal */}
          <m.p
            initial={disableMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: isMobileMode ? 0.28 : 0.38,
              delay: isMobileMode ? 0.06 : 0.16,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="mt-2 text-sm font-semibold tracking-wide text-[#42D1E5]"
          >
            {profile.role}
          </m.p>

          {/* Clean unboxed metadata */}
          <m.div
            initial={disableMotion ? false : { opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: isMobileMode ? 0.26 : 0.34,
              delay: isMobileMode ? 0.09 : 0.2,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="mt-1.5 flex flex-wrap items-center justify-center gap-2 text-xs text-[#DED2D6]/70 lg:justify-start"
          >
            <span>@{profile.username}</span>
            <span aria-hidden="true">·</span>
            <span>{profile.location}</span>
          </m.div>

          {/* Universal Bio (localized ID/EN) */}
          <m.p
            initial={disableMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: isMobileMode ? 0.3 : 0.4,
              delay: isMobileMode ? 0.12 : 0.24,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="mt-5 max-w-md whitespace-pre-line text-[15px] leading-relaxed text-[#DED2D6]/90"
          >
            {t.shortBio}
          </m.p>
        </div>

        {/* Animated hairline divider + quote (always kept in Indonesian) */}
        <div
          className="relative z-10 mt-6 pt-4 text-center lg:text-left"
          style={footerDepthStyle}
        >
          <m.div
            initial={disableMotion ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{
              duration: isMobileMode ? 0.36 : 0.55,
              delay: isMobileMode ? 0.14 : 0.3,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="mb-4 h-px w-full origin-left bg-gradient-to-r from-[#42D1E5]/35 via-[#5B95B5]/25 to-transparent"
            aria-hidden="true"
          />
          <m.p
            initial={disableMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35, delay: isMobileMode ? 0.18 : 0.36 }}
            className="text-xs italic tracking-wide text-[#B7A762]/90"
          >
            “{profile.signatureQuote}”
          </m.p>
        </div>
      </TiltSpotlightCard>
    </ScrollReveal>
  );
});
