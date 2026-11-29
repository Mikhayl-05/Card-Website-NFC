import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { SocialLinkItem } from '../config/profile';
import { SocialPlatformIcon } from './SocialIcons';

interface SocialGridProps {
  links: SocialLinkItem[];
}

export function SocialGrid({ links }: SocialGridProps) {
  return (
    <section aria-label="Social profiles" className="animate-enter delay-3">
      <div className="mb-2.5 flex items-center justify-between px-1">
        <h2 className="text-xs font-semibold tracking-[0.14em] uppercase text-[#5B95B5]">
          Social Channels
        </h2>
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {links.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${item.label} (${item.handle})`}
            className="glass-tile group relative flex min-h-[84px] flex-col justify-between overflow-hidden rounded-2xl p-3.5 sm:p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42D1E5]"
          >
            {/* Subtle platform accent glow on hover */}
            <div
              className="pointer-events-none absolute -right-4 -top-4 h-16 w-16 rounded-full opacity-0 blur-xl transition-opacity duration-200 group-hover:opacity-35"
              style={{ backgroundColor: item.accentColor }}
              aria-hidden="true"
            />

            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#5B95B5]/25 bg-[#191F4C]/70 text-[#DED2D6] transition-colors duration-150 group-hover:border-[#42D1E5]/45 group-hover:text-[#42D1E5]">
                <SocialPlatformIcon id={item.id} className="h-[18px] w-[18px]" />
              </span>
              <ArrowUpRight
                className="h-3.5 w-3.5 shrink-0 text-[#5B95B5] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#42D1E5]"
                aria-hidden="true"
              />
            </div>

            <div className="relative z-10 mt-3 min-w-0">
              <div className="text-sm font-semibold text-white truncate">
                {item.label}
              </div>
              <div className="text-[11px] text-[#DED2D6]/65 truncate">
                {item.handle}
              </div>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
