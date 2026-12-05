export type Language = 'id' | 'en';

export const LANGUAGE_STORAGE_KEY = 'mikhayl_card_lang';
export const DEFAULT_LANGUAGE: Language = 'id';

export function getStoredLanguage(): Language {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved === 'id' || saved === 'en') {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }
  return DEFAULT_LANGUAGE;
}

export function saveStoredLanguage(lang: Language): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
  } catch {
    // Ignore storage access errors in restricted contexts
  }
}

export interface Translations {
  langSwitcherLabel: string;
  header: {
    shareCard: string;
    linkCopied: string;
    shareAriaDefault: string;
    shareAriaCopied: string;
    shareText: (name: string) => string;
  };
  identity: {
    sectionAria: string;
    avatarAria: string;
    qrHint: string;
    shortBio: string;
    momentsHeading: string;
    momentsGalleryAria: string;
    swipeHint: string;
    playVideoAria: string;
    pauseVideoAria: string;
    videoLoadingLabel: string;
    mediaErrorTitle: string;
    mediaErrorSubtitle: string;
    emptyGallery: string;
  };
  featured: {
    badge: string;
    title: string;
    subtitle: string;
    cta: string;
    opensInNewTab: string;
  };
  social: {
    sectionAria: string;
    heading: string;
  };
  actions: {
    sectionAria: string;
    whatsappSublabel: string;
    whatsappAria: (name: string) => string;
    emailAria: (address: string) => string;
    saveContact: string;
    contactSaved: string;
    downloadVcard: string;
    vcardDownloaded: (fileName: string) => string;
    done: string;
  };
  qrModal: {
    dialogAria: string;
    title: string;
    subtitle: string;
    enlarge: string;
    shrink: string;
    downloadPng: string;
    pngSaved: string;
    shareLink: string;
    linkCopied: string;
    closeAria: string;
    qrAlt: string;
  };
  footer: {
    tagline: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  id: {
    langSwitcherLabel: 'Pilih bahasa',
    header: {
      shareCard: 'Bagikan Kartu',
      linkCopied: 'Tautan Disalin',
      shareAriaDefault: 'Bagikan atau salin tautan kartu',
      shareAriaCopied: 'Tautan kartu berhasil disalin',
      shareText: (name) => `Kartu identitas digital ${name}`,
    },
    identity: {
      sectionAria: 'Identitas profil',
      avatarAria: 'Buka QR Profil Mikhayl',
      qrHint: 'QR Profil',
      shortBio:
        'Ruang digital untuk mengenal saya lebih dekat, menjelajahi karya, dan menemukan berbagai cara untuk terhubung.\n\nKalau sudah sampai sini, sekalian kenalan, yuk! Siapa tahu kita bisa jadi teman. 👋',
      momentsHeading: 'PERSONAL MOMENTS',
      momentsGalleryAria: 'Galeri foto dan video Personal Moments',
      swipeHint: 'Geser kiri / kanan',
      playVideoAria: 'Putar video',
      pauseVideoAria: 'Jeda video',
      videoLoadingLabel: 'Memuat video...',
      mediaErrorTitle: 'Media gagal dimuat',
      mediaErrorSubtitle: 'Berkas tidak tersedia atau bermasalah.',
      emptyGallery: 'Belum ada momen yang ditambahkan.',
    },
    featured: {
      badge: 'Destinasi Unggulan',
      title: 'Portofolio Interaktif',
      subtitle: 'Karya pilihan, etalase visual, dan hasil rekayasa.',
      cta: 'Jelajahi Portofolio',
      opensInNewTab: 'buka di tab baru',
    },
    social: {
      sectionAria: 'Profil sosial',
      heading: 'Kanal Sosial',
    },
    actions: {
      sectionAria: 'Aksi kontak langsung',
      whatsappSublabel: 'Pesan langsung',
      whatsappAria: (name) => `Hubungi ${name} lewat WhatsApp`,
      emailAria: (address) => `Kirim email ke ${address}`,
      saveContact: 'Simpan Kontak',
      contactSaved: 'Kontak Tersimpan',
      downloadVcard: 'Unduh vCard (.vcf)',
      vcardDownloaded: (fileName) => `${fileName} terunduh`,
      done: 'Selesai',
    },
    qrModal: {
      dialogAria: 'Kode QR Profil Mikhayl Card',
      title: 'QR Profil',
      subtitle: 'Pindai untuk langsung membuka halaman Mikhayl Card.',
      enlarge: 'Perbesar QR',
      shrink: 'Ukuran Normal',
      downloadPng: 'Unduh PNG',
      pngSaved: 'PNG Tersimpan',
      shareLink: 'Bagikan Tautan',
      linkCopied: 'Tautan Disalin',
      closeAria: 'Tutup modal QR Profil',
      qrAlt: 'Kode QR menuju https://card.mikhayl.my.id',
    },
    footer: {
      tagline: 'SATU IDENTITAS. BERAGAM KONEKSI.',
    },
  },
  en: {
    langSwitcherLabel: 'Choose language',
    header: {
      shareCard: 'Share Card',
      linkCopied: 'Link Copied',
      shareAriaDefault: 'Share or copy card link',
      shareAriaCopied: 'Card link copied',
      shareText: (name) => `Digital identity card for ${name}`,
    },
    identity: {
      sectionAria: 'Profile identity',
      avatarAria: 'Open Mikhayl Profile QR',
      qrHint: 'Profile QR',
      shortBio:
        "A digital space to get to know me better, explore my work, and discover different ways to connect.\n\nSince you're already here, why not say hi? Who knows, we might become friends! 👋",
      momentsHeading: 'PERSONAL MOMENTS',
      momentsGalleryAria: 'Personal Moments photo and video gallery',
      swipeHint: 'Swipe left / right',
      playVideoAria: 'Play video',
      pauseVideoAria: 'Pause video',
      videoLoadingLabel: 'Loading video...',
      mediaErrorTitle: 'Media failed to load',
      mediaErrorSubtitle: 'This item is unavailable right now.',
      emptyGallery: 'No moments added yet.',
    },
    featured: {
      badge: 'Featured Destination',
      title: 'Interactive Portfolio',
      subtitle: 'Selected works, visual showcases, and engineering builds.',
      cta: 'Explore Portfolio',
      opensInNewTab: 'opens in new tab',
    },
    social: {
      sectionAria: 'Social profiles',
      heading: 'Social Channels',
    },
    actions: {
      sectionAria: 'Direct contact actions',
      whatsappSublabel: 'Direct message',
      whatsappAria: (name) => `Message ${name} on WhatsApp`,
      emailAria: (address) => `Send email to ${address}`,
      saveContact: 'Save Contact',
      contactSaved: 'Contact Saved',
      downloadVcard: 'Download vCard (.vcf)',
      vcardDownloaded: (fileName) => `${fileName} downloaded`,
      done: 'Done',
    },
    qrModal: {
      dialogAria: 'Mikhayl Card Profile QR Code',
      title: 'Profile QR',
      subtitle: 'Scan to open the Mikhayl Card page directly.',
      enlarge: 'Enlarge QR',
      shrink: 'Normal Size',
      downloadPng: 'Download PNG',
      pngSaved: 'PNG Saved',
      shareLink: 'Share Link',
      linkCopied: 'Link Copied',
      closeAria: 'Close Profile QR modal',
      qrAlt: 'QR code linking to https://card.mikhayl.my.id',
    },
    footer: {
      tagline: 'ONE IDENTITY. MULTIPLE CONNECTIONS.',
    },
  },
};
