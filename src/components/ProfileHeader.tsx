import React, { useState } from 'react';
import { Check, Share2 } from 'lucide-react';

interface ProfileHeaderProps {
  brandName: string;
  cardUrl: string;
  displayName: string;
}

export function ProfileHeader({
  brandName,
  cardUrl,
  displayName,
}: ProfileHeaderProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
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
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard blocked in restricted context — ignore gracefully
    }
  };

  return (
    <header className="animate-enter flex items-center justify-between gap-4 pb-6 pt-2 sm:pb-8">
      <div className="flex items-center min-w-0">
        <span className="font-display text-sm font-bold tracking-[0.16em] text-[#DED2D6] whitespace-nowrap shrink-0 sm:text-base">
          {brandName}
        </span>
      </div>

      <button
        type="button"
        onClick={handleShare}
        aria-label={copied ? 'Card link copied' : 'Share or copy card link'}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#5B95B5]/25 bg-[#191F4C]/55 px-3.5 py-2 text-xs font-medium text-[#DED2D6] backdrop-blur-md transition-colors duration-150 hover:border-[#42D1E5]/50 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#42D1E5] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-[#42D1E5]" aria-hidden="true" />
            <span className="text-[#42D1E5]">Link Copied</span>
          </>
        ) : (
          <>
            <Share2 className="h-3.5 w-3.5 text-[#5B95B5]" aria-hidden="true" />
            <span>Share Card</span>
          </>
        )}
      </button>
    </header>
  );
}
