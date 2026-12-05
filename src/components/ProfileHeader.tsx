import React, { useState, useRef, useEffect, useCallback, memo } from 'react';
import { m, AnimatePresence } from 'motion/react';
import { Check, Share2 } from 'lucide-react';
import { MagneticItem, ScrambleText } from './MotionPrimitives';
import { usePerformanceMode } from '../utils/performance';

interface ProfileHeaderProps {
  brandName: string;
  cardUrl: string;
  displayName: string;
}

export const ProfileHeader = memo(function ProfileHeader({
  brandName,
  cardUrl,
  displayName,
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
          text: `Digital identity card for ${displayName}`,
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
  }, [brandName, cardUrl, displayName]);

  const disableEntrance = prefersReduced || isLiteMode;

  return (
    <m.header
      initial={disableEntrance ? false : { opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: isMobileMode ? 0.28 : 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="flex items-center justify-between gap-4 pb-6 pt-2 sm:pb-8"
    >
      <div className="flex items-center min-w-0">
        <span className="font-display text-sm font-bold tracking-[0.16em] text-[#DED2D6] whitespace-nowrap shrink-0 sm:text-base">
          <ScrambleText text={brandName} delayMs={60} />
        </span>
      </div>

      <MagneticItem strength={5}>
        <m.button
          type="button"
          onClick={handleShare}
          whileTap={prefersReduced ? undefined : { scale: 0.95 }}
          aria-label={copied ? 'Card link copied' : 'Share or copy card link'}
          className={`sheen-overlay inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#5B95B5]/25 bg-[#191F4C]/75 px-3.5 py-2 text-xs font-medium text-[#DED2D6] ${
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
                className="inline-flex items-center gap-2"
              >
                <Check className="h-3.5 w-3.5 text-[#42D1E5]" aria-hidden="true" />
                <span className="text-[#42D1E5]">Link Copied</span>
              </m.span>
            ) : (
              <m.span
                key="share"
                initial={prefersReduced ? false : { opacity: 0, y: 5, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -5, scale: 0.92 }}
                transition={{ duration: 0.14 }}
                className="inline-flex items-center gap-2"
              >
                <Share2 className="h-3.5 w-3.5 text-[#5B95B5]" aria-hidden="true" />
                <span>Share Card</span>
              </m.span>
            )}
          </AnimatePresence>
        </m.button>
      </MagneticItem>
    </m.header>
  );
});
