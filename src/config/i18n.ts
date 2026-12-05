export interface Translations {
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

export const UI_COPY: Translations = {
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
};
