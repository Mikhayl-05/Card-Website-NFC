import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import type { SocialLinkItem } from '../config/profile';
import { SocialPlatformIcon } from './SocialIcons';
import { TiltSpotlightCard } from './MotionPrimitives';

interface SocialGridProps {
  links: SocialLinkItem[];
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

export function SocialGrid({ links }: SocialGridProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section aria-label="Social profiles">
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, x: -12, filter: 'blur(4px)' }}
        whileInView={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="mb-2.5 flex items-center justify-between px-1"
      >
        <h2 className="text-xs font-semibold tracking-[0.14em] uppercase text-[#5B95B5]">
          Social Channels
        </h2>
      </motion.div>

      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {links.map((item, idx) => (
          <motion.div
            key={item.id}
            initial={prefersReduced ? false : { opacity: 0, y: 24, scale: 0.94, filter: 'blur(6px)' }}
            whileInView={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: 0.5,
              delay: idx * 0.08,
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
                className="group relative flex min-h-[88px] flex-col justify-between overflow-hidden rounded-2xl p-3.5 sm:p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42D1E5]"
              >
                {/* Subtle platform accent glow on hover */}
                <div
                  className="pointer-events-none absolute -right-4 -top-4 h-16 w-16 rounded-full opacity-0 blur-xl transition-opacity duration-200 group-hover:opacity-40"
                  style={{ backgroundColor: item.accentColor }}
                  aria-hidden="true"
                />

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
          </motion.div>
        ))}
      </div>
    </section>
  );
}
