import type { ProfileConfig } from '../config/profile';

function escapeVCardText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

export function buildVCardContent(profile: ProfileConfig): string {
  const { vcard, featuredLink, socialLinks, cardUrl } = profile;
  const rev = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${escapeVCardText(vcard.fullName)}`,
    `N:${escapeVCardText(vcard.fullName)};;;;`,
    `NICKNAME:${escapeVCardText(vcard.nickname)}`,
    `TITLE:${escapeVCardText(vcard.title)}`,
    `TEL;TYPE=CELL,VOICE:${vcard.phone}`,
    `EMAIL;TYPE=INTERNET,PREF:${vcard.email}`,
    `ADR;TYPE=HOME:;;${escapeVCardText(vcard.city)};;;${escapeVCardText(vcard.country)}`,
    `URL;TYPE=WORK:${featuredLink.url}`,
    `URL;TYPE=HOME:${cardUrl}`,
    ...socialLinks.map(
      (link) => `X-SOCIALPROFILE;TYPE=${link.id}:${link.url}`
    ),
    `NOTE:${escapeVCardText(vcard.note)}`,
    `REV:${rev}`,
    'END:VCARD',
  ];

  return lines.join('\r\n') + '\r\n';
}

export function downloadVCard(profile: ProfileConfig): void {
  const content = buildVCardContent(profile);
  const blob = new Blob([content], { type: 'text/vcard;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);

  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = profile.vcard.fileName;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, 1500);
}
