import React from 'react';
import type { SocialPlatformId } from '../config/profile';

interface IconProps {
  className?: string;
}

export function BrandMonogram({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="1.5"
        y="1.5"
        width="29"
        height="29"
        rx="8"
        fill="#191F4C"
        stroke="#42D1E5"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      <path
        d="M8.5 22V10H11.5L16 16.6L20.5 10H23.5V22H20.8V14.3L16.9 20H15.1L11.2 14.3V22H8.5Z"
        fill="#DED2D6"
      />
      <rect x="8.5" y="24.2" width="15" height="1.8" rx="0.9" fill="#42D1E5" />
    </svg>
  );
}

export function InstagramIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect
        x="2.75"
        y="2.75"
        width="18.5"
        height="18.5"
        rx="5.25"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="12" r="4.25" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.4" cy="6.6" r="1.15" fill="currentColor" />
    </svg>
  );
}

export function TikTokIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16.6 5.82s.51.5 0 0A4.278 4.278 0 0 1 15.54 3h-3.09v12.4a2.592 2.592 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z" />
    </svg>
  );
}

export function GitHubIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 1.75C6.34 1.75 1.75 6.34 1.75 12c0 4.53 2.94 8.37 7.01 9.73.51.09.7-.22.7-.49 0-.24-.01-1.05-.01-1.9-2.57.47-3.24-.63-3.45-1.21-.12-.3-.62-1.21-1.06-1.45-.36-.19-.87-.67-.01-.68.81-.01 1.39.75 1.58 1.06.93 1.56 2.41 1.12 3.01.85.09-.67.36-1.12.66-1.38-2.28-.26-4.66-1.14-4.66-5.06 0-1.11.4-2.03 1.05-2.74-.1-.26-.46-1.31.1-2.72 0 0 .86-.27 2.82 1.05a9.84 9.84 0 0 1 5.14 0c1.96-1.33 2.82-1.05 2.82-1.05.56 1.41.21 2.46.1 2.72.66.71 1.05 1.62 1.05 2.74 0 3.93-2.39 4.8-4.67 5.05.37.32.69.93.69 1.89 0 1.37-.01 2.47-.01 2.81 0 .27.19.59.71.49A10.26 10.26 0 0 0 22.25 12c0-5.66-4.59-10.25-10.25-10.25Z" />
    </svg>
  );
}

export function WhatsAppIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.53 2 2.06 6.47 2.06 11.98c0 1.76.46 3.48 1.33 5L2 22l5.15-1.35a9.93 9.93 0 0 0 4.89 1.28h.01c5.51 0 9.98-4.47 9.98-9.98A9.97 9.97 0 0 0 12.04 2Zm5.8 14.16c-.24.69-1.43 1.32-1.97 1.4-.52.08-1.18.11-1.91-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.38-5.15-4.58-.15-.21-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.27-.3.6-.38.8-.38.2 0 .4.01.57.02.18.01.43-.07.67.51.25.6.85 2.07.92 2.22.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.18-.31.4-.45.54-.15.15-.3.31-.13.61.18.3.78 1.28 1.67 2.08 1.15 1.02 2.11 1.34 2.41 1.49.3.15.48.12.66-.08.18-.2.76-.88.96-1.19.2-.3.4-.25.68-.15.28.1 1.76.83 2.06.98.3.15.5.22.58.35.08.12.08.73-.17 1.42Z" />
    </svg>
  );
}

export function SocialPlatformIcon({
  id,
  className = 'w-5 h-5',
}: {
  id: SocialPlatformId;
  className?: string;
}) {
  switch (id) {
    case 'instagram':
      return <InstagramIcon className={className} />;
    case 'tiktok':
      return <TikTokIcon className={className} />;
    case 'github':
      return <GitHubIcon className={className} />;
  }
}
