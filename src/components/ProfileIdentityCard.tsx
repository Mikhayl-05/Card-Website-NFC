import React, { lazy, Suspense, useState, useCallback, useRef, memo } from 'react';
import { m, AnimatePresence } from 'motion/react';
import { QrCode } from 'lucide-react';
import type { ProfileConfig } from '../config/profile';
import type { Language, Translations } from '../config/i18n';
import { TiltSpotlightCard, SplitCharacters, ScrollReveal } from './MotionPrimitives';
import { usePerformanceMode } from '../utils/performance';

const LazyPersonalMomentsGallery = lazy(() => import('./PersonalMomentsGallery'));

interface ProfileIdentityCardProps {
  profile: ProfileConfig;
  language: Language;
  t: Translations['identity'];
  onOpenQr: () => void;
}

export const ProfileIdentityCard = memo(function ProfileIdentityCard({
  profile,
  language,
  t,
  onOpenQr,
}: ProfileIdentityCardProps) {
  const [imgStage, setImgStage] = useState<'primary' | 'fallback' | 'monogram'>('primary');
  const [pulseCount, setPulseCount] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [hasActivatedGallery, setHasActivatedGallery] = useState(false);

  const didDragRef = useRef(false);
  const { mode, isMobileMode, isLiteMode, prefersReduced } = usePerformanceMode();

  const handleImageError = useCallback(() => {
    setImgStage((prev) => (prev === 'primary' ? 'fallback' : 'monogram'));
  }, []);

  const handleAvatarClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      setPulseCount((c) => c + 1);
      onOpenQr();
    },
    [onOpenQr]
  );

  const activateGallery = useCallback(() => {
    setHasActivatedGallery(true);
  }, []);

  const toggleFlip = useCallback(() => {
    setHasActivatedGallery(true);
    setIsFlipped((prev) => !prev);
  }, []);

  const handleDragActivityChange = useCallback((didDrag: boolean) => {
    didDragRef.current = didDrag;
  }, []);

  const handleCardClick = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (didDragRef.current) {
        didDragRef.current = false;
        return;
      }

      const target = e.target as HTMLElement | null;
      if (
        target?.closest('a, button, video, input, textarea, select, [data-no-flip="true"]')
      ) {
        return;
      }

      toggleFlip();
    },
    [toggleFlip]
  );

  const activeSrc =
    imgStage === 'primary' ? profile.avatarSrc : profile.avatarFallbackSrc;
  const disableMotion = prefersReduced || isLiteMode || isMobileMode;
  const depthStyle =
    mode === 'desktop' && !isFlipped ? { transform: 'translateZ(18px)' } : undefined;
  const footerDepthStyle =
    mode === 'desktop' && !isFlipped ? { transform: 'translateZ(12px)' } : undefined;

  return (
    <ScrollReveal direction="scale" delay={0.04} duration={0.48} className="h-full">
      <TiltSpotlightCard
        as="section"
        ariaLabel={t.sectionAria}
        maxTilt={5}
        spotlightColor="rgba(66, 209, 229, 0.18)"
        disableTilt={isFlipped}
        disableTapScale
        dataFlipped={isFlipped}
        onClick={handleCardClick}
        onPointerEnter={activateGallery}
        onFocusCapture={activateGallery}
        className="relative h-full rounded-3xl"
      >
        <div className="h-full w-full" style={{ perspective: '1400px' }}>
          <m.div
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            transition={
              prefersReduced
                ? { duration: 0.01 }
                : {
                    duration: isMobileMode ? 0.52 : 0.68,
                    ease: [0.22, 1, 0.36, 1],
                  }
            }
            style={{ transformStyle: 'preserve-3d' }}
            className="grid h-full w-full cursor-pointer select-none"
          >
            {/* FRONT FACE — Preserves Exact Original Profile Card Design */}
            <div
              aria-hidden={isFlipped}
              inert={isFlipped ? true : undefined}
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: 'rotateY(0deg) translateZ(1px)',
                pointerEvents: isFlipped ? 'none' : 'auto',
              }}
              className="glass-surface col-start-1 row-start-1 relative flex h-full flex-col justify-between overflow-hidden rounded-3xl p-6 sm:p-8"
            >
              {/* Subtle atmospheric ambient washes */}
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
                    data-no-flip="true"
                    tabIndex={isFlipped ? -1 : 0}
                    onClick={handleAvatarClick}
                    aria-label={t.avatarAria}
                    title={t.qrHint}
                    whileHover={
                      disableMotion || isMobileMode ? undefined : { scale: 1.03, y: -2 }
                    }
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
                            draggable={false}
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
            </div>

            {/* BACK FACE — PERSONAL MOMENTS Photo & Video Gallery */}
            <div
              aria-hidden={!isFlipped}
              inert={!isFlipped ? true : undefined}
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: 'rotateY(180deg) translateZ(1px)',
                pointerEvents: isFlipped ? 'auto' : 'none',
              }}
              className="glass-surface col-start-1 row-start-1 relative flex h-full flex-col justify-between overflow-hidden rounded-3xl p-5 sm:p-6"
            >
              <div
                className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full opacity-25"
                style={{
                  background:
                    'radial-gradient(circle, rgba(66, 209, 229, 0.42) 0%, rgba(66, 209, 229, 0.1) 45%, transparent 72%)',
                }}
                aria-hidden="true"
              />

              <div className="relative z-10 h-full">
                {hasActivatedGallery ? (
                  <Suspense
                    fallback={
                      <div className="flex h-full flex-col justify-between gap-3">
                        <div className="flex items-center justify-between">
                          <span className="font-display text-[13px] font-extrabold tracking-[0.11em] text-white whitespace-nowrap sm:text-sm sm:tracking-[0.13em]">
                            {t.momentsHeading}
                          </span>
                        </div>
                        <div className="moment-skeleton mx-auto aspect-[4/5] w-full max-w-[310px] rounded-2xl border border-[#5B95B5]/25" />
                        <div className="h-4" />
                      </div>
                    }
                  >
                    <LazyPersonalMomentsGallery
                      language={language}
                      isCardFlipped={isFlipped}
                      hasActivated={hasActivatedGallery}
                      t={t}
                      onDragActivityChange={handleDragActivityChange}
                    />
                  </Suspense>
                ) : (
                  <div className="flex h-full flex-col justify-between gap-3">
                    <span className="font-display text-sm font-extrabold tracking-[0.16em] text-white">
                      {t.momentsHeading}
                    </span>
                    <div className="mx-auto aspect-[4/5] w-full max-w-[310px] rounded-2xl border border-[#5B95B5]/20 bg-[#0E1333]/60" />
                    <div className="h-4" />
                  </div>
                )}
              </div>
            </div>
          </m.div>
        </div>
      </TiltSpotlightCard>
    </ScrollReveal>
  );
});
