import { useMemo, useState } from 'react';
import { Award, ArrowLeft, CheckCircle2, RotateCcw, ShieldAlert } from 'lucide-react';
import { getBackdropImage } from '../constants/assets';
import { useMascots } from '../context/MascotContext';
import { apiRequest } from '../lib/api';
import type { SimulatorAttempt, SimulatorOption, SimulatorScenario } from '../types/pesuling';

interface SimulatorViewProps {
  scenarios: SimulatorScenario[];
  attempts: SimulatorAttempt[];
  badges: { id: string; title: string; description: string; earnedAt: string }[];
  onAttemptSaved: (
    attempt: SimulatorAttempt,
    badges: { id: string; title: string; description: string; earnedAt: string }[],
  ) => void;
}

export function SimulatorView({ scenarios, attempts, badges, onAttemptSaved }: SimulatorViewProps) {
  const { getMascot } = useMascots();
  const [levelFilter, setLevelFilter] = useState<'all' | 1 | 2 | 3>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Branching stage state
  const [firstChoice, setFirstChoice] = useState<SimulatorOption | null>(null);
  const [followUpChoiceId, setFollowUpChoiceId] = useState<string | null>(null);
  const [followUpReaction, setFollowUpReaction] = useState<string>('');
  const [savedAttempt, setSavedAttempt] = useState<SimulatorAttempt | null>(null);
  const [saving, setSaving] = useState(false);

  const activeScenario = useMemo(
    () => scenarios.find((s) => s.id === selectedId) || null,
    [scenarios, selectedId],
  );

  const filtered = useMemo(
    () => scenarios.filter((s) => levelFilter === 'all' || s.level === levelFilter),
    [scenarios, levelFilter],
  );

  const bestScoreByScenario = useMemo(() => {
    const map: Record<string, number> = {};
    for (const a of attempts) {
      map[a.scenarioId] = Math.max(map[a.scenarioId] || 0, a.score);
    }
    return map;
  }, [attempts]);

  const completedUnique = Object.keys(bestScoreByScenario).length;
  const avgScore = attempts.length
    ? Math.round(attempts.reduce((sum, a) => sum + a.score, 0) / attempts.length)
    : 0;

  function openScenario(id: string) {
    setSelectedId(id);
    setFirstChoice(null);
    setFollowUpChoiceId(null);
    setFollowUpReaction('');
    setSavedAttempt(null);
  }

  async function handleFollowUp(followId: string, reaction: string) {
    if (!activeScenario || !firstChoice || saving) return;
    setFollowUpChoiceId(followId);
    setFollowUpReaction(reaction);
    setSaving(true);
    try {
      const res = await apiRequest<{
        attempt: SimulatorAttempt;
        badges: { id: string; title: string; description: string; earnedAt: string }[];
      }>('/api/simulator/attempts', {
        method: 'POST',
        body: JSON.stringify({
          scenarioId: activeScenario.id,
          firstChoiceId: firstChoice.id,
          followUpChoiceId: followId,
        }),
      });
      setSavedAttempt(res.attempt);
      onAttemptSaved(res.attempt, res.badges);
    } finally {
      setSaving(false);
    }
  }

  if (activeScenario) {
    const victim = activeScenario.characters[0];
    return (
      <div className="space-y-6 animate-slide-up">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#526174] hover:text-[#0F766E]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Skenario</span>
          </button>
          <span className="text-xs text-[#526174]">
            Level {activeScenario.level}: {activeScenario.levelLabel} · {activeScenario.category}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Visual Stage */}
          <section className="lg:col-span-6 bg-white rounded-3xl border border-[#E4EAF2] overflow-hidden">
            <div className="relative aspect-[4/3] bg-[#EAF1F6]">
              <img
                src={getBackdropImage(activeScenario.backdrop)}
                alt={activeScenario.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#182230]/85 via-[#182230]/30 to-transparent" />
              <div className="absolute inset-x-5 bottom-5 flex items-end gap-4">
                <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-white shadow-lg shrink-0 bg-[#F0F5F9]">
                  <img
                    src={getMascot(firstChoice ? firstChoice.branchGender : victim.gender)}
                    alt={victim.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-3.5 shadow-md flex-1">
                  <p className="text-xs font-semibold text-[#0F766E] mb-0.5">
                    {firstChoice ? firstChoice.branchCharacter : victim.name}
                  </p>
                  <p className="text-sm text-[#182230] leading-snug">
                    {firstChoice
                      ? `“${firstChoice.branchDialogue}”`
                      : activeScenario.situation}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-3">
              <h1 className="text-xl font-bold text-[#182230]">{activeScenario.title}</h1>
              <p className="text-sm text-[#526174] leading-relaxed">{activeScenario.situation}</p>
              {firstChoice && (
                <div className="pt-3 border-t border-[#EDF2F7] text-sm text-[#182230]">
                  <span className="font-semibold text-[#0F766E]">Dampak pilihanmu: </span>
                  {firstChoice.branchOutcome}
                </div>
              )}
            </div>
          </section>

          {/* Decision Deck */}
          <section className="lg:col-span-6 bg-white rounded-3xl border border-[#E4EAF2] p-6 space-y-5">
            {!firstChoice ? (
              <>
                <div>
                  <p className="text-xs font-medium text-[#0D9488] mb-1">Tahap 1 dari 2 · Keputusan Awal</p>
                  <h2 className="text-lg font-bold text-[#182230]">{activeScenario.question}</h2>
                </div>
                <div className="space-y-3">
                  {activeScenario.options.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFirstChoice(opt)}
                      className="w-full text-left p-4 rounded-2xl border border-[#E4EAF2] hover:border-[#0D9488] hover:bg-[#F0FDFA]/70 transition-colors flex items-start gap-3"
                    >
                      <span className="w-7 h-7 rounded-lg bg-[#F1F5F9] text-[#182230] font-mono text-xs font-semibold flex items-center justify-center shrink-0">
                        {opt.id}
                      </span>
                      <span className="text-sm text-[#182230] leading-snug">{opt.label}</span>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="space-y-5">
                <div
                  className={`rounded-2xl p-4 border ${
                    firstChoice.quality === 'best' || firstChoice.quality === 'good'
                      ? 'bg-[#F0FDFA] border-[#99F6E4]'
                      : 'bg-[#FFF7ED] border-[#FED7AA]'
                  }`}
                >
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#0F766E] mb-1">
                    Pilihan {firstChoice.id} · {firstChoice.feedbackTitle}
                  </p>
                  <p className="text-sm text-[#182230] leading-relaxed">{firstChoice.feedback}</p>
                  <p className="text-xs text-[#526174] mt-2.5 flex items-start gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-[#182230]">Rekomendasi aman:</strong>{' '}
                      {firstChoice.safeRecommendation}
                    </span>
                  </p>
                </div>

                {/* Stage 2 Follow-up Branching Question */}
                {!followUpChoiceId ? (
                  <div className="space-y-3 pt-2 border-t border-[#EDF2F7]">
                    <p className="text-xs font-medium text-[#0D9488]">
                      Tahap 2 dari 2 · Lanjutan Cerita
                    </p>
                    <h3 className="text-base font-bold text-[#182230]">
                      {firstChoice.followUpQuestion}
                    </h3>
                    {firstChoice.followUpOptions.map((fOpt) => (
                      <button
                        key={fOpt.id}
                        type="button"
                        disabled={saving}
                        onClick={() => handleFollowUp(fOpt.id, fOpt.reaction)}
                        className="w-full text-left p-3.5 rounded-xl border border-[#E4EAF2] hover:border-[#0D9488] hover:bg-[#F0FDFA]/60 text-sm text-[#182230] transition-colors"
                      >
                        {fOpt.label}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4 pt-2 border-t border-[#EDF2F7]">
                    <div className="rounded-2xl bg-[#F6F8FB] border border-[#E4EAF2] p-4 space-y-2">
                      <p className="text-sm text-[#182230] leading-relaxed">{followUpReaction}</p>
                      {savedAttempt && (
                        <div className="pt-2 border-t border-[#E4EAF2] flex items-center justify-between text-sm">
                          <span className="font-semibold text-[#0F766E] tabular-nums">
                            Skor Simulasi: {savedAttempt.score}/100
                          </span>
                          {savedAttempt.badgeEarned && (
                            <span className="text-xs text-[#182230] font-medium inline-flex items-center gap-1">
                              <Award className="w-4 h-4 text-[#D97706]" />
                              {savedAttempt.badgeEarned}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => openScenario(activeScenario.id)}
                        className="px-4 py-2 rounded-xl border border-[#D4DEE9] text-sm font-medium text-[#182230] inline-flex items-center gap-1.5 hover:bg-[#F6F8FB]"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Coba Pilihan Lain</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedId(null)}
                        className="px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-medium"
                      >
                        Lanjut Skenario Berikutnya
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="bg-gradient-to-r from-[#C4B5FD]/70 via-[#7DD3FC]/65 to-[#5EEAD4]/70 rounded-3xl border-2 border-white card-3d-violet p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#182230]">
            Bystander Simulator
          </h1>
          <p className="text-sm text-[#334155] mt-1 max-w-2xl">
            Latih keputusan aman dan empatik melalui 15 skenario bercabang. Setiap pilihanmu mengubah dialog karakter dan memberikan umpan balik reflektif.
          </p>
        </div>
        <div className="flex items-center gap-4 text-sm tabular-nums whitespace-nowrap shrink-0 bg-white/95 px-4 py-2.5 rounded-2xl border-2 border-white shadow-md">
          <div>
            <span className="text-[#526174]">Selesai </span>
            <strong className="text-[#182230]">{completedUnique}/{scenarios.length}</strong>
          </div>
          <div>
            <span className="text-[#526174]">Rata-rata </span>
            <strong className="text-[#0D9488]">{avgScore}</strong>
          </div>
        </div>
      </div>

      {/* Level Progress Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {([1, 2, 3] as const).map((lvl) => {
          const totalInLvl = scenarios.filter((s) => s.level === lvl).length;
          const doneInLvl = scenarios.filter((s) => s.level === lvl && bestScoreByScenario[s.id] !== undefined).length;
          const pct = totalInLvl ? Math.round((doneInLvl / totalInLvl) * 100) : 0;
          const label = lvl === 1 ? 'Level 1 · Pemula' : lvl === 2 ? 'Level 2 · Menengah' : 'Level 3 · Lanjutan';
          return (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(levelFilter === lvl ? 'all' : lvl)}
              className={`text-left p-5 rounded-3xl border-2 cursor-pointer ${
                lvl === 1
                  ? levelFilter === lvl
                    ? 'bg-[#CCFBF1] border-[#14B8A6] card-3d-mint'
                    : 'bg-white border-[#99F6E4] card-3d-mint'
                  : lvl === 2
                    ? levelFilter === lvl
                      ? 'bg-[#E0F2FE] border-[#0EA5E9] card-3d-sky'
                      : 'bg-white border-[#BAE6FD] card-3d-sky'
                    : levelFilter === lvl
                      ? 'bg-[#EDE9FE] border-[#8B5CF6] card-3d-violet'
                      : 'bg-white border-[#DDD6FE] card-3d-violet'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-[#526174] mb-1 tabular-nums">
                <span className="font-bold text-[#182230]">{label}</span>
                <span>{doneInLvl}/{totalInLvl}</span>
              </div>
              <div className="w-full h-2.5 bg-[#EDF2F7] rounded-full overflow-hidden mt-2">
                <div
                  className={`h-full transition-all ${
                    lvl === 1 ? 'bg-[#0D9488]' : lvl === 2 ? 'bg-[#0284C7]' : 'bg-[#7C3AED]'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="text-xs text-[#526174] mt-2">
                {lvl === 1
                  ? 'Ejekan verbal, pengucilan & komentar medsos.'
                  : lvl === 2
                    ? 'Penyebaran foto, grup chat & intimidasi.'
                    : 'Deepfake AI, akun palsu, ancaman & krisis.'}
              </p>
            </button>
          );
        })}
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1">
        {[
          { key: 'all' as const, label: 'Semua Level', activeCls: 'btn-3d btn-3d-rainbow' },
          { key: 1 as const, label: 'Level 1: Pemula', activeCls: 'btn-3d btn-3d-teal' },
          { key: 2 as const, label: 'Level 2: Menengah', activeCls: 'btn-3d btn-3d-blue' },
          { key: 3 as const, label: 'Level 3: Lanjutan', activeCls: 'btn-3d btn-3d-violet' },
        ].map((tab) => (
          <button
            key={String(tab.key)}
            type="button"
            onClick={() => setLevelFilter(tab.key)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
              levelFilter === tab.key
                ? tab.activeCls
                : 'btn-3d btn-3d-soft border border-[#E2E8F0] text-[#475569] hover:text-[#182230]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Scenarios Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((sc) => {
          const best = bestScoreByScenario[sc.id];
          const lvlBadge =
            sc.level === 1
              ? 'bg-[#CCFBF1] text-[#0F766E]'
              : sc.level === 2
                ? 'bg-[#E0F2FE] text-[#0369A1]'
                : 'bg-[#EDE9FE] text-[#6D28D9]';
          const lvlHover =
            sc.level === 1
              ? 'hover:border-[#2DD4BF]'
              : sc.level === 2
                ? 'hover:border-[#38BDF8]'
                : 'hover:border-[#A78BFA]';
          const lvlAction =
            sc.level === 1
              ? 'text-[#0F766E]'
              : sc.level === 2
                ? 'text-[#0369A1]'
                : 'text-[#6D28D9]';
          return (
            <article
              key={sc.id}
              onClick={() => openScenario(sc.id)}
              className={`bg-white rounded-3xl border-2 p-5 flex flex-col cursor-pointer ${
                sc.level === 1
                  ? 'card-3d-mint border-[#5EEAD4]'
                  : sc.level === 2
                    ? 'card-3d-sky border-[#7DD3FC]'
                    : 'card-3d-violet border-[#C4B5FD]'
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-2">
                <span className={`px-2 py-0.5 rounded-md font-semibold ${lvlBadge}`}>
                  Level {sc.level} · {sc.levelLabel}
                </span>
                {best !== undefined && (
                  <span className="font-mono font-medium text-[#0F766E] tabular-nums inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {best}
                  </span>
                )}
              </div>
              <h3 className="text-base font-bold text-[#182230] leading-snug">{sc.title}</h3>
              <p className="text-xs text-[#526174] mt-1">{sc.category}</p>
              <p className="text-sm text-[#526174] mt-2.5 line-clamp-2 leading-relaxed">
                {sc.situation}
              </p>
              <div className={`mt-auto pt-4 text-xs font-semibold ${lvlAction}`}>
                Mulai Simulasi →
              </div>
            </article>
          );
        })}
      </div>

      {/* Badges & Evaluation Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 bg-white rounded-2xl border border-[#E4EAF2] p-6 space-y-4">
          <h3 className="text-base font-bold text-[#182230]">Badge Pencapaian</h3>
          {badges.length === 0 ? (
            <p className="text-sm text-[#526174]">Selesaikan simulasi pertama untuk membuka badge pertamamu.</p>
          ) : (
            <ul className="space-y-3">
              {badges.map((b) => (
                <li key={b.id} className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#182230]">{b.title}</p>
                    <p className="text-xs text-[#526174]">{b.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="lg:col-span-7 bg-white rounded-2xl border border-[#E4EAF2] p-6 space-y-4">
          <h3 className="text-base font-bold text-[#182230]">Riwayat & Evaluasi Keputusan</h3>
          {attempts.length === 0 ? (
            <p className="text-sm text-[#526174]">Belum ada riwayat simulasi.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#EDF2F7] text-left text-xs text-[#526174]">
                    <th className="py-2 pr-3 font-medium">Skenario</th>
                    <th className="py-2 px-3 font-medium">Level</th>
                    <th className="py-2 px-3 font-medium">Pilihan</th>
                    <th className="py-2 pl-3 font-medium text-right">Skor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF2F7]">
                  {attempts.slice(0, 8).map((att) => (
                    <tr key={att.id}>
                      <td className="py-2.5 pr-3 text-[#182230]">{att.scenarioTitle}</td>
                      <td className="py-2.5 px-3 text-[#526174] tabular-nums whitespace-nowrap">L{att.level}</td>
                      <td className="py-2.5 px-3 text-[#526174] whitespace-nowrap">{att.firstChoiceId} · {att.firstChoiceQuality}</td>
                      <td className="py-2.5 pl-3 text-right font-mono font-medium text-[#0F766E] tabular-nums">{att.score}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
