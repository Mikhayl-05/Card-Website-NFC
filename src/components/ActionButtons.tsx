import React, { useState, useRef, useEffect, useCallback, memo } from 'react';
import { m, AnimatePresence } from 'motion/react';
import { Check, Download, ArrowUpRight, Mail } from 'lucide-react';
import type { ProfileConfig } from '../config/profile';
import type { Translations } from '../config/i18n';
import { downloadVCard } from '../utils/vcard';
import { WhatsAppIcon } from './SocialIcons';
import { MagneticItem, TiltSpotlightCard } from './MotionPrimitives';
import { usePerformanceMode } from '../utils/performance';

interface ActionButtonsProps {
  profile: ProfileConfig;
  t: Translations['actions'];
}

export const ActionButtons = memo(function ActionButtons({
  profile,
  t,
}: ActionButtonsProps) {
  const [saved, setSaved] = useState(false);
  const [rippleKey, setRippleKey] = useState(0);
  const timerRef = useRef<number>(0);
  const { isMobileMode, isLiteMode, prefersReduced } = usePerformanceMode();

  useEffect(() => {
    return () => window.clearTimeout(timerRef.current);
  }, []);

  const handleSaveContact = useCallback(() => {
    downloadVCard(profile);
    setSaved(true);
    setRippleKey((k) => k + 1);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setSaved(false), 2600);
  }, [profile]);

  const disableReveal = prefersReduced || isLiteMode || isMobileMode;

  return (
    <m.section
      aria-label={t.sectionAria}
      initial={disableReveal ? false : { opacity: 0, y: isMobileMode ? 12 : 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: isMobileMode ? 0.3 : 0.48,
        delay: isMobileMode ? 0.03 : 0.06,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="space-y-3"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* WhatsApp Direct Contact */}
        <TiltSpotlightCard
          maxTilt={5.5}
          magneticStrength={2}
          spotlightColor="rgba(66, 209, 229, 0.2)"
          className="glass-tile sheen-overlay rounded-2xl"
        >
          <a
            href={profile.whatsapp.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.whatsappAria(profile.displayName)}
            className="group flex min-h-[54px] items-center justify-between gap-3 rounded-2xl px-4 py-3.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42D1E5]"
          >
            <span className="flex items-center gap-3 min-w-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#42D1E5]/30 bg-[#367DA7]/25 text-[#42D1E5] transition-all duration-200 group-hover:scale-105 group-hover:bg-[#42D1E5]/20">
                <WhatsAppIcon className="h-[18px] w-[18px]" />
              </span>
              <span className="min-w-0 text-left">
                <span className="block text-sm font-semibold text-white truncate transition-transform duration-150 group-hover:translate-x-0.5">
                  {profile.whatsapp.label}
                </span>
                <span className="block text-xs text-[#DED2D6]/65 truncate">
                  {t.whatsappSublabel}
                </span>
              </span>
            </span>

            <ArrowUpRight
              className="h-4 w-4 shrink-0 text-[#5B95B5] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#42D1E5]"
              aria-hidden="true"
            />
          </a>
        </TiltSpotlightCard>

        {/* Email Direct Contact */}
        <TiltSpotlightCard
          maxTilt={5.5}
          magneticStrength={2}
          spotlightColor="rgba(183, 167, 98, 0.2)"
          className="glass-tile sheen-overlay rounded-2xl"
        >
          <a
            href={profile.email.url}
            aria-label={t.emailAria(profile.email.address)}
            className="group flex min-h-[54px] items-center justify-between gap-3 rounded-2xl px-4 py-3.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42D1E5]"
          >
            <span className="flex items-center gap-3 min-w-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#B7A762]/35 bg-[#B7A762]/15 text-[#B7A762] transition-all duration-200 group-hover:scale-105 group-hover:-rotate-3 group-hover:border-[#42D1E5]/45 group-hover:bg-[#42D1E5]/15 group-hover:text-[#42D1E5]">
                <Mail className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <span className="min-w-0 text-left">
                <span className="block text-sm font-semibold text-white truncate transition-transform duration-150 group-hover:translate-x-0.5">
                  {profile.email.label}
                </span>
                <span className="block text-xs text-[#DED2D6]/65 truncate">
                  {profile.email.address}
                </span>
              </span>
            </span>

            <ArrowUpRight
              className="h-4 w-4 shrink-0 text-[#5B95B5] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#42D1E5]"
              aria-hidden="true"
            />
          </a>
        </TiltSpotlightCard>
      </div>

      {/* Save Contact (.vcf) Primary Magnetic Action */}
      <MagneticItem strength={4}>
        <m.button
          type="button"
          onClick={handleSaveContact}
          whileHover={disableReveal || isMobileMode ? undefined : { y: -2, scale: 1.006 }}
          whileTap={prefersReduced ? undefined : { scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 420, damping: 26 }}
          className="sheen-overlay group relative flex min-h-[54px] w-full cursor-pointer items-center justify-between gap-3 overflow-hidden rounded-2xl border border-[#42D1E5]/75 bg-gradient-to-r from-[#42D1E5] via-[#50C5D8] to-[#5B95B5] px-4 py-3.5 text-[#0F1435] shadow-[0_14px_30px_-12px_rgba(66,209,229,0.52)] hover:shadow-[0_18px_40px_-10px_rgba(66,209,229,0.68)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42D1E5]"
        >
          {/* Click Ripple Wave */}
          <AnimatePresence>
            {rippleKey > 0 && !prefersReduced && (
              <m.span
                key={rippleKey}
                aria-hidden="true"
                initial={{ scale: 0.1, opacity: 0.5 }}
                animate={{ scale: 3.2, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/45"
              />
            )}
          </AnimatePresence>

          <span className="relative z-10 flex items-center gap-3 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0F1435]/12 text-[#0F1435]">
              <AnimatePresence mode="wait" initial={false}>
                {saved ? (
                  <m.span
                    key="check"
                    initial={prefersReduced ? false : { scale: 0.5, rotate: -20, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    exit={prefersReduced ? undefined : { scale: 0.6, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                  >
                    <Check className="h-[18px] w-[18px]" aria-hidden="true" />
                  </m.span>
                ) : (
                  <m.span
                    key="download"
                    initial={prefersReduced ? false : { y: -4, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={prefersReduced ? undefined : { y: 4, opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    className="transition-transform duration-200 group-hover:translate-y-0.5"
                  >
                    <Download className="h-[18px] w-[18px]" aria-hidden="true" />
                  </m.span>
                )}
              </AnimatePresence>
            </span>

            <span className="min-w-0 text-left">
              <span className="block text-sm font-bold whitespace-nowrap">
                {saved ? t.contactSaved : t.saveContact}
              </span>
              <span className="block text-xs font-medium text-[#0F1435]/75 truncate">
                {saved ? t.vcardDownloaded(profile.vcard.fileName) : t.downloadVcard}
              </span>
            </span>
          </span>

          <span className="relative z-10 text-xs font-semibold tracking-wide text-[#0F1435]/80 whitespace-nowrap shrink-0">
            {saved ? t.done : '.VCF'}
          </span>
        </m.button>
      </MagneticItem>
    </m.section>
  );
});
