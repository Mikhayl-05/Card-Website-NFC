import React, { memo } from 'react';
import { m } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import type { SocialLinkItem } from '../config/profile';
import type { Translations } from '../config/i18n';
import { SocialPlatformIcon } from './SocialIcons';
import { TiltSpotlightCard } from './MotionPrimitives';
import { usePerformanceMode } from '../utils/performance';

interface SocialGridProps {
  links: SocialLinkItem[];
  t: Translations['social'];
}

function getSpotlightTint(hex: string): string {
  switch (hex.toUpperCase()) {
    case '#B0214F':
      return 'rgba(176, 33, 79, 0.24)';
    case '#B7A762':
      return 'rgba(183, 167, 98, 0.22)';
    default:
      return 'rgba(66, 209, 229, 0.22)';
  }
}

export const SocialGrid = memo(function SocialGrid({ links, t }: SocialGridProps) {
  const { isMobileMode, isLiteMode, prefersReduced } = usePerformanceMode();
  const disableReveal = prefersReduced || isLiteMode || isMobileMode;

  return (
    <section aria-label={t.sectionAria}>
      <m.div
        initial={disableReveal ? false : { opacity: 0, x: -10 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: isMobileMode ? 0.28 : 0.38, ease: [0.16, 1, 0.3, 1] }}
        className="mb-2.5 flex items-center justify-between px-1"
      >
        <h2 className="text-xs font-semibold tracking-[0.14em] uppercase text-[#5B95B5]">
          {t.heading}
        </h2>
      </m.div>

      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {links.map((item, idx) => (
          <m.div
            key={item.id}
            initial={disableReveal ? false : { opacity: 0, y: isMobileMode ? 12 : 20, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{
              duration: isMobileMode ? 0.3 : 0.44,
              delay: isMobileMode ? idx * 0.04 : idx * 0.07,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <TiltSpotlightCard
              maxTilt={8}
              magneticStrength={2.5}
              spotlightColor={getSpotlightTint(item.accentColor)}
              className="glass-tile sheen-overlay rounded-2xl"
            >
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${item.label} (${item.handle})`}
                className="group relative flex min-h-[88px] flex-col justify-between overflow-hidden rounded-2xl p-3 sm:p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42D1E5]"
              >
                {/* Subtle platform accent glow on desktop hover (zero blur filter) */}
                {!isMobileMode && (
                  <div
                    className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full opacity-0 transition-opacity duration-200 group-hover:opacity-45"
                    style={{
                      background: `radial-gradient(circle, ${item.accentColor} 0%, transparent 70%)`,
                    }}
                    aria-hidden="true"
                  />
                )}

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#5B95B5]/25 bg-[#191F4C]/70 text-[#DED2D6] transition-all duration-200 group-hover:border-[#42D1E5]/55 group-hover:text-[#42D1E5] ${
                      item.id === 'instagram'
                        ? 'group-hover:scale-110'
                        : item.id === 'tiktok'
                        ? 'group-hover:-rotate-6 group-hover:scale-105'
                        : 'group-hover:rotate-6 group-hover:scale-105'
                    }`}
                  >
                    <SocialPlatformIcon id={item.id} className="h-[18px] w-[18px]" />
                  </span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0 text-[#5B95B5] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#42D1E5]"
                    aria-hidden="true"
                  />
                </div>

                <div className="relative z-10 mt-3 min-w-0">
                  <div className="text-sm font-semibold text-white truncate transition-transform duration-200 group-hover:translate-x-0.5">
                    {item.label}
                  </div>
                  <div className="text-[11px] text-[#DED2D6]/65 truncate">
                    {item.handle}
                  </div>
                </div>
              </a>
            </TiltSpotlightCard>
          </m.div>
        ))}
      </div>
    </section>
  );
});
