import React, { useState, useRef, useEffect, useCallback, memo } from 'react';
import { m, AnimatePresence } from 'motion/react';
import { Check, Share2 } from 'lucide-react';
import { MagneticItem, ScrambleText } from './MotionPrimitives';
import { usePerformanceMode } from '../utils/performance';
import type { Language, Translations } from '../config/i18n';

interface ProfileHeaderProps {
  brandName: string;
  cardUrl: string;
  displayName: string;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  t: Translations['header'];
  langSwitcherLabel: string;
}

export const ProfileHeader = memo(function ProfileHeader({
  brandName,
  cardUrl,
  displayName,
  language,
  onLanguageChange,
  t,
  langSwitcherLabel,
}: ProfileHeaderProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number>(0);
  const { isMobileMode, isLiteMode, prefersReduced } = usePerformanceMode();

  useEffect(() => {
    return () => window.clearTimeout(timerRef.current);
  }, []);

  const handleShare = useCallback(async () => {
    const shareUrl =
      typeof window !== 'undefined' && window.location.hostname.includes('mikhayl.my.id')
        ? cardUrl
        : window.location.href;

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${displayName} — ${brandName}`,
          text: t.shareText(displayName),
          url: shareUrl,
        });
        return;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard blocked in restricted context — ignore gracefully
    }
  }, [brandName, cardUrl, displayName, t]);

  const disableEntrance = prefersReduced || isLiteMode;
  const compactShareLabel = language === 'id' ? 'Bagikan' : 'Share';

  return (
    <m.header
      initial={disableEntrance ? false : { opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: isMobileMode ? 0.28 : 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="flex items-center justify-between gap-2 pb-6 pt-2 sm:gap-4 sm:pb-8"
    >
      <div className="flex items-center min-w-0">
        <span className="font-display text-[13px] font-bold tracking-[0.12em] text-[#DED2D6] whitespace-nowrap shrink-0 sm:text-base sm:tracking-[0.16em]">
          <ScrambleText text={brandName} delayMs={60} />
        </span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {/* Language Switcher (ID / EN) */}
        <div
          role="group"
          aria-label={langSwitcherLabel}
          className={`inline-flex min-h-[44px] items-center rounded-xl border border-[#5B95B5]/25 bg-[#191F4C]/75 p-1 ${
            isMobileMode ? '' : 'backdrop-blur-md'
          }`}
        >
          {(['id', 'en'] as const).map((code) => {
            const active = language === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => onLanguageChange(code)}
                aria-pressed={active}
                className={`min-h-[34px] min-w-[34px] cursor-pointer rounded-lg px-2 text-[11px] font-bold tracking-wider uppercase transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#42D1E5] ${
                  active
                    ? 'bg-[#42D1E5] text-[#0F1435] shadow-[0_2px_10px_rgba(66,209,229,0.35)]'
                    : 'text-[#DED2D6]/75 hover:text-white'
                }`}
              >
                {code.toUpperCase()}
              </button>
            );
          })}
        </div>

        <MagneticItem strength={5}>
          <m.button
            type="button"
            onClick={handleShare}
            whileTap={prefersReduced ? undefined : { scale: 0.95 }}
            aria-label={copied ? t.shareAriaCopied : t.shareAriaDefault}
            className={`sheen-overlay inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#5B95B5]/25 bg-[#191F4C]/75 px-2.5 py-2 text-xs font-medium text-[#DED2D6] sm:gap-2 sm:px-3.5 ${
              isMobileMode ? '' : 'backdrop-blur-md'
            } transition-colors duration-150 hover:border-[#42D1E5]/55 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42D1E5] whitespace-nowrap shrink-0 cursor-pointer`}
          >
            <AnimatePresence mode="wait" initial={false}>
              {copied ? (
                <m.span
                  key="copied"
                  initial={prefersReduced ? false : { opacity: 0, y: 5, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -5, scale: 0.92 }}
                  transition={{ duration: 0.14 }}
                  className="inline-flex items-center gap-1.5 sm:gap-2"
                >
                  <Check className="h-3.5 w-3.5 text-[#42D1E5]" aria-hidden="true" />
                  <span className="text-[#42D1E5] hidden min-[400px]:inline">
                    {t.linkCopied}
                  </span>
                  <span className="text-[#42D1E5] min-[400px]:hidden">
                    {language === 'id' ? 'Disalin' : 'Copied'}
                  </span>
                </m.span>
              ) : (
                <m.span
                  key="share"
                  initial={prefersReduced ? false : { opacity: 0, y: 5, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -5, scale: 0.92 }}
                  transition={{ duration: 0.14 }}
                  className="inline-flex items-center gap-1.5 sm:gap-2"
                >
                  <Share2 className="h-3.5 w-3.5 text-[#5B95B5]" aria-hidden="true" />
                  <span className="hidden min-[400px]:inline">{t.shareCard}</span>
                  <span className="min-[400px]:hidden">{compactShareLabel}</span>
                </m.span>
              )}
            </AnimatePresence>
          </m.button>
        </MagneticItem>
      </div>
    </m.header>
  );
});
