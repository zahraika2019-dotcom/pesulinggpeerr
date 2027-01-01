import { useState, type ChangeEvent, type CSSProperties } from 'react';
import {
  Play,
  Compass,
  BookOpen,
  Award,
  MessageCircle,
  ExternalLink,
  Bell,
  ShieldAlert,
  ClipboardCheck,
  Clock,
  Sparkles,
  Upload,
  RotateCcw,
  Heart,
  SmilePlus,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  formatIndonesianDate,
  getBackdropImage,
  safeMediaUrl,
} from '../constants/assets';
import { useMascots } from '../context/MascotContext';
import { apiRequest, readFileAsDataUrl } from '../lib/api';
import {
  playBoingSound,
  playChimeSound,
  playMoodSound,
  playStickerSound,
} from '../lib/soundFx';
import type {
  AppNotification,
  EduStory,
  LearningMaterial,
  MoodEntry,
  MoodKey,
  PublicUser,
  QuizItem,
  SimulatorScenario,
  StudentDashboardSummary,
  WebsiteSettings,
  WhatsAppContact,
} from '../types/pesuling';
import { Avatar } from './Avatar';

interface StudentDashboardProps {
  user: PublicUser;
  settings: WebsiteSettings;
  stories: EduStory[];
  scenarios: SimulatorScenario[];
  materials: LearningMaterial[];
  quizzes: QuizItem[];
  whatsappContacts: WhatsAppContact[];
  notifications: AppNotification[];
  agents: { id: string; fullName: string; classOrPosition: string; photoUrl?: string; genderAvatar: 'male' | 'female'; agentAvailable: boolean; bio: string }[];
  summary: StudentDashboardSummary;
  onOpenStory: (storyId: string) => void;
  onNavigate: (tab: string) => void;
  onMoodSaved?: (moodLogs: MoodEntry[]) => void;
  onUserUpdated?: (user: PublicUser) => void;
}

const MOOD_OPTIONS: {
  key: MoodKey;
  emoji: string;
  label: string;
  bg: string;
  border: string;
  text: string;
  reply: string;
  needsSupport?: boolean;
}[] = [
  {
    key: 'happy',
    emoji: '😄',
    label: 'Senang',
    bg: 'bg-[#FEF3C7]',
    border: 'border-[#FCD34D]',
    text: 'text-[#92400E]',
    reply: 'Ikut senang mendengarnya! Bagikan energi baikmu ke teman-teman hari ini ya.',
  },
  {
    key: 'excited',
    emoji: '🤩',
    label: 'Semangat',
    bg: 'bg-[#FFE4E6]',
    border: 'border-[#FDA4AF]',
    text: 'text-[#9F1239]',
    reply: 'Wah, semangatmu keren banget! Yuk coba EduStory atau tantangan Simulator hari ini.',
  },
  {
    key: 'calm',
    emoji: '😌',
    label: 'Tenang',
    bg: 'bg-[#CCFBF1]',
    border: 'border-[#5EEAD4]',
    text: 'text-[#0F766E]',
    reply: 'Hati yang tenang bikin belajar jadi lebih nyaman. Pertahankan suasana positif ini!',
  },
  {
    key: 'okay',
    emoji: '🙂',
    label: 'Biasa Saja',
    bg: 'bg-[#E0F2FE]',
    border: 'border-[#7DD3FC]',
    text: 'text-[#075985]',
    reply: 'Hari yang santai juga berharga. Semoga harimu makin cerah sebentar lagi!',
  },
  {
    key: 'sad',
    emoji: '😢',
    label: 'Sedih',
    bg: 'bg-[#E0E7FF]',
    border: 'border-[#A5B4FC]',
    text: 'text-[#3730A3]',
    reply: 'Tidak apa-apa kalau hari ini terasa berat. Kamu nggak sendirian — mau cerita ke Guru BK atau Agen?',
    needsSupport: true,
  },
  {
    key: 'angry',
    emoji: '😠',
    label: 'Kesal',
    bg: 'bg-[#FFEDD5]',
    border: 'border-[#FDBA74]',
    text: 'text-[#9A3412]',
    reply: 'Tarik napas pelan dulu yuk. Kalau ada hal yang mengganggu di sekolah, kamu boleh menceritakannya.',
    needsSupport: true,
  },
  {
    key: 'anxious',
    emoji: '😰',
    label: 'Cemas',
    bg: 'bg-[#EDE9FE]',
    border: 'border-[#C4B5FD]',
    text: 'text-[#5B21B6]',
    reply: 'Pelan-pelan saja ya, kamu sudah berusaha dengan baik. Jangan ragu mencari teman cerita yang aman.',
    needsSupport: true,
  },
  {
    key: 'confused',
    emoji: '🤔',
    label: 'Bingung',
    bg: 'bg-[#F1F5F9]',
    border: 'border-[#CBD5E1]',
    text: 'text-[#334155]',
    reply: 'Lagi banyak yang dipikirkan ya? Kamu bisa ngobrol bareng Agen Peer Support untuk cari jalan keluar bersama.',
  },
];

const CUTE_STICKERS = [
  { id: 'plane', emoji: '✈️', pos: 'top-3 left-3', cheer: 'Melesat terus, semangat belajar!' },
  { id: 'cloud', emoji: '☁️', pos: 'top-3 right-12', cheer: 'Hari ini langitmu cerah!' },
  { id: 'star', emoji: '⭐', pos: 'bottom-4 left-4', cheer: 'Kamu bintang kebaikan di kelas!' },
  { id: 'heart', emoji: '💖', pos: 'bottom-3 right-4', cheer: 'Saling peduli bikin sekolah hangat!' },
  { id: 'rainbow', emoji: '🌈', pos: 'top-14 left-1/2 -translate-x-1/2', cheer: 'Kamu berharga apa adanya!' },
  { id: 'note', emoji: '🎵', pos: 'bottom-14 right-3', cheer: 'Jangan lupa tersenyum hari ini!' },
];

const MASCOT_CHEERS = [
  'Hai! Senang banget ketemu kamu hari ini!',
  'Satu kebaikan kecil bisa bikin hari temanmu cerah.',
  'Kalau lagi capek, istirahat sebentar itu nggak apa-apa kok.',
  'Kamu hebat sudah berani belajar dan peduli sesama!',
  'Ingat, kamu selalu punya teman aman di PESULING!',
];

const CONFETTI_PIECES = [
  { tx: '-42px', ty: '-48px', color: '#FB7185' },
  { tx: '38px', ty: '-52px', color: '#38BDF8' },
  { tx: '-18px', ty: '-62px', color: '#FBBF24' },
  { tx: '22px', ty: '-40px', color: '#A78BFA' },
  { tx: '-55px', ty: '-22px', color: '#2DD4BF' },
  { tx: '54px', ty: '-26px', color: '#F97316' },
];

export function StudentDashboard({
  user,
  settings,
  stories,
  scenarios,
  materials,
  quizzes,
  whatsappContacts,
  notifications,
  agents,
  summary,
  onOpenStory,
  onNavigate,
  onMoodSaved,
  onUserUpdated,
}: StudentDashboardProps) {
  const {
    femaleUrl,
    maleUrl,
    femaleName,
    maleName,
    homeAnimationUrl,
    homeAnimationType,
    homeAnimationLabel,
  } = useMascots();

  const moodLogs = summary.moodLogs || [];
  const latestMoodLog = moodLogs[0];
  const [selectedMood, setSelectedMood] = useState<MoodKey | null>(latestMoodLog?.mood || null);
  const [moodNote, setMoodNote] = useState('');
  const [moodSaving, setMoodSaving] = useState(false);
  const [moodFeedback, setMoodFeedback] = useState('');
  const [moodBurstKey, setMoodBurstKey] = useState(0);

  const [stickerCheer, setStickerCheer] = useState('');
  const [wiggleStickerId, setWiggleStickerId] = useState<string | null>(null);
  const [mascotBubble, setMascotBubble] = useState('');
  const [mascotBounce, setMascotBounce] = useState<'female' | 'male' | null>(null);
  const [cheerIdx, setCheerIdx] = useState(0);

  const [animBusy, setAnimBusy] = useState(false);
  const [animMsg, setAnimMsg] = useState('');
  const [animErr, setAnimErr] = useState('');

  const activeAnimUrl = user.customAnimationUrl || homeAnimationUrl;
  const activeAnimType = user.customAnimationUrl ? user.customAnimationType : homeAnimationType;
  const isPersonalAnim = Boolean(user.customAnimationUrl);

  const activeMoodMeta = MOOD_OPTIONS.find((m) => m.key === selectedMood) || null;

  function triggerSticker(id: string, cheer: string) {
    playStickerSound(id);
    setWiggleStickerId(id);
    setStickerCheer(cheer);
    window.setTimeout(() => setWiggleStickerId((cur) => (cur === id ? null : cur)), 650);
  }

  function triggerMascotCheer(who: 'female' | 'male') {
    playBoingSound(who);
    const name = who === 'female' ? femaleName : maleName;
    const msg = MASCOT_CHEERS[cheerIdx % MASCOT_CHEERS.length];
    setCheerIdx((i) => i + 1);
    setMascotBubble(`${name}: "${msg}"`);
    setMascotBounce(who);
    window.setTimeout(() => setMascotBounce((cur) => (cur === who ? null : cur)), 600);
  }

  function handleSelectMoodEmoji(key: MoodKey) {
    playMoodSound(key);
    setSelectedMood(key);
    setMoodFeedback('');
    setMoodBurstKey((k) => k + 1);
  }

  async function handleSaveMood() {
    if (!selectedMood) return;
    setMoodSaving(true);
    setMoodFeedback('');
    try {
      const res = await apiRequest<{ entry: MoodEntry; moodLogs: MoodEntry[] }>('/api/mood', {
        method: 'POST',
        body: JSON.stringify({ mood: selectedMood, note: moodNote }),
      });
      setMoodNote('');
      playChimeSound();
      setMoodFeedback('Suasana hatimu hari ini berhasil disimpan!');
      onMoodSaved?.(res.moodLogs);
    } catch (err) {
      setMoodFeedback(err instanceof Error ? err.message : 'Gagal menyimpan suasana hati.');
    } finally {
      setMoodSaving(false);
    }
  }

  async function handleUploadMyAnimation(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setAnimErr('Ukuran animasi maksimal 15 MB.');
      setAnimMsg('');
      return;
    }
    setAnimBusy(true);
    setAnimErr('');
    setAnimMsg('');
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const res = await apiRequest<{ user: PublicUser }>('/api/profile/animation', {
        method: 'POST',
        body: JSON.stringify({ filename: file.name, dataUrl }),
      });
      onUserUpdated?.(res.user);
      setAnimMsg('Animasi berandamu berhasil diganti!');
    } catch (err) {
      setAnimErr(err instanceof Error ? err.message : 'Gagal mengunggah animasi.');
    } finally {
      setAnimBusy(false);
    }
  }

  async function handleResetMyAnimation() {
    setAnimBusy(true);
    setAnimErr('');
    setAnimMsg('');
    try {
      const res = await apiRequest<{ user: PublicUser }>('/api/profile/animation', {
        method: 'DELETE',
      });
      onUserUpdated?.(res.user);
      setAnimMsg('Animasi beranda dikembalikan ke tampilan default.');
    } catch (err) {
      setAnimErr(err instanceof Error ? err.message : 'Gagal mereset animasi.');
    } finally {
      setAnimBusy(false);
    }
  }

  const latestStory = stories[0];
  const continueStory = stories.find((s) => {
    const p = summary.storyProgressMap[s.id];
    return p && !p.completed && p.watchedSeconds > 0;
  });
  const recommendedMaterials = materials.slice(0, 3);
  const latestSimulators = scenarios.slice(0, 3);
  const availableQuizzes = quizzes.slice(0, 3);

  const bkContacts = whatsappContacts.filter((c) => c.roleType === 'guru_bk' && c.active);
  const primaryBk = bkContacts.find((c) => c.isPrimary) || bkContacts[0];
  const agentContacts = whatsappContacts.filter((c) => c.roleType === 'agen' && c.active && c.available);

  const storyPct = summary.totalStories
    ? Math.round((summary.completedStories / summary.totalStories) * 100)
    : 0;
  const simDoneUnique = new Set(summary.simulatorAttempts.map((a) => a.scenarioId)).size;
  const simPct = scenarios.length ? Math.round((simDoneUnique / scenarios.length) * 100) : 0;

  return (
    <div className="space-y-7 animate-slide-up">
      {/* Inclusive Welcome Hero with Dual Editable 3D Mascots + Glossy Interactive Stickers */}
      <section className="bg-white/95 rounded-3xl border-2 border-white card-3d-pink overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-3.5 bg-gradient-to-br from-[#FFFFFF] via-[#FFF1F2]/70 to-[#E0F2FE]/60 relative">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-extrabold text-[#0284C7]">
              {settings.schoolName} · Peer Support Counseling
            </p>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#FEF3C7] to-[#FFEDD5] text-[#B45309] text-[11px] font-bold shadow-xs">
              <Sparkles className="w-3 h-3 animate-sparkle" />
              <span>Ruang Ceria 3D</span>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#182230] leading-tight">
            Halo, {user.displayName}! Mari ciptakan ruang belajar yang ceria & aman.
          </h1>
          <p className="text-sm text-[#475569] leading-relaxed max-w-xl">
            {settings.welcomeMessage}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('edustory')}
              className="px-5 py-3 rounded-2xl btn-3d btn-3d-pink text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Tonton EduStory</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('simulator')}
              className="px-5 py-3 rounded-2xl btn-3d btn-3d-violet text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span>Bystander Simulator</span>
            </button>
          </div>

          {stickerCheer && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-[#FFFBEB] to-[#FFE4E6] border-2 border-[#FDE68A] text-xs font-bold text-[#92400E] w-fit animate-squish-3d shadow-sm">
              <Heart className="w-3.5 h-3.5 text-[#E11D48] fill-current shrink-0" />
              <span>{stickerCheer}</span>
            </div>
          )}
        </div>

        {/* Vibrant Playful 3D Mascot & Glossy Toy Sticker Stage */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#FDA4AF]/75 via-[#FDE68A]/85 to-[#7DD3FC]/80 p-6 pt-8 pb-7 flex flex-col items-center justify-center relative min-h-[255px] overflow-hidden">
          {CUTE_STICKERS.map((st, idx) => (
            <button
              key={st.id}
              type="button"
              data-sfx="custom"
              onClick={() => triggerSticker(st.id, st.cheer)}
              title="Klik stiker untuk suara & penyemangat!"
              aria-label={`Stiker penyemangat ${st.cheer}`}
              className={`absolute ${st.pos} w-9 h-9 rounded-full bg-white/95 sticker-3d flex items-center justify-center text-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4899] ${
                wiggleStickerId === st.id
                  ? 'animate-squish-3d'
                  : idx % 2 === 0
                    ? 'animate-float-cloud'
                    : 'animate-sparkle'
              }`}
              style={{ animationDelay: `${idx * 0.45}s` }}
            >
              {st.emoji}
            </button>
          ))}

          {mascotBubble && (
            <div className="relative z-10 mb-3 max-w-[260px] rounded-2xl bg-white/95 border-2 border-[#FDE68A] px-3.5 py-2 text-xs font-bold text-[#182230] shadow-lg text-center animate-squish-3d">
              {mascotBubble}
            </div>
          )}

          <div className="relative z-10 flex items-center justify-center gap-5">
            <button
              type="button"
              data-sfx="custom"
              onClick={() => triggerMascotCheer('female')}
              className={`flex flex-col items-center cursor-pointer group focus-visible:outline-none ${
                mascotBounce === 'female' ? 'animate-squish-3d' : 'animate-bouncy-hop'
              }`}
              aria-label={`Sapa ${femaleName}`}
            >
              <span className="p-1.5 rounded-full bg-gradient-to-br from-[#FB7185] via-[#F472B6] to-[#FBBF24] shadow-[0_7px_0_#BE123C,0_14px_24px_-8px_rgba(225,29,72,0.55)]">
                <Avatar
                  src={femaleUrl}
                  gender="female"
                  alt={`Maskot Perempuan ${femaleName}`}
                  size="xl"
                  className="border-4 border-white group-hover:scale-105 transition-transform"
                />
              </span>
              <span className="mt-3 px-3 py-0.5 rounded-full bg-white/95 text-xs font-extrabold text-[#BE123C] shadow-sm">
                {femaleName} · Sahabat Empati
              </span>
            </button>
            <button
              type="button"
              data-sfx="custom"
              onClick={() => triggerMascotCheer('male')}
              className={`flex flex-col items-center cursor-pointer group focus-visible:outline-none ${
                mascotBounce === 'male' ? 'animate-squish-3d' : 'animate-bouncy-hop'
              }`}
              style={{ animationDelay: mascotBounce === 'male' ? '0s' : '0.65s' }}
              aria-label={`Sapa ${maleName}`}
            >
              <span className="p-1.5 rounded-full bg-gradient-to-br from-[#38BDF8] via-[#60A5FA] to-[#34D399] shadow-[0_7px_0_#0369A1,0_14px_24px_-8px_rgba(2,132,199,0.55)]">
                <Avatar
                  src={maleUrl}
                  gender="male"
                  alt={`Maskot Laki-laki ${maleName}`}
                  size="xl"
                  className="border-4 border-white group-hover:scale-105 transition-transform"
                />
              </span>
              <span className="mt-3 px-3 py-0.5 rounded-full bg-white/95 text-xs font-extrabold text-[#0369A1] shadow-sm">
                {maleName} · Bystander Aman
              </span>
            </button>
          </div>
          <p className="relative z-10 mt-3 text-[11px] font-bold text-[#1E293B] bg-white/80 px-3 py-0.5 rounded-full shadow-xs">
            Tekan maskot atau stiker untuk suara lucu ✨
          </p>
        </div>
      </section>

      {/* Interactive Row: Suasana Hati Hari Ini (8 3D Emojis) + Custom Animasi Karakter Beranda */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Mood Check-in Card */}
        <div className="lg:col-span-7 bg-gradient-to-br from-white via-[#FEF3C7]/45 to-[#FFE4E6]/50 rounded-3xl border-2 border-[#FDE68A] card-3d-amber p-6 flex flex-col justify-between gap-4 relative overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#182230] flex items-center gap-2">
                <SmilePlus className="w-5 h-5 text-[#E11D48]" />
                <span>Bagaimana Suasana Hatimu Hari Ini?</span>
              </h2>
              <p className="text-xs text-[#526174] mt-0.5">
                Pilih emoji yang paling menggambarkan perasaanmu sekarang. Ceritamu aman di sini.
              </p>
            </div>
            {latestMoodLog && (
              <span className="px-3 py-1 rounded-full bg-white border border-[#FDE68A] text-[11px] font-semibold text-[#92400E] whitespace-nowrap">
                Terakhir: {MOOD_OPTIONS.find((m) => m.key === latestMoodLog.mood)?.emoji}{' '}
                {MOOD_OPTIONS.find((m) => m.key === latestMoodLog.mood)?.label}
              </span>
            )}
          </div>

          <div className="relative grid grid-cols-4 sm:grid-cols-8 gap-2">
            {moodBurstKey > 0 && (
              <div
                key={moodBurstKey}
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
                aria-hidden="true"
              >
                {CONFETTI_PIECES.map((c, idx) => (
                  <span
                    key={idx}
                    className="absolute w-2.5 h-2.5 rounded-full animate-confetti"
                    style={
                      {
                        backgroundColor: c.color,
                        ['--tx' as string]: c.tx,
                        ['--ty' as string]: c.ty,
                      } as CSSProperties
                    }
                  />
                ))}
              </div>
            )}

            {MOOD_OPTIONS.map((m) => {
              const active = selectedMood === m.key;
              return (
                <button
                  key={m.key}
                  type="button"
                  data-sfx="custom"
                  onClick={() => handleSelectMoodEmoji(m.key)}
                  className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1.5 rounded-2xl border-2 btn-3d cursor-pointer ${
                    active
                      ? `${m.bg} ${m.border} ${m.text} scale-105 animate-squish-3d`
                      : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-[#FBBF24]'
                  }`}
                >
                  <span className="text-2xl leading-none" role="img" aria-label={m.label}>
                    {m.emoji}
                  </span>
                  <span className="text-[11px] font-bold leading-tight text-center">
                    {m.label}
                  </span>
                </button>
              );
            })}
          </div>

          {activeMoodMeta && (
            <div className={`rounded-2xl border-2 p-3.5 text-xs ${activeMoodMeta.bg} ${activeMoodMeta.border} ${activeMoodMeta.text} space-y-2`}>
              <p className="font-bold leading-relaxed">
                {activeMoodMeta.emoji} {femaleName} & {maleName}: {activeMoodMeta.reply}
              </p>
              {activeMoodMeta.needsSupport && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('peer_connect')}
                    className="px-3.5 py-1.5 rounded-xl btn-3d btn-3d-violet text-xs font-bold cursor-pointer"
                  >
                    Ngobrol dengan Agen
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('reporting')}
                    className="px-3.5 py-1.5 rounded-xl btn-3d btn-3d-pink text-xs font-bold cursor-pointer"
                  >
                    Lapor Aman ke Guru BK
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={moodNote}
              onChange={(e) => setMoodNote(e.target.value)}
              maxLength={140}
              placeholder="Catatan singkat (opsional), mis. 'Seru kerja kelompok hari ini'"
              className="flex-1 px-3.5 py-2.5 rounded-xl border-2 border-[#E4EAF2] bg-white text-xs text-[#182230] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
            />
            <button
              type="button"
              data-sfx="custom"
              disabled={!selectedMood || moodSaving}
              onClick={handleSaveMood}
              className="px-5 py-2.5 rounded-xl btn-3d btn-3d-pink text-xs font-bold whitespace-nowrap disabled:opacity-50 cursor-pointer"
            >
              {moodSaving ? 'Menyimpan...' : 'Simpan Suasana Hati'}
            </button>
          </div>

          {moodFeedback && (
            <p className="text-xs font-semibold text-[#0F766E]">{moodFeedback}</p>
          )}

          {moodLogs.length > 0 && (
            <div className="pt-2 border-t border-[#FDE68A]/70 flex items-center gap-2 overflow-x-auto pb-0.5">
              <span className="text-[11px] font-medium text-[#64748B] shrink-0">Jejak mood:</span>
              {moodLogs.slice(0, 6).map((log) => {
                const meta = MOOD_OPTIONS.find((m) => m.key === log.mood);
                return (
                  <span
                    key={log.id}
                    title={log.note ? `${meta?.label}: ${log.note}` : meta?.label}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-[#EDF2F7] text-[11px] text-[#334155] shrink-0"
                  >
                    <span>{meta?.emoji}</span>
                    <span>{meta?.label}</span>
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* Customizable Animated Character Companion Slot */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#EDE9FE]/80 via-white to-[#E0F2FE]/85 rounded-3xl border-2 border-[#C4B5FD] card-3d-violet p-5 flex flex-col justify-between gap-3.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#5B21B6] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#7C3AED]" />
                <span>{homeAnimationLabel || 'Teman Animasi Harian'}</span>
              </h2>
              <p className="text-[11px] text-[#526174] mt-0.5">
                {isPersonalAnim
                  ? 'Memakai animasi pribadimu — GIF, WebP, atau MP4'
                  : 'Kamu bisa mengganti dengan animasi favoritmu sendiri!'}
              </p>
            </div>
            {isPersonalAnim && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#6D28D9] text-[10px] font-bold shrink-0">
                Kustom
              </span>
            )}
          </div>

          <div className="relative rounded-2xl border-2 border-dashed border-[#C4B5FD] bg-gradient-to-br from-[#FFE4E6]/60 via-[#FEF3C7]/60 to-[#E0F2FE]/70 h-44 overflow-hidden flex items-center justify-center">
            {activeAnimUrl ? (
              activeAnimType === 'video' ? (
                <video
                  src={activeAnimUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={activeAnimUrl}
                  alt={homeAnimationLabel}
                  className="w-full h-full object-cover"
                />
              )
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 p-4">
                <div className="flex items-center justify-center gap-3">
                  <div className="animate-char-float">
                    <Avatar
                      src={femaleUrl}
                      gender="female"
                      alt={femaleName}
                      size="lg"
                      className="border-4 border-white shadow-md"
                    />
                  </div>
                  <span className="text-xl animate-sparkle">✨</span>
                  <div className="animate-char-float" style={{ animationDelay: '0.5s' }}>
                    <Avatar
                      src={maleUrl}
                      gender="male"
                      alt={maleName}
                      size="lg"
                      className="border-4 border-white shadow-md"
                    />
                  </div>
                </div>
                <p className="text-[11px] font-semibold text-[#475569] bg-white/80 px-3 py-0.5 rounded-full">
                  {femaleName} & {maleName} siap menemani belajar!
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="flex-1 py-2.5 px-3 rounded-xl btn-3d btn-3d-violet text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap">
              <Upload className="w-3.5 h-3.5" />
              <span>{animBusy ? 'Mengunggah...' : 'Ganti Animasi Sendiri'}</span>
              <input
                type="file"
                accept="image/gif,image/webp,image/png,image/jpeg,video/mp4,video/webm"
                className="sr-only"
                disabled={animBusy}
                onChange={handleUploadMyAnimation}
              />
            </label>
            {isPersonalAnim && (
              <button
                type="button"
                disabled={animBusy}
                onClick={handleResetMyAnimation}
                className="py-2.5 px-3 rounded-xl btn-3d btn-3d-soft border border-[#C4B5FD] text-[#6D28D9] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
          {animMsg && <p className="text-[11px] font-semibold text-[#0F766E]">{animMsg}</p>}
          {animErr && <p className="text-[11px] font-semibold text-[#BE123C]">{animErr}</p>}
        </div>
      </section>

      {/* Priority Support Cards: WhatsApp Guru BK & Agen Peer Support */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Card: Hubungi Guru BK */}
        <div className="lg:col-span-6 bg-gradient-to-br from-[#E0F2FE] via-[#F0FDFA] to-white rounded-3xl border-2 border-[#7DD3FC] card-3d-sky p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <h2 className="text-lg font-extrabold text-[#0C4A6E]">
                {settings.whatsappBkBannerTitle}
              </h2>
              <p className="text-sm text-[#334155] leading-relaxed">
                {settings.whatsappBkBannerBody}
              </p>
            </div>
            <Avatar src={primaryBk?.photoUrl} gender={primaryBk?.genderAvatar || 'male'} alt="Guru BK" size="md" className="border-4 border-white shadow-md animate-bouncy-hop" />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {primaryBk ? (
              <a
                href={buildWhatsAppUrl(primaryBk.phone, primaryBk.defaultMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl btn-3d btn-3d-blue text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Hubungi Guru BK via WhatsApp</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ) : (
              <span className="text-xs text-[#526174]">Kontak WhatsApp Guru BK belum diaktifkan admin.</span>
            )}
            <button
              type="button"
              onClick={() => onNavigate('reporting')}
              className="px-4 py-2.5 rounded-xl btn-3d btn-3d-pink text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Reporting Center</span>
            </button>
          </div>

          {bkContacts.length > 1 && (
            <div className="pt-3 border-t border-[#BAE6FD]/80 flex flex-wrap gap-3 text-xs text-[#0369A1]">
              {bkContacts.map((bk) => (
                <a
                  key={bk.id}
                  href={buildWhatsAppUrl(bk.phone, bk.defaultMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline font-medium"
                >
                  {bk.name} ({bk.officeHours || 'Jam Sekolah'})
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Card: Hubungi Agen Peer Support */}
        <div className="lg:col-span-6 bg-gradient-to-br from-[#EDE9FE] via-white to-[#FFE4E6]/70 rounded-3xl border-2 border-[#C4B5FD] card-3d-violet p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-extrabold text-[#5B21B6]">
              {settings.whatsappAgentBannerTitle}
            </h2>
            <p className="text-sm text-[#526174] leading-relaxed">
              {settings.whatsappAgentBannerBody}
            </p>
          </div>

          {agentContacts.length === 0 ? (
            <div className="rounded-2xl bg-white/80 p-4 text-xs text-[#526174] space-y-2 border border-[#EDE9FE]">
              <p>Saat ini belum ada agen Peer Support yang tersedia. Kamu tetap dapat menghubungi Guru BK kapan pun.</p>
              {primaryBk && (
                <a
                  href={buildWhatsAppUrl(primaryBk.phone, primaryBk.defaultMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#6D28D9] font-medium hover:underline inline-flex items-center gap-1"
                >
                  <span>Hubungi Guru BK via WhatsApp</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {agentContacts.slice(0, 2).map((ag) => (
                <div key={ag.id} className="rounded-2xl bg-white/90 border border-[#EDE9FE] p-3.5 flex flex-col gap-3 shadow-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar src={ag.photoUrl} gender={ag.genderAvatar} alt={ag.name} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#182230] truncate">{ag.name}</p>
                      <p className="text-[11px] text-[#526174] truncate">{ag.titleOrClass}</p>
                    </div>
                  </div>
                  <a
                    href={buildWhatsAppUrl(ag.phone, ag.defaultMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-1.5 px-3 rounded-lg bg-[#EDE9FE] border border-[#C4B5FD] hover:bg-[#DDD6FE] text-[#5B21B6] text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Hubungi via WhatsApp</span>
                  </a>
                </div>
              ))}
            </div>
          )}

          <p className="text-[11px] text-[#64748B] leading-relaxed">
            Dukungan agen bersifat pendampingan awal, bukan pengganti Guru BK.
          </p>
        </div>
      </section>

      {/* Colorful 3D Progress Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="bg-gradient-to-br from-[#FFE4E6] to-white rounded-3xl border-2 border-[#FDA4AF] card-3d-pink p-5 cursor-pointer" onClick={() => onNavigate('edustory')}>
          <p className="text-xs font-bold text-[#BE123C]">Progress EduStory</p>
          <p className="text-3xl font-extrabold text-[#182230] tabular-nums mt-1">
            {summary.completedStories}/{summary.totalStories}
          </p>
          <div className="w-full h-2.5 bg-[#FFE4E6] rounded-full overflow-hidden mt-3 border border-[#FECDD3]">
            <div className="h-full bg-gradient-to-r from-[#E11D48] to-[#FB7185] transition-all" style={{ width: `${storyPct}%` }} />
          </div>
        </div>
        <div className="bg-gradient-to-br from-[#E0F2FE] to-white rounded-3xl border-2 border-[#7DD3FC] card-3d-sky p-5 cursor-pointer" onClick={() => onNavigate('simulator')}>
          <p className="text-xs font-bold text-[#0369A1]">Bystander Simulator</p>
          <p className="text-3xl font-extrabold text-[#182230] tabular-nums mt-1">
            {simDoneUnique}/{scenarios.length}
          </p>
          <div className="w-full h-2.5 bg-[#E0F2FE] rounded-full overflow-hidden mt-3 border border-[#BAE6FD]">
            <div className="h-full bg-gradient-to-r from-[#0284C7] to-[#38BDF8] transition-all" style={{ width: `${simPct}%` }} />
          </div>
        </div>
        <div className="bg-gradient-to-br from-[#EDE9FE] to-white rounded-3xl border-2 border-[#C4B5FD] card-3d-violet p-5 cursor-pointer" onClick={() => onNavigate('materials')}>
          <p className="text-xs font-bold text-[#6D28D9]">Materi Selesai</p>
          <p className="text-3xl font-extrabold text-[#182230] tabular-nums mt-1">
            {summary.completedMaterials.length}/{materials.length}
          </p>
          <p className="text-xs text-[#6D28D9] font-semibold mt-2">Peer Support Academy</p>
        </div>
        <div className="bg-gradient-to-br from-[#FEF3C7] to-white rounded-3xl border-2 border-[#FCD34D] card-3d-amber p-5">
          <p className="text-xs font-bold text-[#B45309]">Badge Pencapaian</p>
          <p className="text-3xl font-extrabold text-[#182230] tabular-nums mt-1">
            {summary.badges.length}
          </p>
          <p className="text-xs text-[#92400E] font-medium mt-2 truncate">
            {summary.badges[0]?.title || 'Mulai belajar untuk membuka badge'}
          </p>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Continue Watching & Latest EduStory */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {continueStory && (
              <article
                onClick={() => onOpenStory(continueStory.id)}
                className="bg-white rounded-2xl border border-[#E4EAF2] overflow-hidden cursor-pointer hover:border-[#0D9488] transition-colors"
              >
                <div className="relative h-36 bg-[#EAF1F6]">
                  <img
                    src={safeMediaUrl(continueStory.thumbnailUrl) || getBackdropImage('classroom')}
                    alt={continueStory.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#182230]/75 to-transparent flex items-end p-3">
                    <span className="text-xs text-white font-medium">Lanjutkan Video</span>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="text-sm font-bold text-[#182230]">{continueStory.title}</h3>
                  <p className="text-xs text-[#526174] mt-1">{continueStory.category} · {continueStory.durationLabel}</p>
                </div>
              </article>
            )}

            {latestStory && (
              <article
                onClick={() => onOpenStory(latestStory.id)}
                className="bg-white rounded-2xl border border-[#E4EAF2] overflow-hidden cursor-pointer hover:border-[#0D9488] transition-colors"
              >
                <div className="relative h-36 bg-[#EAF1F6]">
                  <img
                    src={safeMediaUrl(latestStory.thumbnailUrl) || getBackdropImage('courtyard')}
                    alt={latestStory.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#182230]/75 to-transparent flex items-end p-3">
                    <span className="text-xs text-white font-medium">EduStory Terbaru</span>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="text-sm font-bold text-[#182230]">{latestStory.title}</h3>
                  <p className="text-xs text-[#526174] mt-1">{latestStory.category} · {latestStory.durationLabel}</p>
                </div>
              </article>
            )}
          </div>

          {/* Recommended Materials & Simulator */}
          <section className="bg-white rounded-2xl border border-[#E4EAF2] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#182230] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#D97706]" />
                <span>Rekomendasi Materi</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('materials')}
                className="text-xs font-semibold text-[#B45309] hover:underline"
              >
                Lihat Semua
              </button>
            </div>
            <div className="divide-y divide-[#EDF2F7]">
              {recommendedMaterials.map((mat) => (
                <div key={mat.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#182230] truncate">{mat.title}</p>
                    <p className="text-xs text-[#526174] truncate">{mat.category}{mat.mandatory ? ' · Wajib' : ''}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('materials')}
                    className="text-xs font-semibold text-[#B45309] whitespace-nowrap shrink-0 hover:underline"
                  >
                    Buka
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-[#E4EAF2] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#182230] flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#7C3AED]" />
                <span>Simulator Terbaru</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('simulator')}
                className="text-xs font-semibold text-[#6D28D9] hover:underline"
              >
                Semua 15 Kasus
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {latestSimulators.map((sc, idx) => {
                const styles = [
                  'border-[#BAE6FD] bg-[#F0F9FF]/60 hover:border-[#0284C7]',
                  'border-[#DDD6FE] bg-[#F5F3FF]/60 hover:border-[#7C3AED]',
                  'border-[#FECDD3] bg-[#FFF1F2]/60 hover:border-[#E11D48]',
                ];
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => onNavigate('simulator')}
                    className={`text-left p-3.5 rounded-xl border transition-colors ${styles[idx % styles.length]}`}
                  >
                    <p className="text-[11px] font-medium text-[#526174]">Level {sc.level} · {sc.levelLabel}</p>
                    <p className="text-sm font-semibold text-[#182230] mt-1 line-clamp-2">{sc.title}</p>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Sidebar Info */}
        <div className="lg:col-span-4 space-y-6">
          {/* Notifications */}
          <section className="bg-gradient-to-br from-[#FFFBEB] to-white rounded-2xl border border-[#FDE68A] p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#92400E] flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#D97706]" />
              <span>Notifikasi Penting</span>
            </h2>
            <div className="space-y-3">
              {notifications.slice(0, 3).map((n) => (
                <div key={n.id} className="text-xs border-b last:border-b-0 border-[#FDE68A]/70 pb-2.5 last:pb-0">
                  <p className="font-semibold text-[#182230]">{n.title}</p>
                  <p className="text-[#526174] mt-0.5 leading-relaxed">{n.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Quizzes */}
          <section className="bg-white rounded-2xl border border-[#E4EAF2] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#182230] flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-[#0284C7]" />
                <span>Kuis Tersedia</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('quizzes')}
                className="text-xs font-semibold text-[#0369A1] hover:underline"
              >
                Lihat
              </button>
            </div>
            {availableQuizzes.map((q) => (
              <div key={q.id} className="flex items-center justify-between gap-2 text-xs">
                <span className="text-[#182230] truncate">{q.title}</span>
                <span className="font-mono text-[#526174] tabular-nums shrink-0">{q.questions.length} soal</span>
              </div>
            ))}
          </section>

          {/* Badges */}
          <section className="bg-white rounded-2xl border border-[#E4EAF2] p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#182230] flex items-center gap-2">
              <Award className="w-4 h-4 text-[#D97706]" />
              <span>Badge Pencapaian</span>
            </h2>
            {summary.badges.length === 0 ? (
              <p className="text-xs text-[#526174]">Tonton EduStory atau coba Bystander Simulator untuk mendapatkan badge.</p>
            ) : (
              <div className="space-y-2.5">
                {summary.badges.slice(0, 3).map((b) => (
                  <div key={b.id} className="text-xs">
                    <p className="font-semibold text-[#182230]">{b.title}</p>
                    <p className="text-[#526174]">{b.description}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Available Agents */}
          <section className="bg-white rounded-2xl border border-[#E4EAF2] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#182230]">Agen yang Tersedia</h2>
              <button
                type="button"
                onClick={() => onNavigate('peer_connect')}
                className="text-xs text-[#0F766E] hover:underline"
              >
                Hubungi
              </button>
            </div>
            <div className="space-y-2.5">
              {agents.slice(0, 3).map((ag) => (
                <div key={ag.id} className="flex items-center gap-2.5">
                  <Avatar src={ag.photoUrl} gender={ag.genderAvatar} alt={ag.fullName} size="xs" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#182230] truncate">{ag.fullName}</p>
                    <p className="text-[11px] text-[#526174] truncate">{ag.classOrPosition}</p>
                  </div>
                  <span className="text-[11px] text-[#0F766E] whitespace-nowrap">
                    {ag.agentAvailable ? 'Tersedia' : 'Sibuk'}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Learning History */}
          <section className="bg-white rounded-2xl border border-[#E4EAF2] p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#182230] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#0D9488]" />
              <span>Riwayat Pembelajaran</span>
            </h2>
            <ul className="space-y-2 text-xs">
              {summary.recentActivity.slice(0, 4).map((act) => (
                <li key={act.id} className="text-[#526174]">
                  <span className="text-[#182230]">{act.label}</span>
                  <span className="block text-[11px] font-mono tabular-nums mt-0.5">
                    {formatIndonesianDate(act.timestamp)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
