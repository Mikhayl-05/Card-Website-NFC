import React from 'react';
import { PROFILE_CONFIG } from './config/profile';
import { GeometricBackdrop } from './components/GeometricBackdrop';
import { ProfileHeader } from './components/ProfileHeader';
import { ProfileIdentityCard } from './components/ProfileIdentityCard';
import { FeaturedPortfolioCard } from './components/FeaturedPortfolioCard';
import { SocialGrid } from './components/SocialGrid';
import { ActionButtons } from './components/ActionButtons';

export default function App() {
  return (
    <div className="relative flex min-h-dvh flex-col">
      <GeometricBackdrop />

      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-between px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
        <ProfileHeader
          brandName={PROFILE_CONFIG.brandName}
          cardUrl={PROFILE_CONFIG.cardUrl}
          displayName={PROFILE_CONFIG.displayName}
        />

        <main className="my-auto py-2 sm:py-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch lg:gap-5">
            <div className="lg:col-span-5">
              <ProfileIdentityCard profile={PROFILE_CONFIG} />
            </div>

            <div className="flex flex-col justify-between gap-4 lg:col-span-7 lg:gap-5">
              <FeaturedPortfolioCard featured={PROFILE_CONFIG.featuredLink} />
              <SocialGrid links={PROFILE_CONFIG.socialLinks} />
              <ActionButtons profile={PROFILE_CONFIG} />
            </div>
          </div>
        </main>

        <footer className="animate-enter delay-4 mt-8 border-t border-[#5B95B5]/15 pt-5 pb-2">
          <div className="flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#5B95B5]">
              {PROFILE_CONFIG.tagline}
            </p>
            <div className="flex items-center gap-2 text-xs text-[#DED2D6]/60">
              <span>© {PROFILE_CONFIG.footerYear} {PROFILE_CONFIG.displayName}</span>
              <span aria-hidden="true">·</span>
              <span>{PROFILE_CONFIG.cardDomain}</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
