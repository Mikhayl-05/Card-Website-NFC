import React, { memo } from 'react';
import { ArrowUpRight, Globe } from 'lucide-react';
import type { FeaturedLinkItem } from '../config/profile';
import type { Translations } from '../config/i18n';
import prismPreviewDesktop from '../assets/images/navy_aqua_backdrop.webp';
import prismPreviewMobile from '../assets/images/navy_aqua_backdrop_mobile.webp';
import { TiltSpotlightCard, ScrollReveal } from './MotionPrimitives';

interface FeaturedPortfolioCardProps {
  featured: FeaturedLinkItem;
  t: Translations['featured'];
}

export const FeaturedPortfolioCard = memo(function FeaturedPortfolioCard({
  featured,
  t,
}: FeaturedPortfolioCardProps) {
  return (
    <ScrollReveal direction="up" delay={0.08} duration={0.48}>
      <div data-cursor="featured">
        <TiltSpotlightCard
          maxTilt={4.5}
          spotlightColor="rgba(66, 209, 229, 0.24)"
          className="glass-featured sheen-overlay rounded-3xl"
        >
          <a
            href={featured.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t.title} — ${featured.domainLabel} (${t.opensInNewTab})`}
            className="group relative block overflow-hidden rounded-3xl p-5 sm:p-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42D1E5]"
          >
            {/* Architectural glass preview tint */}
            <div
              className="pointer-events-none absolute inset-0 opacity-22 transition-opacity duration-300 group-hover:opacity-35"
              aria-hidden="true"
            >
              <picture className="block h-full w-full">
                <source media="(max-width: 767px)" srcSet={prismPreviewMobile} type="image/webp" />
                <img
                  src={prismPreviewDesktop}
                  alt=""
                  width={768}
                  height={429}
                  draggable={false}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  loading="lazy"
                  decoding="async"
                />
              </picture>
              <div className="absolute inset-0 bg-gradient-to-r from-[#191F4C]/95 via-[#191F4C]/80 to-[#2A4C6A]/55" />
            </div>

            <div className="relative z-10 flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-xs font-medium tracking-wide text-[#B7A762]">
                  <Globe
                    className="h-3.5 w-3.5 shrink-0 text-[#42D1E5] transition-transform duration-300 group-hover:rotate-12"
                    aria-hidden="true"
                  />
                  <span>{t.badge}</span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate text-[#DED2D6]/75">{featured.domainLabel}</span>
                </div>

                <h2 className="mt-2.5 font-display text-xl font-bold tracking-tight text-white sm:text-2xl text-balance transition-transform duration-200 group-hover:translate-x-0.5">
                  {t.title}
                </h2>

                <p className="mt-1.5 text-sm leading-relaxed text-[#DED2D6]/85">
                  {t.subtitle}
                </p>

                <div className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#42D1E5]">
                  <span className="transition-transform duration-200 group-hover:translate-x-0.5">
                    {t.cta}
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1"
                    aria-hidden="true"
                  />
                </div>
              </div>

              {/* Dual-arrow portal badge with animated directional exchange */}
              <div
                className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#42D1E5]/35 bg-[#42D1E5]/12 text-[#42D1E5] transition-all duration-200 group-hover:border-[#42D1E5] group-hover:bg-[#42D1E5] group-hover:text-[#0F1435] group-hover:shadow-[0_0_24px_rgba(66,209,229,0.45)]"
                aria-hidden="true"
              >
                <ArrowUpRight className="h-5 w-5 transition-transform duration-250 ease-out group-hover:translate-x-6 group-hover:-translate-y-6" />
                <ArrowUpRight className="absolute h-5 w-5 -translate-x-6 translate-y-6 transition-transform duration-250 ease-out group-hover:translate-x-0 group-hover:translate-y-0" />
              </div>
            </div>
          </a>
        </TiltSpotlightCard>
      </div>
    </ScrollReveal>
  );
});
