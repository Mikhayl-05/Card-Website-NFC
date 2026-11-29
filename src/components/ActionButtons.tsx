import React, { useState } from 'react';
import { Check, Download, ArrowUpRight, Mail } from 'lucide-react';
import type { ProfileConfig } from '../config/profile';
import { downloadVCard } from '../utils/vcard';
import { WhatsAppIcon } from './SocialIcons';

interface ActionButtonsProps {
  profile: ProfileConfig;
}

export function ActionButtons({ profile }: ActionButtonsProps) {
  const [saved, setSaved] = useState(false);

  const handleSaveContact = () => {
    downloadVCard(profile);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2600);
  };

  return (
    <section aria-label="Direct contact actions" className="animate-enter delay-4 space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* WhatsApp Direct Contact */}
        <a
          href={profile.whatsapp.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Message ${profile.displayName} on WhatsApp`}
          className="glass-tile group flex min-h-[54px] items-center justify-between gap-3 rounded-2xl px-4 py-3.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42D1E5]"
        >
          <span className="flex items-center gap-3 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#42D1E5]/30 bg-[#367DA7]/25 text-[#42D1E5] transition-colors duration-150 group-hover:bg-[#42D1E5]/20">
              <WhatsAppIcon className="h-[18px] w-[18px]" />
            </span>
            <span className="min-w-0 text-left">
              <span className="block text-sm font-semibold text-white truncate">
                {profile.whatsapp.label}
              </span>
              <span className="block text-xs text-[#DED2D6]/65 truncate">
                {profile.whatsapp.sublabel}
              </span>
            </span>
          </span>

          <ArrowUpRight
            className="h-4 w-4 shrink-0 text-[#5B95B5] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#42D1E5]"
            aria-hidden="true"
          />
        </a>

        {/* Email Direct Contact */}
        <a
          href={profile.email.url}
          aria-label={`Send email to ${profile.email.address}`}
          className="glass-tile group flex min-h-[54px] items-center justify-between gap-3 rounded-2xl px-4 py-3.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42D1E5]"
        >
          <span className="flex items-center gap-3 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#B7A762]/35 bg-[#B7A762]/15 text-[#B7A762] transition-colors duration-150 group-hover:border-[#42D1E5]/45 group-hover:bg-[#42D1E5]/15 group-hover:text-[#42D1E5]">
              <Mail className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
            <span className="min-w-0 text-left">
              <span className="block text-sm font-semibold text-white truncate">
                {profile.email.label}
              </span>
              <span className="block text-xs text-[#DED2D6]/65 truncate">
                {profile.email.address}
              </span>
            </span>
          </span>

          <ArrowUpRight
            className="h-4 w-4 shrink-0 text-[#5B95B5] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#42D1E5]"
            aria-hidden="true"
          />
        </a>
      </div>

      {/* Save Contact (.vcf) Primary Action */}
      <button
        type="button"
        onClick={handleSaveContact}
        className="group flex min-h-[54px] w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[#42D1E5]/70 bg-gradient-to-r from-[#42D1E5] to-[#5B95B5] px-4 py-3.5 text-[#0F1435] shadow-[0_14px_32px_-12px_rgba(66,209,229,0.55)] transition-all duration-150 hover:brightness-105 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42D1E5] active:scale-[0.985]"
      >
        <span className="flex items-center gap-3 min-w-0">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0F1435]/12 text-[#0F1435]">
            {saved ? (
              <Check className="h-[18px] w-[18px]" aria-hidden="true" />
            ) : (
              <Download className="h-[18px] w-[18px]" aria-hidden="true" />
            )}
          </span>
          <span className="min-w-0 text-left">
            <span className="block text-sm font-bold whitespace-nowrap">
              {saved ? 'Contact Saved' : 'Save Contact'}
            </span>
            <span className="block text-xs font-medium text-[#0F1435]/75 truncate">
              {saved ? `${profile.vcard.fileName} downloaded` : 'Download vCard (.vcf)'}
            </span>
          </span>
        </span>

        <span className="text-xs font-semibold tracking-wide text-[#0F1435]/80 whitespace-nowrap shrink-0">
          {saved ? 'Done' : '.VCF'}
        </span>
      </button>
    </section>
  );
}
