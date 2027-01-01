import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Subtitles,
  ArrowLeft,
  CheckCircle2,
  BookOpen,
  SkipBack,
  SkipForward,
  AlertCircle,
  Loader2,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Headphones,
} from 'lucide-react';
import { getBackdropImage, safeMediaUrl } from '../constants/assets';
import { useMascots } from '../context/MascotContext';
import {
  buildUnifiedStoryNarration,
  getNarratorVoice,
  NARRATOR_VOICES,
  type NarratorVoice,
} from '../constants/voices';
import { apiRequest, getAuthToken } from '../lib/api';
import type { EduStory, StoryProgress } from '../types/pesuling';

interface EduStoryViewProps {
  stories: EduStory[];
  progressMap: Record<string, StoryProgress>;
  initialStoryId?: string | null;
  onProgressUpdate: (storyId: string, progress: StoryProgress) => void;
  onStoryViewsUpdate: (storyId: string, views: number) => void;
  isAdmin: boolean;
  onNavigateAdminVideo?: () => void;
}

const CARD_PALETTES = [
  { border: 'hover:border-[#38BDF8]', badge: 'bg-[#E0F2FE] text-[#0369A1]', bar: 'bg-[#0284C7]', ring: 'text-[#0284C7]' },
  { border: 'hover:border-[#FB7185]', badge: 'bg-[#FFE4E6] text-[#BE123C]', bar: 'bg-[#E11D48]', ring: 'text-[#E11D48]' },
  { border: 'hover:border-[#A78BFA]', badge: 'bg-[#EDE9FE] text-[#6D28D9]', bar: 'bg-[#7C3AED]', ring: 'text-[#7C3AED]' },
  { border: 'hover:border-[#FBBF24]', badge: 'bg-[#FEF3C7] text-[#B45309]', bar: 'bg-[#D97706]', ring: 'text-[#D97706]' },
  { border: 'hover:border-[#2DD4BF]', badge: 'bg-[#CCFBF1] text-[#0F766E]', bar: 'bg-[#0D9488]', ring: 'text-[#0D9488]' },
  { border: 'hover:border-[#818CF8]', badge: 'bg-[#E0E7FF] text-[#4338CA]', bar: 'bg-[#4F46E5]', ring: 'text-[#4F46E5]' },
];

export function EduStoryView({
  stories,
  progressMap,
  initialStoryId,
  onProgressUpdate,
  onStoryViewsUpdate,
  isAdmin,
  onNavigateAdminVideo,
}: EduStoryViewProps) {
  const { femaleUrl, maleUrl, femaleName, maleName } = useMascots();
  const [selectedId, setSelectedId] = useState<string | null>(initialStoryId || null);
  const [categoryFilter, setCategoryFilter] = useState<string>('Semua');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (initialStoryId) setSelectedId(initialStoryId);
  }, [initialStoryId]);

  const categories = useMemo(() => {
    const uniq = Array.from(new Set(stories.map((s) => s.category)));
    return ['Semua', ...uniq];
  }, [stories]);

  const filtered = useMemo(() => {
    return stories.filter((s) => {
      const matchCat = categoryFilter === 'Semua' || s.category === categoryFilter;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.theme.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [stories, categoryFilter, search]);

  const activeStory = useMemo(
    () => stories.find((s) => s.id === selectedId) || null,
    [stories, selectedId],
  );

  if (activeStory) {
    return (
      <EduStoryPlayer
        story={activeStory}
        progress={progressMap[activeStory.id]}
        onBack={() => setSelectedId(null)}
        onProgressUpdate={onProgressUpdate}
        onStoryViewsUpdate={onStoryViewsUpdate}
        isAdmin={isAdmin}
        onNavigateAdminVideo={onNavigateAdminVideo}
      />
    );
  }

  const completedCount = stories.filter((s) => progressMap[s.id]?.completed).length;

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="bg-gradient-to-r from-[#7DD3FC]/70 via-[#FDA4AF]/60 to-[#FDE68A]/75 rounded-3xl border-2 border-white card-3d-sky p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center shrink-0">
            <img
              src={femaleUrl}
              alt={`Maskot Perempuan ${femaleName}`}
              referrerPolicy="no-referrer"
              className="w-13 h-13 rounded-full object-cover object-top border-4 border-white shadow-md animate-bouncy-hop"
            />
            <img
              src={maleUrl}
              alt={`Maskot Laki-laki ${maleName}`}
              referrerPolicy="no-referrer"
              className="w-13 h-13 -ml-3 rounded-full object-cover object-top border-4 border-white shadow-md animate-bouncy-hop"
              style={{ animationDelay: '0.5s' }}
            />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#182230]">
              EduStory — Cerita Animasi Anti-Bullying
            </h1>
            <p className="text-sm text-[#334155] mt-1 max-w-2xl">
              Tonton cerita dengan <strong>1 narasi utuh</strong>, pilihan suara pendongeng seru seperti suara manusia, subtitle bahasa Indonesia, pesan moral, dan kuis.
            </p>
          </div>
        </div>
        <div className="bg-white/95 px-4 py-2.5 rounded-2xl border-2 border-white text-sm text-[#334155] tabular-nums whitespace-nowrap shrink-0 shadow-md">
          Progress: <strong className="text-[#0284C7]">{completedCount}/{stories.length}</strong> cerita selesai
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1">
          {categories.slice(0, 6).map((cat, idx) => {
            const activeColors = [
              'btn-3d btn-3d-blue',
              'btn-3d btn-3d-pink',
              'btn-3d btn-3d-violet',
              'btn-3d btn-3d-amber',
              'btn-3d btn-3d-teal',
              'btn-3d btn-3d-blue',
            ];
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                  categoryFilter === cat
                    ? activeColors[idx % activeColors.length]
                    : 'btn-3d btn-3d-soft border border-[#E2E8F0] text-[#475569] hover:text-[#182230]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari judul atau tema cerita..."
          className="px-3.5 py-2.5 rounded-xl border-2 border-[#E2E8F0] bg-white text-sm w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
        />
      </div>

      {/* Stories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filtered.map((story, i) => {
          const pal = CARD_PALETTES[i % CARD_PALETTES.length];
          const card3dClasses = [
            'card-3d-sky border-[#7DD3FC]',
            'card-3d-pink border-[#FDA4AF]',
            'card-3d-violet border-[#C4B5FD]',
            'card-3d-amber border-[#FCD34D]',
            'card-3d-mint border-[#5EEAD4]',
            'card-3d-violet border-[#A5B4FC]',
          ];
          const prog = progressMap[story.id];
          const pct = prog
            ? Math.min(100, Math.round((prog.watchedSeconds / Math.max(1, story.durationSeconds)) * 100))
            : 0;
          const hasMp4 = Boolean(safeMediaUrl(story.videoUrl));
          return (
            <article
              key={story.id}
              onClick={() => setSelectedId(story.id)}
              className={`group bg-white rounded-3xl border-2 overflow-hidden flex flex-col cursor-pointer ${card3dClasses[i % card3dClasses.length]}`}
            >
              <div className="relative aspect-[16/9] bg-[#EAF1F6] overflow-hidden">
                <img
                  src={safeMediaUrl(story.thumbnailUrl) || getBackdropImage('classroom')}
                  alt={story.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#182230]/75 via-[#182230]/20 to-transparent flex items-end justify-between p-3.5">
                  <span className="text-xs text-white/95 font-medium">
                    {hasMp4 ? 'Video MP4 + 1 Narasi Utuh' : 'Cerita Animasi · 1 Narasi Utuh'}
                  </span>
                  <span className="font-mono text-xs text-white tabular-nums">
                    {story.durationLabel}
                  </span>
                </div>
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className={`w-12 h-12 rounded-full bg-white/95 ${pal.ring} flex items-center justify-center shadow-lg`}>
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  </span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center gap-2 text-xs text-[#526174] mb-2">
                  <span className={`px-2 py-0.5 rounded-md font-semibold ${pal.badge} truncate`}>
                    {story.category}
                  </span>
                  {story.mandatory && (
                    <span className="text-[#BE123C] font-semibold shrink-0">Wajib</span>
                  )}
                </div>

                <h2 className="text-base font-bold text-[#182230] leading-snug group-hover:text-[#0369A1] transition-colors">
                  {String(story.order).padStart(2, '0')}. {story.title}
                </h2>
                <p className="text-sm text-[#526174] mt-1.5 line-clamp-2 leading-relaxed">
                  {story.summary}
                </p>

                <div className="mt-auto pt-4 space-y-2">
                  <div className="w-full h-1.5 bg-[#EDF2F7] rounded-full overflow-hidden">
                    <div
                      className={`h-full ${pal.bar} transition-all`}
                      style={{ width: `${prog?.completed ? 100 : pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#526174] tabular-nums">
                    <span>
                      {prog?.completed ? (
                        <span className="text-[#0F766E] font-medium inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Selesai
                          {typeof prog.quizScore === 'number' ? ` · Nilai ${prog.quizScore}` : ''}
                        </span>
                      ) : pct > 0 ? (
                        `Lanjutkan · ${pct}%`
                      ) : (
                        'Belum ditonton'
                      )}
                    </span>
                    <span>{story.views} tayangan</span>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

interface PlayerProps {
  story: EduStory;
  progress?: StoryProgress;
  onBack: () => void;
  onProgressUpdate: (storyId: string, progress: StoryProgress) => void;
  onStoryViewsUpdate: (storyId: string, views: number) => void;
  isAdmin: boolean;
  onNavigateAdminVideo?: () => void;
}

async function fetchAuthAudioBlobUrl(url: string, signal?: AbortSignal): Promise<string> {
  const token = getAuthToken();
  const headers: Record<string, string> = { 'X-Requested-With': 'PESULING' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(url, {
    headers,
    credentials: 'include',
    signal,
  });
  if (!res.ok) {
    let msg = `Gagal memuat audio narasi (${res.status}).`;
    try {
      const data = await res.json();
      if (data?.error) msg = String(data.error);
    } catch {
      // ignore json parse error
    }
    throw new Error(msg);
  }
  const blob = await res.blob();
  return URL.createObjectURL(blob);
}

function EduStoryPlayer({
  story,
  progress,
  onBack,
  onProgressUpdate,
  onStoryViewsUpdate,
  isAdmin,
  onNavigateAdminVideo,
}: PlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const narrationAudioRef = useRef<HTMLAudioElement | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const storyboardTimerRef = useRef<number | null>(null);
  const activeFetchAbortRef = useRef<AbortController | null>(null);
  const previewFetchAbortRef = useRef<AbortController | null>(null);
  const audioBlobCacheRef = useRef<Map<string, string>>(new Map());
  const previewBlobCacheRef = useRef<Map<string, string>>(new Map());

  const hasMp4 = Boolean(safeMediaUrl(story.videoUrl));
  const unifiedNarration = useMemo(() => buildUnifiedStoryNarration(story), [story]);

  // Core playback state
  const { getMascot, femaleUrl, maleUrl, femaleName, maleName } = useMascots();
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [lastVolume, setLastVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [showSubtitle, setShowSubtitle] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(story.durationSeconds || 120);

  // Unified narration voice selection state
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>(NARRATOR_VOICES[0].id);
  const selectedVoice: NarratorVoice = useMemo(
    () => getNarratorVoice(selectedVoiceId),
    [selectedVoiceId],
  );
  const [narrationEnabled, setNarrationEnabled] = useState(true);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioReadyForVoice, setAudioReadyForVoice] = useState<string | null>(null);
  const [audioError, setAudioError] = useState('');
  const [previewLoadingId, setPreviewLoadingId] = useState<string | null>(null);
  const [showDialogueAccordion, setShowDialogueAccordion] = useState(false);

  // Keep refs synced for event listeners & intervals
  const mutedRef = useRef(muted);
  const volumeRef = useRef(volume);
  const isPlayingRef = useRef(isPlaying);
  mutedRef.current = muted;
  volumeRef.current = volume;
  isPlayingRef.current = isPlaying;

  // Compute current visual scene proportionally from unified playback timeline
  const sceneCount = Math.max(1, story.scenes.length);
  const sceneIdx = useMemo(() => {
    const ratio = duration > 0 ? Math.min(0.999, Math.max(0, currentTime / duration)) : 0;
    return Math.min(sceneCount - 1, Math.floor(ratio * sceneCount));
  }, [currentTime, duration, sceneCount]);
  const activeScene = story.scenes[sceneIdx] || story.scenes[0];

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<number[]>(
    Array(story.quizQuestions.length).fill(-1),
  );
  const [quizResult, setQuizResult] = useState<{
    score: number;
    passed: boolean;
    details: { questionId: string; correct: boolean; correctIndex: number; explanation: string }[];
  } | null>(null);
  const [quizBusy, setQuizBusy] = useState(false);

  // Helper: immediately stop ALL timers & sound sources
  const stopAllPlayback = useCallback(() => {
    if (storyboardTimerRef.current !== null) {
      window.clearInterval(storyboardTimerRef.current);
      storyboardTimerRef.current = null;
    }
    if (videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
    }
    if (narrationAudioRef.current && !narrationAudioRef.current.paused) {
      narrationAudioRef.current.pause();
    }
    if (previewAudioRef.current && !previewAudioRef.current.paused) {
      previewAudioRef.current.pause();
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
  }, []);

  // Apply volume & mute deterministically to EVERY audio/video element
  const applyVolumeAndMute = useCallback((nextVolume: number, nextMuted: boolean) => {
    const safeVol = Math.max(0, Math.min(1, nextVolume));
    const effectiveMuted = nextMuted || safeVol === 0;
    if (videoRef.current) {
      videoRef.current.volume = safeVol;
      videoRef.current.muted = effectiveMuted;
    }
    if (narrationAudioRef.current) {
      narrationAudioRef.current.volume = safeVol;
      narrationAudioRef.current.muted = effectiveMuted;
    }
    if (previewAudioRef.current) {
      previewAudioRef.current.volume = safeVol;
      previewAudioRef.current.muted = effectiveMuted;
    }
    if (effectiveMuted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  useEffect(() => {
    applyVolumeAndMute(volume, muted);
  }, [volume, muted, applyVolumeAndMute]);

  // Mark story view & clean up EVERYTHING on unmount / story change
  useEffect(() => {
    let active = true;
    apiRequest<{ views: number }>(`/api/edustories/${story.id}/view`, { method: 'POST' })
      .then((res) => {
        if (active) onStoryViewsUpdate(story.id, res.views);
      })
      .catch(() => {});

    return () => {
      active = false;
      activeFetchAbortRef.current?.abort();
      previewFetchAbortRef.current?.abort();
      stopAllPlayback();
      audioBlobCacheRef.current.forEach((blobUrl) => URL.revokeObjectURL(blobUrl));
      audioBlobCacheRef.current.clear();
      previewBlobCacheRef.current.forEach((blobUrl) => URL.revokeObjectURL(blobUrl));
      previewBlobCacheRef.current.clear();
    };
  }, [story.id, stopAllPlayback]);

  // Reset timeline & audio state when story changes
  useEffect(() => {
    stopAllPlayback();
    setCurrentTime(0);
    setDuration(story.durationSeconds || 120);
    setAudioReadyForVoice(null);
    setAudioError('');
    setQuizResult(null);
    setQuizAnswers(Array(story.quizQuestions.length).fill(-1));
  }, [story.id, story.durationSeconds, story.quizQuestions.length, stopAllPlayback]);

  const markStoryComplete = useCallback(
    (watchedSec: number) => {
      apiRequest<{ progress: StoryProgress }>(`/api/edustories/${story.id}/progress`, {
        method: 'POST',
        body: JSON.stringify({
          watchedSeconds: Math.max(1, Math.round(watchedSec)),
          completed: true,
        }),
      })
        .then((res) => onProgressUpdate(story.id, res.progress))
        .catch(() => {});
    },
    [story.id, onProgressUpdate],
  );

  // Silent fallback timer (used ONLY when narration audio is turned off or unavailable)
  useEffect(() => {
    const audioActive = Boolean(
      narrationEnabled &&
      audioReadyForVoice === selectedVoiceId &&
      narrationAudioRef.current?.src,
    );
    if (hasMp4 || !isPlaying || audioActive) {
      if (storyboardTimerRef.current !== null) {
        window.clearInterval(storyboardTimerRef.current);
        storyboardTimerRef.current = null;
      }
      return;
    }

    storyboardTimerRef.current = window.setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + 0.25;
        if (next >= duration) {
          stopAllPlayback();
          markStoryComplete(duration);
          return duration;
        }
        return next;
      });
    }, 250);

    return () => {
      if (storyboardTimerRef.current !== null) {
        window.clearInterval(storyboardTimerRef.current);
        storyboardTimerRef.current = null;
      }
    };
  }, [hasMp4, isPlaying, narrationEnabled, audioReadyForVoice, selectedVoiceId, duration, stopAllPlayback, markStoryComplete]);

  // Load 1 unified natural narration WAV for the current story & selected voice
  const ensureUnifiedAudioLoaded = useCallback(
    async (voiceId: string): Promise<HTMLAudioElement | null> => {
      const audioEl = narrationAudioRef.current;
      if (!audioEl) return null;

      const cacheKey = `${story.id}:${voiceId}`;
      const cached = audioBlobCacheRef.current.get(cacheKey);
      if (cached) {
        if (audioEl.src !== cached) {
          audioEl.src = cached;
          audioEl.load();
        }
        applyVolumeAndMute(volumeRef.current, mutedRef.current);
        setAudioReadyForVoice(voiceId);
        setAudioError('');
        return audioEl;
      }

      activeFetchAbortRef.current?.abort();
      const ctrl = new AbortController();
      activeFetchAbortRef.current = ctrl;
      setAudioLoading(true);
      setAudioError('');

      try {
        const blobUrl = await fetchAuthAudioBlobUrl(
          `/api/tts/story/${encodeURIComponent(story.id)}?voice=${encodeURIComponent(voiceId)}`,
          ctrl.signal,
        );
        if (ctrl.signal.aborted) {
          URL.revokeObjectURL(blobUrl);
          return null;
        }
        audioBlobCacheRef.current.set(cacheKey, blobUrl);
        audioEl.src = blobUrl;
        audioEl.load();
        applyVolumeAndMute(volumeRef.current, mutedRef.current);
        setAudioReadyForVoice(voiceId);
        return audioEl;
      } catch (err) {
        if (ctrl.signal.aborted) return null;
        const msg = err instanceof Error ? err.message : 'Gagal memuat suara narasi.';
        setAudioError(msg);
        return null;
      } finally {
        if (!ctrl.signal.aborted) setAudioLoading(false);
      }
    },
    [story.id, applyVolumeAndMute],
  );

  // Play / Pause handler — strictly stops ALL audio, video, and animation on pause!
  async function handleTogglePlay() {
    // Stop any running voice preview first
    if (previewAudioRef.current && !previewAudioRef.current.paused) {
      previewAudioRef.current.pause();
    }

    if (isPlayingRef.current) {
      stopAllPlayback();
      return;
    }

    if (hasMp4 && videoRef.current) {
      applyVolumeAndMute(volumeRef.current, mutedRef.current);
      if (videoRef.current.ended) videoRef.current.currentTime = 0;
      try {
        await videoRef.current.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
      return;
    }

    // Storyboard with 1 unified natural human-like narration
    if (narrationEnabled) {
      const audioEl = await ensureUnifiedAudioLoaded(selectedVoiceId);
      if (audioEl) {
        applyVolumeAndMute(volumeRef.current, mutedRef.current);
        if (currentTime >= duration - 0.5 || audioEl.ended) {
          audioEl.currentTime = 0;
          setCurrentTime(0);
        }
        try {
          await audioEl.play();
          setIsPlaying(true);
          return;
        } catch {
          setAudioError('Browser menahan pemutaran otomatis. Silakan klik tombol Putar sekali lagi.');
          setIsPlaying(false);
          return;
        }
      }
      // If TTS unavailable, run visual storyboard with honest error banner instead of silent fake voice
      setIsPlaying(true);
      return;
    }

    if (currentTime >= duration - 0.5) setCurrentTime(0);
    setIsPlaying(true);
  }

  // Changing narrator voice: stop previous playback cleanly, switch voice, and reload if needed
  async function handleSelectVoice(voiceId: string) {
    if (voiceId === selectedVoiceId) return;
    const wasPlaying = isPlayingRef.current;
    stopAllPlayback();
    setSelectedVoiceId(voiceId);
    setCurrentTime(0);
    setAudioReadyForVoice(null);
    setAudioError('');
    if (narrationAudioRef.current) {
      narrationAudioRef.current.currentTime = 0;
    }
    if (wasPlaying && !hasMp4 && narrationEnabled) {
      const audioEl = await ensureUnifiedAudioLoaded(voiceId);
      if (audioEl) {
        applyVolumeAndMute(volumeRef.current, mutedRef.current);
        try {
          await audioEl.play();
          setIsPlaying(true);
        } catch {
          setIsPlaying(false);
        }
      }
    }
  }

  // Voice preview sample button
  async function handlePreviewVoice(voice: NarratorVoice) {
    previewFetchAbortRef.current?.abort();
    // Pause main story playback so voices don't overlap
    if (isPlayingRef.current) stopAllPlayback();

    const previewEl = previewAudioRef.current;
    if (!previewEl) return;

    const cached = previewBlobCacheRef.current.get(voice.id);
    if (cached) {
      previewEl.src = cached;
      applyVolumeAndMute(volumeRef.current, mutedRef.current);
      previewEl.currentTime = 0;
      previewEl.play().catch(() => {});
      return;
    }

    const ctrl = new AbortController();
    previewFetchAbortRef.current = ctrl;
    setPreviewLoadingId(voice.id);
    setAudioError('');
    try {
      const blobUrl = await fetchAuthAudioBlobUrl(
        `/api/tts/preview?voice=${encodeURIComponent(voice.id)}`,
        ctrl.signal,
      );
      if (ctrl.signal.aborted) {
        URL.revokeObjectURL(blobUrl);
        return;
      }
      previewBlobCacheRef.current.set(voice.id, blobUrl);
      previewEl.src = blobUrl;
      applyVolumeAndMute(volumeRef.current, mutedRef.current);
      previewEl.currentTime = 0;
      await previewEl.play();
    } catch (err) {
      if (!ctrl.signal.aborted) {
        setAudioError(err instanceof Error ? err.message : 'Gagal memutar contoh suara.');
      }
    } finally {
      if (!ctrl.signal.aborted) setPreviewLoadingId(null);
    }
  }

  function handleVolumeChange(val: number) {
    const clamped = Math.max(0, Math.min(1, val));
    setVolume(clamped);
    if (clamped > 0) {
      setLastVolume(clamped);
      setMuted(false);
      applyVolumeAndMute(clamped, false);
    } else {
      setMuted(true);
      applyVolumeAndMute(0, true);
    }
  }

  function handleToggleMute() {
    if (muted || volume === 0) {
      const restore = lastVolume > 0 ? lastVolume : 0.75;
      setVolume(restore);
      setMuted(false);
      applyVolumeAndMute(restore, false);
    } else {
      setLastVolume(volume);
      setMuted(true);
      applyVolumeAndMute(volume, true);
    }
  }

  function handleSeek(nextSec: number) {
    const clamped = Math.max(0, Math.min(duration || 1, nextSec));
    setCurrentTime(clamped);
    if (hasMp4 && videoRef.current) {
      videoRef.current.currentTime = clamped;
    } else if (narrationAudioRef.current && narrationAudioRef.current.src) {
      narrationAudioRef.current.currentTime = clamped;
    }
  }

  function jumpToScene(idx: number) {
    const targetSec = (idx / sceneCount) * (duration || 1);
    handleSeek(targetSec);
  }

  function formatSec(sec: number) {
    const safe = Number.isFinite(sec) && sec >= 0 ? sec : 0;
    const m = Math.floor(safe / 60);
    const s = Math.floor(safe % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  async function handleSubmitQuiz() {
    if (quizAnswers.some((a) => a === -1)) return;
    setQuizBusy(true);
    try {
      const res = await apiRequest<{
        score: number;
        passed: boolean;
        details: { questionId: string; correct: boolean; correctIndex: number; explanation: string }[];
        progress: StoryProgress;
      }>(`/api/edustories/${story.id}/quiz`, {
        method: 'POST',
        body: JSON.stringify({ answers: quizAnswers }),
      });
      setQuizResult({ score: res.score, passed: res.passed, details: res.details });
      onProgressUpdate(story.id, res.progress);
    } finally {
      setQuizBusy(false);
    }
  }

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Hidden audio elements for 1 unified narration & voice preview */}
      <audio
        ref={narrationAudioRef}
        preload="auto"
        onLoadedMetadata={(e) => {
          const el = e.currentTarget;
          if (el.duration && Number.isFinite(el.duration)) setDuration(el.duration);
        }}
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          setCurrentTime(el.currentTime);
          if (el.duration && Number.isFinite(el.duration)) setDuration(el.duration);
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => {
          if (!hasMp4) setIsPlaying(false);
        }}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(duration);
          markStoryComplete(duration);
        }}
      />
      <audio ref={previewAudioRef} preload="none" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            stopAllPlayback();
            onBack();
          }}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#526174] hover:text-[#0369A1]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar EduStory</span>
        </button>

        <div className="text-xs text-[#526174] tabular-nums">
          Cerita {story.order} · {story.category} · {formatSec(duration)} · {story.views} tayangan
        </div>
      </div>

      {/* Main Theater Card */}
      <section className="bg-white rounded-3xl border border-[#E4EAF2] overflow-hidden shadow-sm">
        <div className="relative aspect-[16/9] bg-[#182230] overflow-hidden">
          {hasMp4 ? (
            <>
              <video
                ref={videoRef}
                src={safeMediaUrl(story.videoUrl)}
                poster={safeMediaUrl(story.thumbnailUrl)}
                onLoadedMetadata={(e) => {
                  const v = e.currentTarget;
                  if (v.duration && Number.isFinite(v.duration)) setDuration(v.duration);
                  applyVolumeAndMute(volumeRef.current, mutedRef.current);
                }}
                onTimeUpdate={(e) => {
                  const v = e.currentTarget;
                  setCurrentTime(v.currentTime);
                  if (v.duration && Number.isFinite(v.duration)) setDuration(v.duration);
                }}
                onEnded={() => {
                  setIsPlaying(false);
                  markStoryComplete(duration);
                }}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                className="w-full h-full object-contain bg-black"
                playsInline
              >
                {story.subtitleUrl && showSubtitle && (
                  <track kind="subtitles" src={safeMediaUrl(story.subtitleUrl)} srcLang="id" label="Bahasa Indonesia" default />
                )}
              </video>

              {/* Cute subtle animated corner mascot companion reacting while MP4 plays */}
              <div className="pointer-events-none absolute top-3 right-3 flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-white/90 backdrop-blur-sm shadow-lg border border-white">
                <div className="flex items-center">
                  <img
                    src={femaleUrl}
                    alt={femaleName}
                    referrerPolicy="no-referrer"
                    className={`w-7 h-7 rounded-full object-cover object-top border-2 border-white ${
                      isPlaying ? 'animate-char-film-talk' : 'anim-paused'
                    }`}
                  />
                  <img
                    src={maleUrl}
                    alt={maleName}
                    referrerPolicy="no-referrer"
                    className={`w-7 h-7 -ml-2 rounded-full object-cover object-top border-2 border-white ${
                      isPlaying ? 'animate-char-float' : 'anim-paused'
                    }`}
                    style={{ animationDelay: '0.4s' }}
                  />
                </div>
                <div className="flex items-end gap-0.5 h-3.5" aria-hidden="true">
                  <span className={`w-1 h-full rounded-full bg-[#E11D48] animate-eq-bar ${isPlaying ? '' : 'anim-paused'}`} />
                  <span className={`w-1 h-full rounded-full bg-[#F59E0B] animate-eq-bar ${isPlaying ? '' : 'anim-paused'}`} style={{ animationDelay: '0.18s' }} />
                  <span className={`w-1 h-full rounded-full bg-[#0284C7] animate-eq-bar ${isPlaying ? '' : 'anim-paused'}`} style={{ animationDelay: '0.35s' }} />
                </div>
              </div>
            </>
          ) : activeScene ? (
            (() => {
              const lowerText = `${activeScene.title} ${activeScene.dialogue} ${activeScene.subtitle}`.toLowerCase();
              const moodEmoji =
                lowerText.includes('bantu') || lowerText.includes('temani') || lowerText.includes('dukung') || lowerText.includes('peluk') || lowerText.includes('terima kasih')
                  ? '💖'
                  : lowerText.includes('lapor') || lowerText.includes('bk') || lowerText.includes('aman') || lowerText.includes('bukti')
                    ? '🛡️'
                    : lowerText.includes('sedih') || lowerText.includes('malu') || lowerText.includes('takut') || lowerText.includes('sendiri') || lowerText.includes('ejek')
                      ? '💧'
                      : lowerText.includes('foto') || lowerText.includes('viral') || lowerText.includes('ai') || lowerText.includes('grup')
                        ? '📱'
                        : '✨';
              const pauseCls = isPlaying ? '' : 'anim-paused';

              return (
                <>
                  {/* Cinematic Camera Pan / Drift Backdrop */}
                  <img
                    key={`bg-${activeScene.id}`}
                    src={getBackdropImage(activeScene.backdrop)}
                    alt={activeScene.title}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover animate-film-drift ${pauseCls}`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#182230]/85 via-[#182230]/25 to-[#182230]/15" />

                  {/* Ambient Cinematic Sunlit Bokeh Particles */}
                  <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                    <span className={`absolute top-12 left-[14%] w-3.5 h-3.5 rounded-full bg-[#FEF3C7]/60 blur-[1px] animate-bokeh ${pauseCls}`} />
                    <span className={`absolute top-20 right-[18%] w-5 h-5 rounded-full bg-[#FFE4E6]/50 blur-[1px] animate-bokeh ${pauseCls}`} style={{ animationDelay: '1.1s' }} />
                    <span className={`absolute bottom-36 left-[28%] w-2.5 h-2.5 rounded-full bg-[#BAE6FD]/65 blur-[1px] animate-bokeh ${pauseCls}`} style={{ animationDelay: '2.2s' }} />
                    <span className={`absolute top-1/3 right-[34%] w-4 h-4 rounded-full bg-[#DDD6FE]/50 blur-[1px] animate-bokeh ${pauseCls}`} style={{ animationDelay: '0.7s' }} />
                  </div>

                  {/* Top Stage Status */}
                  <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 z-10">
                    <div className="px-3.5 py-1.5 rounded-full bg-[#182230]/75 backdrop-blur-sm text-white text-xs font-medium inline-flex items-center gap-2">
                      <Sparkles className={`w-3.5 h-3.5 text-[#FBBF24] ${isPlaying ? 'animate-sparkle' : ''}`} />
                      <span>1 Narasi Utuh · {selectedVoice.label}</span>
                      <span className="inline-flex items-end gap-0.5 h-3 ml-1" aria-hidden="true">
                        <span className={`w-0.5 h-full rounded-full bg-[#FB7185] animate-eq-bar ${pauseCls}`} />
                        <span className={`w-0.5 h-full rounded-full bg-[#FBBF24] animate-eq-bar ${pauseCls}`} style={{ animationDelay: '0.2s' }} />
                        <span className={`w-0.5 h-full rounded-full bg-[#38BDF8] animate-eq-bar ${pauseCls}`} style={{ animationDelay: '0.4s' }} />
                      </span>
                    </div>
                    <div className="px-3 py-1 rounded-full bg-white/90 text-[#182230] text-xs font-semibold shadow-xs">
                      {activeScene.title}
                    </div>
                  </div>

                  {/* Movie-like Animated Characters Walking & Talking on Stage */}
                  <div
                    key={`stage-${activeScene.id}`}
                    className="absolute inset-x-6 bottom-28 sm:bottom-32 flex items-end justify-center gap-10 sm:gap-20 pointer-events-none z-10"
                  >
                    {/* Main Speaking Character (walks in from left, hops/talks with ripple ring & floating mood emoji) */}
                    <div className={`relative flex flex-col items-center animate-char-walk-left ${pauseCls}`}>
                      {/* Floating Mood Emoji above speaking character */}
                      <span
                        className={`absolute -top-8 right-1 text-xl sm:text-2xl drop-shadow-md animate-mood-float ${pauseCls}`}
                        aria-hidden="true"
                      >
                        {moodEmoji}
                      </span>
                      <div className="relative">
                        {isPlaying && (
                          <span
                            className={`absolute inset-0 rounded-full border-4 border-[#FDE68A]/80 animate-speech-ripple ${pauseCls}`}
                            aria-hidden="true"
                          />
                        )}
                        <div
                          className={`w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 border-white shadow-2xl bg-[#F0F5F9] animate-char-film-talk ${pauseCls}`}
                        >
                          <img
                            src={getMascot(activeScene.speakerGender)}
                            alt={activeScene.speaker}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                      </div>
                      <span className="mt-2 px-3.5 py-0.5 rounded-full bg-white/95 text-[#182230] text-xs font-bold shadow-md inline-flex items-center gap-1.5">
                        <span className="inline-flex items-end gap-0.5 h-2.5" aria-hidden="true">
                          <span className={`w-0.5 h-full rounded-full bg-[#E11D48] animate-eq-bar ${pauseCls}`} />
                          <span className={`w-0.5 h-full rounded-full bg-[#0284C7] animate-eq-bar ${pauseCls}`} style={{ animationDelay: '0.25s' }} />
                        </span>
                        <span>{activeScene.speaker}</span>
                      </span>
                    </div>

                    {/* Secondary Character (walks in from right, gently reacts & floats) */}
                    {activeScene.secondaryCharacter && (
                      <div className={`relative flex flex-col items-center opacity-95 animate-char-walk-right ${pauseCls}`}>
                        <span
                          className={`absolute -top-7 left-1 text-lg sm:text-xl drop-shadow-md animate-mood-float ${pauseCls}`}
                          style={{ animationDelay: '0.9s' }}
                          aria-hidden="true"
                        >
                          {moodEmoji === '💧' ? '💬' : '🌟'}
                        </span>
                        <div
                          className={`w-20 h-20 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 border-white/95 shadow-xl bg-[#F0F5F9] animate-char-float ${pauseCls}`}
                          style={{ animationDelay: '0.5s' }}
                        >
                          <img
                            src={getMascot(activeScene.secondaryCharacter.gender)}
                            alt={activeScene.secondaryCharacter.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                        <span className="mt-2 px-3 py-0.5 rounded-full bg-white/90 text-[#182230] text-xs font-semibold shadow-sm">
                          {activeScene.secondaryCharacter.name}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Unified Subtitle Scrim */}
                  <div className="absolute inset-x-4 sm:inset-x-8 bottom-4 space-y-2 z-10">
                    <div className="bg-white/95 backdrop-blur-sm rounded-2xl px-4 py-3 shadow-lg max-w-3xl mx-auto">
                      <p className="text-xs font-semibold text-[#0369A1] mb-0.5">
                        {activeScene.speaker}
                      </p>
                      <p className="text-sm sm:text-base font-medium text-[#182230] leading-snug">
                        “{activeScene.dialogue}”
                      </p>
                    </div>
                    {showSubtitle && (
                      <p className="text-center text-xs sm:text-[13px] text-white/95 bg-[#182230]/80 rounded-lg px-3 py-1.5 max-w-2xl mx-auto leading-relaxed">
                        {activeScene.subtitle}
                      </p>
                    )}
                  </div>

                  {/* Audio Loading Overlay */}
                  {audioLoading && (
                    <div className="absolute inset-0 bg-[#182230]/55 backdrop-blur-[2px] flex items-center justify-center z-20">
                      <div className="bg-white rounded-2xl px-5 py-4 flex items-center gap-3 shadow-xl">
                        <Loader2 className="w-5 h-5 text-[#E11D48] animate-spin" />
                        <span className="text-sm font-medium text-[#182230]">
                          Menyiapkan suara {selectedVoice.label}...
                        </span>
                      </div>
                    </div>
                  )}
                </>
              );
            })()
          ) : null}
        </div>

        {/* Unified Controls Bar */}
        <div className="px-4 sm:px-6 py-4 bg-gradient-to-r from-[#F0F9FF] via-[#FFFFFF] to-[#FFF1F2] border-t border-[#E4EAF2] space-y-4">
          {/* Continuous Timeline Scrubber */}
          <div className="space-y-1">
            <input
              type="range"
              min={0}
              max={duration || 1}
              step={0.2}
              value={Math.min(currentTime, duration || 1)}
              onChange={(e) => handleSeek(Number(e.target.value))}
              aria-label="Garis waktu cerita"
              className="w-full accent-[#E11D48] cursor-pointer"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {!hasMp4 && (
                <button
                  type="button"
                  disabled={sceneIdx === 0}
                  onClick={() => jumpToScene(Math.max(0, sceneIdx - 1))}
                  className="p-2 rounded-xl border border-[#E4EAF2] bg-white text-[#182230] hover:bg-[#F0F9FF] disabled:opacity-40"
                  aria-label="Mundur bagian"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                data-sfx="silent"
                onClick={handleTogglePlay}
                disabled={audioLoading}
                className="px-5 py-2.5 rounded-2xl btn-3d btn-3d-rainbow text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap disabled:opacity-60 cursor-pointer"
              >
                {audioLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current" />
                )}
                <span>
                  {audioLoading
                    ? 'Memuat Suara...'
                    : isPlaying
                      ? 'Jeda'
                      : hasMp4
                        ? 'Putar Video'
                        : 'Putar Cerita'}
                </span>
              </button>

              {!hasMp4 && (
                <button
                  type="button"
                  data-sfx="silent"
                  disabled={sceneIdx >= sceneCount - 1}
                  onClick={() => jumpToScene(Math.min(sceneCount - 1, sceneIdx + 1))}
                  className="p-2 rounded-xl btn-3d btn-3d-soft border border-[#E4EAF2] text-[#182230] disabled:opacity-40 cursor-pointer"
                  aria-label="Maju bagian"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              )}

              <span className="text-xs font-mono tabular-nums text-[#475569] ml-1">
                {formatSec(currentTime)} / {formatSec(duration)}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Reliable Mute & Volume Control */}
              <div className="flex items-center gap-2 bg-white px-2.5 py-1 rounded-xl border border-[#E4EAF2]">
                <button
                  type="button"
                  data-sfx="silent"
                  onClick={handleToggleMute}
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    muted || volume === 0
                      ? 'bg-[#FFE4E6] text-[#BE123C]'
                      : 'text-[#0369A1] hover:bg-[#E0F2FE]'
                  }`}
                  aria-label={muted || volume === 0 ? 'Nyalakan suara' : 'Bisukan suara'}
                  title={muted || volume === 0 ? 'Suara dibisukan — klik untuk menyalakan' : 'Klik untuk bisukan (Mute)'}
                >
                  {muted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={muted ? 0 : volume}
                  onChange={(e) => handleVolumeChange(Number(e.target.value))}
                  aria-label="Volume suara"
                  className="w-20 accent-[#0284C7] cursor-pointer"
                />
                <span className="text-[11px] font-mono tabular-nums text-[#64748B] w-8 text-right">
                  {muted || volume === 0 ? '0%' : `${Math.round(volume * 100)}%`}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setShowSubtitle((s) => !s)}
                className={`px-3 py-2 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap ${
                  showSubtitle
                    ? 'border-[#7C3AED] bg-[#EDE9FE] text-[#6D28D9]'
                    : 'border-[#E4EAF2] bg-white text-[#526174]'
                }`}
              >
                <Subtitles className="w-4 h-4" />
                <span>Subtitle</span>
              </button>

              {!hasMp4 && (
                <button
                  type="button"
                  onClick={() => {
                    const next = !narrationEnabled;
                    if (!next && narrationAudioRef.current) {
                      narrationAudioRef.current.pause();
                    }
                    setNarrationEnabled(next);
                  }}
                  className={`px-3 py-2 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap ${
                    narrationEnabled
                      ? 'border-[#0D9488] bg-[#CCFBF1] text-[#0F766E]'
                      : 'border-[#E4EAF2] bg-white text-[#526174]'
                  }`}
                >
                  <Headphones className="w-4 h-4" />
                  <span>{narrationEnabled ? 'Suara Aktif' : 'Tanpa Suara'}</span>
                </button>
              )}
            </div>
          </div>

          {audioError && (
            <div className="rounded-xl bg-[#FFF1F2] border border-[#FDA4AF] px-3.5 py-2.5 text-xs text-[#BE123C] flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{audioError}</span>
              </span>
              <button
                type="button"
                onClick={() => setAudioError('')}
                className="font-semibold hover:underline shrink-0"
              >
                Tutup
              </button>
            </div>
          )}

          {/* Fun Expressive Voice Picker (6 diverse human-like storytelling voices) */}
          {!hasMp4 && (
            <div className="pt-3 border-t border-[#E4EAF2] space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#182230] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
                  <span>Pilih Suara Pendongeng Favoritmu (1 Narasi Utuh)</span>
                </p>
                {isAdmin && onNavigateAdminVideo && (
                  <button
                    type="button"
                    onClick={onNavigateAdminVideo}
                    className="text-xs text-[#0369A1] font-medium hover:underline whitespace-nowrap"
                  >
                    Upload Video MP4 di Admin →
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {NARRATOR_VOICES.map((voice) => {
                  const active = voice.id === selectedVoiceId;
                  const loadingPreview = previewLoadingId === voice.id;
                  return (
                    <div
                      key={voice.id}
                      className={`rounded-2xl p-2.5 border transition-all flex flex-col gap-2 ${
                        active
                          ? `${voice.accentBg} ${voice.accentBorder} ring-2 ring-offset-1`
                          : 'bg-white border-[#E4EAF2] hover:border-[#CBD5E1]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectVoice(voice.id)}
                        className="flex items-center gap-2 text-left min-w-0"
                      >
                        <img
                          src={getMascot(voice.gender)}
                          alt={voice.label}
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded-full object-cover object-top border border-white shadow-xs shrink-0"
                        />
                        <div className="min-w-0">
                          <p className={`text-xs font-bold truncate ${active ? voice.accentText : 'text-[#182230]'}`}>
                            {voice.label}
                          </p>
                          <p className="text-[10px] text-[#64748B] truncate">{voice.shortRole}</p>
                        </div>
                      </button>
                      <button
                        type="button"
                        disabled={loadingPreview}
                        onClick={() => handlePreviewVoice(voice)}
                        className="w-full py-1 px-2 rounded-lg bg-white/90 border border-[#E4EAF2] hover:bg-[#F8FAFC] text-[11px] font-medium text-[#334155] inline-flex items-center justify-center gap-1 whitespace-nowrap"
                      >
                        {loadingPreview ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Volume2 className="w-3 h-3" />
                        )}
                        <span>{loadingPreview ? 'Memuat...' : 'Coba'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Unified Narration + Learning Summary + Quiz */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-white rounded-2xl border border-[#E4EAF2] p-6 space-y-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#E0F2FE] text-[#0369A1]">
                  {story.category}
                </span>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#FFE4E6] text-[#BE123C]">
                  1 Narasi Utuh
                </span>
              </div>
              <h1 className="text-2xl font-bold text-[#182230]">{story.title}</h1>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-[#F0F9FF] via-[#FFFFFF] to-[#F5F3FF] border border-[#E0E7FF] p-5">
              <h3 className="text-sm font-bold text-[#182230] mb-2">Narasi Cerita Lengkap</h3>
              <p className="text-sm text-[#334155] leading-relaxed whitespace-pre-line">
                {unifiedNarration}
              </p>
            </div>

            {/* Optional collapsible dialogue reference (not fragmented as main narration) */}
            <div className="pt-2 border-t border-[#EDF2F7]">
              <button
                type="button"
                onClick={() => setShowDialogueAccordion((v) => !v)}
                className="w-full flex items-center justify-between text-sm font-bold text-[#475569] hover:text-[#182230] py-1"
              >
                <span>Lihat Teks Dialog Tokoh ({story.scenes.length} bagian)</span>
                {showDialogueAccordion ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {showDialogueAccordion && (
                <div className="mt-3 space-y-2">
                  {story.scenes.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => jumpToScene(sc.sceneNumber - 1)}
                      className={`w-full text-left p-3 rounded-xl border transition-colors ${
                        sceneIdx === sc.sceneNumber - 1 && !hasMp4
                          ? 'border-[#38BDF8] bg-[#F0F9FF]'
                          : 'border-[#EDF2F7] hover:bg-[#FAFBFD]'
                      }`}
                    >
                      <span className="text-xs font-semibold text-[#0369A1]">{sc.speaker}</span>
                      <p className="text-sm text-[#182230] mt-0.5">“{sc.dialogue}”</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white rounded-2xl border border-[#E4EAF2] p-6 space-y-4">
            <h3 className="text-base font-bold text-[#182230] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#D97706]" />
              <span>Pesan Moral & Rangkuman</span>
            </h3>
            <p className="text-sm text-[#182230] leading-relaxed bg-[#FFFBEB] p-4 rounded-xl border border-[#FDE68A]">
              {story.moralMessage}
            </p>
            <ul className="space-y-2 text-sm text-[#526174]">
              {story.learningPoints.map((pt, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="text-[#7C3AED] font-bold tabular-nums">{i + 1}.</span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Post-Watch Quiz */}
          <section className="bg-white rounded-2xl border border-[#E4EAF2] p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#182230]">Kuis Setelah Menonton</h3>
              {progress?.quizScore !== undefined && (
                <span className="text-xs font-mono font-medium text-[#6D28D9] tabular-nums">
                  Terakhir: {progress.quizScore}/100
                </span>
              )}
            </div>

            <div className="space-y-5">
              {story.quizQuestions.map((q, qIdx) => {
                const detail = quizResult?.details.find((d) => d.questionId === q.id);
                return (
                  <div key={q.id} className="space-y-2">
                    <p className="text-sm font-medium text-[#182230]">
                      {qIdx + 1}. {q.question}
                    </p>
                    <div className="space-y-1.5">
                      {q.options.map((opt, oIdx) => {
                        const selected = quizAnswers[qIdx] === oIdx;
                        const isCorrectOpt = detail && detail.correctIndex === oIdx;
                        const isWrongPick = detail && selected && !detail.correct;
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={Boolean(quizResult)}
                            onClick={() => {
                              const next = [...quizAnswers];
                              next[qIdx] = oIdx;
                              setQuizAnswers(next);
                            }}
                            className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors ${
                              isCorrectOpt
                                ? 'border-[#0D9488] bg-[#F0FDFA] text-[#0F766E]'
                                : isWrongPick
                                  ? 'border-[#F43F5E] bg-[#FFF1F2] text-[#BE123C]'
                                  : selected
                                    ? 'border-[#7C3AED] bg-[#F5F3FF] text-[#182230]'
                                    : 'border-[#E4EAF2] hover:bg-[#F8FAFF] text-[#182230]'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {detail && (
                      <p className="text-xs text-[#526174] bg-[#F6F8FB] p-2.5 rounded-lg">
                        {detail.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {quizResult ? (
              <div className="rounded-xl bg-[#F5F3FF] border border-[#DDD6FE] p-4 space-y-2">
                <p className="text-sm font-bold text-[#6D28D9] tabular-nums">
                  Skor Kuis: {quizResult.score}/100 · {quizResult.passed ? 'Lulus' : 'Perlu Ulang'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuizResult(null);
                    setQuizAnswers(Array(story.quizQuestions.length).fill(-1));
                  }}
                  className="text-xs font-medium text-[#6D28D9] hover:underline"
                >
                  Ulangi kuis
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={quizBusy || quizAnswers.some((a) => a === -1)}
                onClick={handleSubmitQuiz}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#0284C7] hover:opacity-95 text-white text-sm font-semibold disabled:opacity-50"
              >
                {quizBusy ? 'Menilai...' : 'Kirim Jawaban Kuis'}
              </button>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
