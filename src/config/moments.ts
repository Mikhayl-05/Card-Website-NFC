import moment01 from '../assets/personal-moments/moment-01.webp';
import moment02 from '../assets/personal-moments/moment-02.webp';
import moment03 from '../assets/personal-moments/moment-03.webp';
import moment04 from '../assets/personal-moments/moment-04.webp';
import moment05 from '../assets/personal-moments/moment-05.webp';
import moment06 from '../assets/personal-moments/moment-06.webp';
import moment07 from '../assets/personal-moments/moment-07.webp';
import moment08 from '../assets/personal-moments/moment-08.webp';
import moment09 from '../assets/personal-moments/moment-09.webp';
import moment10 from '../assets/personal-moments/moment-10.webp';
import moment11 from '../assets/personal-moments/moment-11.webp';

export type MomentMediaType = 'image' | 'video';

export interface LocalizedText {
  id: string;
  en: string;
}

export interface PersonalMomentItem {
  id: string;
  type: MomentMediaType;
  /** Asset source URL (supports WebP, JPG, PNG for images and MP4, WebM for videos) */
  src: string;
  /** Thumbnail/poster image URL for videos */
  poster?: string;
  /** Intrinsic pixel dimensions to assist responsive layout stability */
  width?: number;
  height?: number;
  /** Accessible description */
  alt: LocalizedText;
}

/**
 * Konfigurasi galeri PERSONAL MOMENTS.
 * Tambahkan atau hapus item foto (webp/jpg/png) maupun video (mp4/webm) di sini
 * tanpa perlu mengubah komponen galeri.
 */
export const PERSONAL_MOMENTS: PersonalMomentItem[] = [
  {
    id: 'moment-01',
    type: 'image',
    src: moment01,
    width: 675,
    height: 1200,
    alt: {
      id: 'Momen pribadi Mikhayl 1',
      en: 'Mikhayl personal moment 1',
    },
  },
  {
    id: 'moment-02',
    type: 'image',
    src: moment02,
    width: 675,
    height: 1200,
    alt: {
      id: 'Momen pribadi Mikhayl 2',
      en: 'Mikhayl personal moment 2',
    },
  },
  {
    id: 'moment-03',
    type: 'image',
    src: moment03,
    width: 675,
    height: 1200,
    alt: {
      id: 'Momen pribadi Mikhayl 3',
      en: 'Mikhayl personal moment 3',
    },
  },
  {
    id: 'moment-04',
    type: 'image',
    src: moment04,
    width: 1200,
    height: 675,
    alt: {
      id: 'Momen pribadi Mikhayl 4',
      en: 'Mikhayl personal moment 4',
    },
  },
  {
    id: 'moment-05',
    type: 'image',
    src: moment05,
    width: 675,
    height: 1200,
    alt: {
      id: 'Momen pribadi Mikhayl 5',
      en: 'Mikhayl personal moment 5',
    },
  },
  {
    id: 'moment-06',
    type: 'image',
    src: moment06,
    width: 675,
    height: 1200,
    alt: {
      id: 'Momen pribadi Mikhayl 6',
      en: 'Mikhayl personal moment 6',
    },
  },
  {
    id: 'moment-07',
    type: 'image',
    src: moment07,
    width: 675,
    height: 1200,
    alt: {
      id: 'Momen pribadi Mikhayl 7',
      en: 'Mikhayl personal moment 7',
    },
  },
  {
    id: 'moment-08',
    type: 'image',
    src: moment08,
    width: 675,
    height: 1200,
    alt: {
      id: 'Momen pribadi Mikhayl 8',
      en: 'Mikhayl personal moment 8',
    },
  },
  {
    id: 'moment-09',
    type: 'image',
    src: moment09,
    width: 1200,
    height: 675,
    alt: {
      id: 'Momen pribadi Mikhayl 9',
      en: 'Mikhayl personal moment 9',
    },
  },
  {
    id: 'moment-10',
    type: 'image',
    src: moment10,
    width: 675,
    height: 1200,
    alt: {
      id: 'Momen pribadi Mikhayl 10',
      en: 'Mikhayl personal moment 10',
    },
  },
  {
    id: 'moment-11',
    type: 'image',
    src: moment11,
    width: 675,
    height: 1200,
    alt: {
      id: 'Momen pribadi Mikhayl 11',
      en: 'Mikhayl personal moment 11',
    },
  },
];
