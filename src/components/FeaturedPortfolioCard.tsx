import React from 'react';
import { ArrowUpRight, Globe } from 'lucide-react';
import type { FeaturedLinkItem } from '../config/profile';
import prismPreview from '../assets/images/navy_aqua_backdrop_1795969515693.jpg';

interface FeaturedPortfolioCardProps {
  featured: FeaturedLinkItem;
}

export function FeaturedPortfolioCard({ featured }: FeaturedPortfolioCardProps) {
  return (
    <a
      href={featured.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${featured.title} — ${featured.domainLabel} (opens in new tab)`}
      className="glass-featured animate-enter delay-2 group relative block overflow-hidden rounded-3xl p-5 sm:p-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42D1E5]"
    >
      {/* Architectural glass preview tint */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20 transition-opacity duration-200 group-hover:opacity-30"
        aria-hidden="true"
      >
        <img
          src={prismPreview}
          alt=""
          className="h-full w-full object-cover"
          loading="lazy"
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#191F4C]/95 via-[#191F4C]/80 to-[#2A4C6A]/55" />
      </div>

      <div className="relative z-10 flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs font-medium tracking-wide text-[#B7A762]">
            <Globe className="h-3.5 w-3.5 shrink-0 text-[#42D1E5]" aria-hidden="true" />
            <span>Featured Destination</span>
            <span aria-hidden="true">·</span>
            <span className="truncate text-[#DED2D6]/75">{featured.domainLabel}</span>
          </div>

          <h2 className="mt-2.5 font-display text-xl font-bold tracking-tight text-white sm:text-2xl text-balance">
            {featured.title}
          </h2>

          <p className="mt-1.5 text-sm leading-relaxed text-[#DED2D6]/85">
            {featured.subtitle}
          </p>

          <div className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#42D1E5]">
            <span>{featured.ctaLabel}</span>
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </div>
        </div>

        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#42D1E5]/35 bg-[#42D1E5]/12 text-[#42D1E5] transition-colors duration-150 group-hover:bg-[#42D1E5] group-hover:text-[#0F1435]"
          aria-hidden="true"
        >
          <ArrowUpRight className="h-5 w-5" />
        </div>
      </div>
    </a>
  );
}
