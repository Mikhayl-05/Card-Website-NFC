import React, { useState } from 'react';
import type { ProfileConfig } from '../config/profile';

interface ProfileIdentityCardProps {
  profile: ProfileConfig;
}

export function ProfileIdentityCard({ profile }: ProfileIdentityCardProps) {
  const [imgStage, setImgStage] = useState<'primary' | 'fallback' | 'monogram'>('primary');

  const handleImageError = () => {
    if (imgStage === 'primary') {
      setImgStage('fallback');
    } else {
      setImgStage('monogram');
    }
  };

  const activeSrc =
    imgStage === 'primary' ? profile.avatarSrc : profile.avatarFallbackSrc;

  return (
    <section
      aria-label="Profile identity"
      className="glass-surface animate-enter delay-1 relative flex h-full flex-col justify-between overflow-hidden rounded-3xl p-6 sm:p-8"
    >
      {/* Subtle atmospheric top-right glow */}
      <div
        className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full opacity-25 blur-3xl"
        style={{ background: 'radial-gradient(circle, #42D1E5 0%, transparent 70%)' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-16 -left-16 h-40 w-40 rounded-full opacity-20 blur-3xl"
        style={{ background: 'radial-gradient(circle, #B0214F 0%, transparent 70%)' }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col items-center text-center lg:items-start lg:text-left">
        {/* Avatar Frame */}
        <div className="relative mb-5">
          <div
            className="h-24 w-24 overflow-hidden rounded-2xl border border-[#42D1E5]/40 bg-[#191F4C] p-1 shadow-[0_12px_32px_-8px_rgba(66,209,229,0.28)] sm:h-28 sm:w-28"
          >
            {imgStage === 'monogram' ? (
              <div className="flex h-full w-full items-center justify-center rounded-xl bg-gradient-to-br from-[#2A4C6A] to-[#191F4C] font-display text-3xl font-extrabold text-[#DED2D6]">
                M
              </div>
            ) : (
              <img
                src={activeSrc}
                alt={`${profile.displayName} profile avatar`}
                onError={handleImageError}
                referrerPolicy="no-referrer"
                className="h-full w-full rounded-xl object-cover"
                loading="eager"
                decoding="async"
              />
            )}
          </div>
        </div>

        {/* Name & Handle */}
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl text-balance">
          {profile.displayName}
        </h1>

        <p className="mt-2 text-sm font-semibold tracking-wide text-[#42D1E5]">
          {profile.role}
        </p>

        {/* Clean unboxed metadata (zero pill enclosures) */}
        <div className="mt-1.5 flex flex-wrap items-center justify-center gap-2 text-xs text-[#DED2D6]/70 lg:justify-start">
          <span>@{profile.username}</span>
          <span aria-hidden="true">·</span>
          <span>{profile.location}</span>
        </div>

        {/* Short Bio */}
        <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#DED2D6]/90">
          {profile.shortBio}
        </p>
      </div>

      {/* Subtle hairline footer inside identity monolith */}
      <div className="relative z-10 mt-6 border-t border-[#5B95B5]/20 pt-4 text-center lg:text-left">
        <p className="text-xs italic tracking-wide text-[#B7A762]/90">
          “{profile.signatureQuote}”
        </p>
      </div>
    </section>
  );
}
