import { useState } from 'react';
import { BookOpen, CheckCircle2, FileText, Download, Clock } from 'lucide-react';
import { safeMediaUrl } from '../constants/assets';
import { apiRequest } from '../lib/api';
import type { LearningMaterial, QuizItem } from '../types/pesuling';

interface LearningAndQuizzesViewProps {
  mode: 'materials' | 'quizzes';
  materials: LearningMaterial[];
  completedMaterials: string[];
  quizzes: QuizItem[];
  quizScores: Record<string, { score: number; maxScore: number; passed: boolean; completedAt: string }>;
  onMaterialsToggled: (completed: string[]) => void;
  onQuizCompleted: (quizId: string, result: { score: number; maxScore: number; passed: boolean; completedAt: string }) => void;
}

export function LearningAndQuizzesView({
  mode,
  materials,
  completedMaterials,
  quizzes,
  quizScores,
  onMaterialsToggled,
  onQuizCompleted,
}: LearningAndQuizzesViewProps) {
  const [openMatId, setOpenMatId] = useState<string | null>(materials[0]?.id || null);
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [quizResult, setQuizResult] = useState<{
    score: number;
    passed: boolean;
    feedback: { questionId: string; correct: boolean; correctIndex: number; explanation: string }[];
  } | null>(null);
  const [busy, setBusy] = useState(false);

  async function toggleMaterial(id: string) {
    const res = await apiRequest<{ completedMaterials: string[] }>(
      `/api/materials/${id}/toggle-complete`,
      { method: 'POST' },
    );
    onMaterialsToggled(res.completedMaterials);
  }

  function startQuiz(q: QuizItem) {
    setActiveQuizId(q.id);
    setAnswers(Array(q.questions.length).fill(-1));
    setQuizResult(null);
  }

  async function submitQuiz(q: QuizItem) {
    if (answers.some((a) => a === -1)) return;
    setBusy(true);
    try {
      const res = await apiRequest<{
        score: number;
        passed: boolean;
        feedback: { questionId: string; correct: boolean; correctIndex: number; explanation: string }[];
      }>(`/api/quizzes/${q.id}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers }),
      });
      setQuizResult(res);
      onQuizCompleted(q.id, {
        score: res.score,
        maxScore: 100,
        passed: res.passed,
        completedAt: new Date().toISOString(),
      });
    } finally {
      setBusy(false);
    }
  }

  if (mode === 'materials') {
    const openMat = materials.find((m) => m.id === openMatId) || materials[0];
    return (
      <div className="space-y-6 animate-slide-up">
        <div className="bg-gradient-to-r from-[#FDE68A]/75 via-[#FFEDD5]/85 to-[#FFE4E6]/75 rounded-3xl border-2 border-white card-3d-amber p-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#182230]">
            Materi Pembelajaran & Peer Support Academy
          </h1>
          <p className="text-sm text-[#334155] mt-1">
            Pelajari modul empati, etika digital, dan panduan menjadi pendengar yang aman bagi teman sebaya.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-3">
            {materials.map((mat, idx) => {
              const done = completedMaterials.includes(mat.id);
              const isSelected = openMat?.id === mat.id;
              const activeStyles = [
                'bg-[#FEF3C7] border-[#FBBF24]',
                'bg-[#E0F2FE] border-[#38BDF8]',
                'bg-[#EDE9FE] border-[#A78BFA]',
                'bg-[#FFE4E6] border-[#FB7185]',
              ];
              return (
                <button
                  key={mat.id}
                  type="button"
                  onClick={() => setOpenMatId(mat.id)}
                  className={`w-full text-left p-4 rounded-2xl border-2 cursor-pointer transition-all btn-3d ${
                    isSelected
                      ? activeStyles[idx % activeStyles.length]
                      : 'bg-white border-[#E2E8F0] hover:border-[#38BDF8]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-[#526174] mb-1">
                    <span className="font-medium">{mat.category}{mat.mandatory ? ' · Wajib' : ''}</span>
                    {done && (
                      <span className="text-[#0F766E] font-semibold inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Dibaca
                      </span>
                    )}
                  </div>
                  <h2 className="text-sm font-bold text-[#182230]">{mat.title}</h2>
                  <p className="text-xs text-[#526174] mt-1 line-clamp-2">{mat.description}</p>
                </button>
              );
            })}
          </div>

          <section className="lg:col-span-7 bg-white rounded-3xl border border-[#E4EAF2] overflow-hidden">
            {openMat ? (
              <>
                {safeMediaUrl(openMat.imageUrl) && (
                  <img
                    src={safeMediaUrl(openMat.imageUrl)}
                    alt={openMat.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-52 object-cover"
                  />
                )}
                <div className="p-6 space-y-4">
                  <div className="text-xs text-[#526174]">
                    {openMat.category}{openMat.mandatory ? ' · Materi Wajib' : ' · Opsional'}
                  </div>
                  <h2 className="text-2xl font-bold text-[#182230]">{openMat.title}</h2>
                  <p className="text-sm text-[#526174] leading-relaxed">{openMat.description}</p>
                  <div className="pt-4 border-t border-[#EDF2F7] text-sm text-[#182230] whitespace-pre-line leading-relaxed">
                    {openMat.content}
                  </div>

                  {safeMediaUrl(openMat.fileUrl) && (
                    <a
                      href={safeMediaUrl(openMat.fileUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F6F8FB] border border-[#E4EAF2] text-sm font-medium text-[#0F766E] hover:bg-[#F0FDFA]"
                    >
                      <FileText className="w-4 h-4" />
                      <span>{openMat.fileName || 'Unduh Modul PDF'}</span>
                      <Download className="w-4 h-4" />
                    </a>
                  )}

                  <div className="pt-4 border-t border-[#EDF2F7] flex justify-end">
                    <button
                      type="button"
                      onClick={() => toggleMaterial(openMat.id)}
                      className={`px-5 py-2.5 rounded-xl text-sm font-medium inline-flex items-center gap-2 ${
                        completedMaterials.includes(openMat.id)
                          ? 'bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4]'
                          : 'bg-[#0D9488] hover:bg-[#0F766E] text-white'
                      }`}
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>
                        {completedMaterials.includes(openMat.id)
                          ? 'Sudah Selesai Dibaca'
                          : 'Tandai Selesai'}
                      </span>
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="p-8 text-sm text-[#526174]">Belum ada materi tersedia.</div>
            )}
          </section>
        </div>
      </div>
    );
  }

  // Quizzes Mode
  const activeQuiz = quizzes.find((q) => q.id === activeQuizId);

  if (activeQuiz) {
    return (
      <div className="space-y-6 animate-slide-up max-w-3xl">
        <button
          type="button"
          onClick={() => setActiveQuizId(null)}
          className="text-sm font-medium text-[#526174] hover:text-[#0F766E]"
        >
          ← Kembali ke Daftar Kuis
        </button>

        <section className="bg-white rounded-3xl border border-[#E4EAF2] p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs text-[#0F766E] font-medium mb-1">
              {activeQuiz.category} · Nilai Lulus {activeQuiz.passingScore}
            </p>
            <h1 className="text-2xl font-bold text-[#182230]">{activeQuiz.title}</h1>
            <p className="text-sm text-[#526174] mt-1">{activeQuiz.description}</p>
          </div>

          <div className="space-y-6">
            {activeQuiz.questions.map((q, idx) => {
              const fb = quizResult?.feedback.find((f) => f.questionId === q.id);
              return (
                <div key={q.id} className="space-y-2.5 pt-4 first:pt-0 border-t first:border-t-0 border-[#EDF2F7]">
                  <p className="text-sm font-semibold text-[#182230]">
                    {idx + 1}. {q.question}
                  </p>
                  <div className="space-y-2">
                    {q.options.map((opt, oIdx) => {
                      const picked = answers[idx] === oIdx;
                      const isCorrect = fb && fb.correctIndex === oIdx;
                      const isWrong = fb && picked && !fb.correct;
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={Boolean(quizResult)}
                          onClick={() => {
                            const next = [...answers];
                            next[idx] = oIdx;
                            setAnswers(next);
                          }}
                          className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-colors ${
                            isCorrect
                              ? 'border-[#0D9488] bg-[#F0FDFA] text-[#0F766E]'
                              : isWrong
                                ? 'border-[#F43F5E] bg-[#FFF1F2] text-[#BE123C]'
                                : picked
                                  ? 'border-[#0D9488] bg-[#F0FDFA] text-[#182230]'
                                  : 'border-[#E4EAF2] hover:bg-[#FAFBFD]'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {fb && (
                    <p className="text-xs text-[#526174] bg-[#F6F8FB] p-3 rounded-xl">
                      {fb.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {quizResult ? (
            <div className="rounded-2xl bg-[#F0FDFA] border border-[#99F6E4] p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-lg font-bold text-[#0F766E] tabular-nums">
                  Nilai Akhir: {quizResult.score}/100
                </p>
                <p className="text-xs text-[#526174]">
                  {quizResult.passed ? 'Selamat, kamu lulus evaluasi ini!' : 'Coba pelajari materi lalu ulangi kuis.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => startQuiz(activeQuiz)}
                className="px-4 py-2 rounded-xl bg-white border border-[#99F6E4] text-sm font-medium text-[#0F766E]"
              >
                Ulangi
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={busy || answers.some((a) => a === -1)}
              onClick={() => submitQuiz(activeQuiz)}
              className="w-full py-3.5 rounded-2xl btn-3d btn-3d-teal text-sm font-bold disabled:opacity-50 cursor-pointer"
            >
              {busy ? 'Menilai...' : 'Kumpulkan Jawaban'}
            </button>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="bg-gradient-to-r from-[#5EEAD4]/75 via-[#7DD3FC]/70 to-[#C4B5FD]/75 rounded-3xl border-2 border-white card-3d-mint p-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#182230]">Kuis & Evaluasi</h1>
        <p className="text-sm text-[#334155] mt-1">
          Uji pemahamanmu mengenai empati, pencegahan perundungan, dan keamanan digital.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {quizzes.map((q, idx) => {
          const res = quizScores[q.id];
          const cardCls = ['card-3d-mint border-[#5EEAD4]', 'card-3d-sky border-[#7DD3FC]', 'card-3d-violet border-[#C4B5FD]', 'card-3d-amber border-[#FCD34D]'][idx % 4];
          const btnCls = ['btn-3d btn-3d-teal', 'btn-3d btn-3d-blue', 'btn-3d btn-3d-violet', 'btn-3d btn-3d-amber'][idx % 4];
          return (
            <article
              key={q.id}
              className={`bg-white rounded-3xl border-2 ${cardCls} p-6 flex flex-col justify-between gap-4`}
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#526174] mb-1.5">
                  <span className="font-semibold">{q.category}</span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock className="w-3.5 h-3.5" /> {q.timeLimitMin} mnt · {q.questions.length} soal
                  </span>
                </div>
                <h2 className="text-lg font-extrabold text-[#182230]">{q.title}</h2>
                <p className="text-sm text-[#526174] mt-1.5">{q.description}</p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-[#EDF2F7]">
                <span className="text-xs font-mono tabular-nums text-[#526174]">
                  {res ? (
                    <strong className="text-[#0F766E]">Nilai {res.score}/100</strong>
                  ) : (
                    `Batas lulus ${q.passingScore}`
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => startQuiz(q)}
                  className={`px-4 py-2 rounded-xl text-sm font-bold cursor-pointer ${btnCls}`}
                >
                  {res ? 'Kerjakan Ulang' : 'Mulai Kuis'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
