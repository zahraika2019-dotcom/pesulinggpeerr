import type { EduStory, GenderAvatar } from '../types/pesuling';

export interface NarratorVoice {
  id: string;
  label: string;
  shortRole: string;
  gender: GenderAvatar;
  geminiVoice: 'Zephyr' | 'Puck' | 'Kore' | 'Fenrir' | 'Charon';
  stylePrompt: string;
  previewText: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  chipColor: string;
}

export const NARRATOR_VOICES: NarratorVoice[] = [
  {
    id: 'kak_ceria',
    label: 'Kak Ceria',
    shortRole: 'Ceria & Lucu',
    gender: 'female',
    geminiVoice: 'Zephyr',
    stylePrompt:
      'Suara perempuan muda Indonesia yang sangat alami, ceria, lucu, ramah, penuh senyum dan ekspresif seperti kakak pendongeng anak sungguhan. Tidak kaku seperti robot, ada jeda napas alami dan intonasi hangat yang menghidupkan cerita.',
    previewText:
      'Halo teman-teman! Aku Kak Ceria. Yuk kita dengerin cerita seru bareng-bareng hari ini!',
    accentBg: 'bg-[#FFF1F2]',
    accentBorder: 'border-[#FDA4AF]',
    accentText: 'text-[#BE123C]',
    chipColor: '#FB7185',
  },
  {
    id: 'kak_bima',
    label: 'Kak Bima',
    shortRole: 'Seru & Jenaka',
    gender: 'male',
    geminiVoice: 'Puck',
    stylePrompt:
      'Suara laki-laki muda Indonesia yang lucu, lincah, penuh ekspresi, jenaka, dan akrab seperti kakak laki-laki yang asyik bercerita kepada adik-adiknya. Intonasi hidup, santai, terdengar sangat manusiawi dan menyenangkan.',
    previewText:
      'Hai semuanya! Aku Kak Bima. Siap-siap ya, cerita kali ini seru banget dan penuh pelajaran keren!',
    accentBg: 'bg-[#F0F9FF]',
    accentBorder: 'border-[#7DD3FC]',
    accentText: 'text-[#0369A1]',
    chipColor: '#38BDF8',
  },
  {
    id: 'kak_rara',
    label: 'Kak Rara',
    shortRole: 'Lembut & Hangat',
    gender: 'female',
    geminiVoice: 'Kore',
    stylePrompt:
      'Suara perempuan Indonesia yang lembut, hangat, menenangkan, penuh empati seperti sahabat baik yang bercerita dengan tulus. Artikulasi jernih, tempo nyaman, sangat alami seperti suara manusia asli tanpa kesan kaku.',
    previewText:
      'Halo sahabat! Aku Kak Rara. Yuk simak kisah hangat ini dengan hati yang tenang dan penuh empati.',
    accentBg: 'bg-[#F5F3FF]',
    accentBorder: 'border-[#C4B5FD]',
    accentText: 'text-[#6D28D9]',
    chipColor: '#A78BFA',
  },
  {
    id: 'kak_nando',
    label: 'Kak Nando',
    shortRole: 'Aktif & Semangat',
    gender: 'male',
    geminiVoice: 'Fenrir',
    stylePrompt:
      'Suara laki-laki remaja Indonesia yang energik, penuh semangat, bersahabat, dan seru seperti pembawa acara anak muda yang menyenangkan. Mengalir alami tanpa terburu-buru dan terasa hangat.',
    previewText:
      'Halo guys! Aku Kak Nando. Mari kita belajar jadi teman yang berani dan saling menjaga!',
    accentBg: 'bg-[#F0FDFA]',
    accentBorder: 'border-[#5EEAD4]',
    accentText: 'text-[#0F766E]',
    chipColor: '#2DD4BF',
  },
  {
    id: 'kak_sasa',
    label: 'Kak Sasa',
    shortRole: 'Imut & Santai',
    gender: 'female',
    geminiVoice: 'Zephyr',
    stylePrompt:
      'Suara gadis Indonesia yang imut, menggemaskan, sedikit jenaka, ceria, berbicara santai seperti teman sekelas yang sedang bercerita seru sambil tersenyum. Sangat manusiawi, ekspresif, dan disukai anak-anak.',
    previewText:
      'Hai hai! Aku Kak Sasa. Ayo kita ikuti petualangan seru para sahabat di sekolah hari ini!',
    accentBg: 'bg-[#FFFBEB]',
    accentBorder: 'border-[#FCD34D]',
    accentText: 'text-[#B45309]',
    chipColor: '#FBBF24',
  },
  {
    id: 'pak_bijak',
    label: 'Pak Bijak',
    shortRole: 'Tenang & Bijak',
    gender: 'male',
    geminiVoice: 'Charon',
    stylePrompt:
      'Suara laki-laki dewasa Indonesia yang hangat, lembut, kebapakan, bersahabat seperti guru BK favorit atau paman pendongeng yang bijak. Tempo santai, jeda alami, suara dalam yang menenangkan dan ramah anak.',
    previewText:
      'Halo anak-anak hebat. Aku Pak Bijak. Mari kita dengarkan bersama sebuah cerita penuh makna.',
    accentBg: 'bg-[#EEF2FF]',
    accentBorder: 'border-[#A5B4FC]',
    accentText: 'text-[#4338CA]',
    chipColor: '#818CF8',
  },
];

export function getNarratorVoice(voiceId?: string): NarratorVoice {
  return NARRATOR_VOICES.find((v) => v.id === voiceId) || NARRATOR_VOICES[0];
}

/**
 * Combines a story into ONE seamless, natural continuous narration script
 * without fragmented "Adegan 1 / Adegan 2" labels.
 */
export function buildUnifiedStoryNarration(story: Pick<EduStory, 'title' | 'narrationFull' | 'scenes' | 'moralMessage'>): string {
  const parts: string[] = [];

  if (story.title?.trim()) {
    parts.push(`${story.title.trim()}.`);
  }

  if (story.narrationFull?.trim()) {
    parts.push(story.narrationFull.trim());
  }

  const seen = new Set<string>(parts.map((p) => p.toLowerCase()));

  for (const sc of story.scenes || []) {
    const nar = sc.narration?.trim();
    if (nar && !seen.has(nar.toLowerCase())) {
      parts.push(nar.endsWith('.') || nar.endsWith('!') || nar.endsWith('?') ? nar : `${nar}.`);
      seen.add(nar.toLowerCase());
    }
    const dlg = sc.dialogue?.trim();
    const spk = sc.speaker?.trim();
    if (dlg) {
      const sentence = spk
        ? `${spk} berkata, "${dlg}"`
        : `"${dlg}"`;
      if (!seen.has(sentence.toLowerCase())) {
        parts.push(sentence);
        seen.add(sentence.toLowerCase());
      }
    }
  }

  if (story.moralMessage?.trim()) {
    const moral = `Pesan yang bisa kita ambil adalah: ${story.moralMessage.trim()}`;
    if (!seen.has(moral.toLowerCase())) {
      parts.push(moral);
    }
  }

  return parts.join(' ').replace(/\s+/g, ' ').trim();
}
