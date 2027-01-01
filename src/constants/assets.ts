export const ASSETS = {
  charFemale: '/src/assets/images/char_female_3d_1798735705205.jpg',
  charMale: '/src/assets/images/char_male_3d_1798735704230.jpg',
  heroCourtyard: '/src/assets/images/hero_school_courtyard_1798735705841.jpg',
  classroom: '/src/assets/images/edustory_classroom_1798735706117.jpg',
  digitalSafety: '/src/assets/images/edustory_digital_safety_1798735707275.jpg',
  counselingRoom: '/src/assets/images/edustory_counseling_room_1798735706726.jpg',
} as const;

export function getBackdropImage(backdrop: 'classroom' | 'courtyard' | 'digital' | 'counseling'): string {
  switch (backdrop) {
    case 'classroom':
      return ASSETS.classroom;
    case 'courtyard':
      return ASSETS.heroCourtyard;
    case 'digital':
      return ASSETS.digitalSafety;
    case 'counseling':
      return ASSETS.counselingRoom;
    default:
      return ASSETS.heroCourtyard;
  }
}

export function getAvatarFallback(gender: 'female' | 'male' = 'female'): string {
  return gender === 'male' ? ASSETS.charMale : ASSETS.charFemale;
}

export function safeMediaUrl(url?: string): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  ) {
    return trimmed;
  }
  return undefined;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '');
  const normalized = digits.startsWith('0')
    ? '62' + digits.slice(1)
    : digits.startsWith('62')
      ? digits
      : '62' + digits;
  const encoded = encodeURIComponent(message.trim());
  return `https://wa.me/${normalized}?text=${encoded}`;
}

export const ROLE_LABELS: Record<string, string> = {
  siswa: 'Siswa',
  calon_agen: 'Calon Agen',
  agen: 'Agen Peer Support',
  guru_bk: 'Guru BK',
  admin: 'Administrator',
};

export function formatIndonesianDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
