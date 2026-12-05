export type SocialPlatformId = 'instagram' | 'tiktok' | 'github';

export interface SocialLinkItem {
  id: SocialPlatformId;
  label: string;
  handle: string;
  url: string;
  accentColor: string;
}

export interface FeaturedLinkItem {
  title: string;
  subtitle: string;
  domainLabel: string;
  ctaLabel: string;
  url: string;
}

export interface ProfileConfig {
  brandName: string;
  tagline: string;
  cardDomain: string;
  cardUrl: string;
  displayName: string;
  username: string;
  role: string;
  location: string;
  shortBio: string;
  signatureQuote: string;
  avatarSrc: string;
  avatarWebpSrc: string;
  avatarFallbackSrc: string;
  featuredLink: FeaturedLinkItem;
  socialLinks: SocialLinkItem[];
  whatsapp: {
    label: string;
    sublabel: string;
    phoneE164: string;
    url: string;
  };
  email: {
    label: string;
    address: string;
    url: string;
  };
  vcard: {
    fileName: string;
    fullName: string;
    nickname: string;
    title: string;
    phone: string;
    email: string;
    city: string;
    country: string;
    note: string;
  };
  footerYear: number;
}

export const PROFILE_CONFIG: ProfileConfig = {
  brandName: 'MIKHAYL CARD',
  tagline: 'ONE IDENTITY. MULTIPLE CONNECTIONS.',
  cardDomain: 'card.mikhayl.my.id',
  cardUrl: 'https://card.mikhayl.my.id',
  displayName: 'Mikhayl',
  username: 'Mikhayl-05',
  role: 'Designer · Dev · Creator',
  location: 'Surabaya, ID',
  shortBio:
    'Ruang digital untuk mengenal saya lebih dekat, menjelajahi karya, dan menemukan berbagai cara untuk terhubung.\n\nKalau sudah sampai sini, sekalian kenalan, yuk! Siapa tahu kita bisa jadi teman. 👋',
  signatureQuote: 'Aku suka bakso.',
  avatarSrc: '/avatar.jpg',
  avatarWebpSrc: '/avatar.webp',
  avatarFallbackSrc: 'https://avatars.githubusercontent.com/u/228050821?v=4',
  featuredLink: {
    title: 'Interactive Portfolio',
    subtitle: 'Selected works, visual showcases, and engineering builds.',
    domainLabel: 'mikhayl.my.id',
    ctaLabel: 'Explore Portfolio',
    url: 'https://mikhayl.my.id',
  },
  socialLinks: [
    {
      id: 'instagram',
      label: 'Instagram',
      handle: '@mhmyl_',
      url: 'https://instagram.com/mhmyl_',
      accentColor: '#B0214F',
    },
    {
      id: 'tiktok',
      label: 'TikTok',
      handle: '@mhmyl_',
      url: 'https://tiktok.com/@mhmyl_',
      accentColor: '#42D1E5',
    },
    {
      id: 'github',
      label: 'GitHub',
      handle: 'Mikhayl-05',
      url: 'https://github.com/Mikhayl-05',
      accentColor: '#B7A762',
    },
  ],
  whatsapp: {
    label: 'WhatsApp',
    sublabel: 'Direct message',
    phoneE164: '+6285398285037',
    url: 'https://wa.me/6285398285037',
  },
  email: {
    label: 'Email',
    address: 'mhylauma@gmail.com',
    url: 'mailto:mhylauma@gmail.com',
  },
  vcard: {
    fileName: 'Mikhayl.vcf',
    fullName: 'Mikhayl',
    nickname: 'Mikhayl-05',
    title: 'Designer · Dev · Creator',
    phone: '+6285398285037',
    email: 'mhylauma@gmail.com',
    city: 'Surabaya',
    country: 'Indonesia',
    note: 'Designer, Developer & Creator. One Identity. Multiple Connections.',
  },
  footerYear: 2026,
};
