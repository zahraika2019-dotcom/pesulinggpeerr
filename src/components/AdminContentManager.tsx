import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Upload, Trash2, Plus, FileText, Video, Image as ImageIcon, Subtitles } from 'lucide-react';
import { safeMediaUrl } from '../constants/assets';
import { apiRequest, readFileAsDataUrl, readFileAsText } from '../lib/api';
import type {
  EduStory,
  LearningMaterial,
  QuizItem,
  QuizQuestion,
  SimulatorScenario,
} from '../types/pesuling';

export type ContentSubTab = 'hub' | 'videos' | 'materials' | 'quizzes' | 'simulator';

interface AdminContentManagerProps {
  subTab: ContentSubTab;
  stories: EduStory[];
  materials: LearningMaterial[];
  quizzes: QuizItem[];
  scenarios: SimulatorScenario[];
  studentProgress: {
    userId: string;
    fullName: string;
    role: string;
    classOrPosition: string;
    completedStories: number;
    totalStories: number;
    simulatorCount: number;
    avgScore: number;
  }[];
  onRefresh: () => void;
  onSelectSubTab: (tab: ContentSubTab) => void;
}

export function AdminContentManager({
  subTab,
  stories,
  materials,
  quizzes,
  scenarios,
  studentProgress,
  onRefresh,
  onSelectSubTab,
}: AdminContentManagerProps) {
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  // New Story form
  const [showStoryForm, setShowStoryForm] = useState(false);
  const [stTitle, setStTitle] = useState('');
  const [stCat, setStCat] = useState('Bullying Verbal');
  const [stSummary, setStSummary] = useState('');
  const [stMoral, setStMoral] = useState('');
  const [stStatus, setStStatus] = useState<'draft' | 'published'>('draft');
  const [stMandatory, setStMandatory] = useState(false);

  // Subtitle inline editor
  const [subEditorId, setSubEditorId] = useState<string | null>(null);
  const [subText, setSubText] = useState('');

  // New Material form
  const [matTitle, setMatTitle] = useState('');
  const [matCat, setMatCat] = useState('Peer Support Academy');
  const [matDesc, setMatDesc] = useState('');
  const [matContent, setMatContent] = useState('');
  const [matMandatory, setMatMandatory] = useState(false);
  const [matStatus, setMatStatus] = useState<'draft' | 'published'>('draft');
  const [matPdf, setMatPdf] = useState<{ name: string; dataUrl: string } | null>(null);
  const [matImg, setMatImg] = useState<{ name: string; dataUrl: string } | null>(null);

  // New Quiz form
  const [qzTitle, setQzTitle] = useState('');
  const [qzCat, setQzCat] = useState('Pencegahan Bullying');
  const [qzDesc, setQzDesc] = useState('');
  const [qzPass, setQzPass] = useState(70);
  const [qzTime, setQzTime] = useState(10);
  const [qzStatus, setQzStatus] = useState<'draft' | 'published'>('published');
  const [qzQuestionText, setQzQuestionText] = useState('');
  const [qzOpts, setQzOpts] = useState(['', '', '', '']);
  const [qzCorrect, setQzCorrect] = useState(0);
  const [qzExplain, setQzExplain] = useState('');

  // New Simulator form
  const [simTitle, setSimTitle] = useState('');
  const [simCat, setSimCat] = useState('Cyberbullying');
  const [simLevel, setSimLevel] = useState<1 | 2 | 3>(1);
  const [simSituation, setSimSituation] = useState('');
  const [simQuestion, setSimQuestion] = useState('Apa tindakan paling aman yang akan kamu pilih?');
  const [simStatus, setSimStatus] = useState<'draft' | 'published'>('draft');

  function flashOk(msg: string) {
    setError('');
    setNotice(msg);
  }
  function flashErr(err: unknown) {
    setNotice('');
    setError(err instanceof Error ? err.message : 'Terjadi kesalahan.');
  }

  async function handleCreateStory(e: FormEvent) {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/edustories', {
        method: 'POST',
        body: JSON.stringify({
          title: stTitle,
          category: stCat,
          summary: stSummary,
          moralMessage: stMoral,
          status: stStatus,
          mandatory: stMandatory,
        }),
      });
      setStTitle('');
      setStSummary('');
      setStMoral('');
      setShowStoryForm(false);
      flashOk('Cerita EduStory berhasil ditambahkan.');
      onRefresh();
    } catch (err) {
      flashErr(err);
    }
  }

  async function handleVideoUpload(storyId: string, e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 45 * 1024 * 1024) {
      flashErr(new Error('Ukuran video maksimal 45 MB (MP4/WebM).'));
      return;
    }
    setBusyId(storyId);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      await apiRequest(`/api/admin/edustories/${storyId}/video`, {
        method: 'POST',
        body: JSON.stringify({ filename: file.name, dataUrl }),
      });
      flashOk(`Video "${file.name}" berhasil diunggah.`);
      onRefresh();
    } catch (err) {
      flashErr(err);
    } finally {
      setBusyId(null);
      e.target.value = '';
    }
  }

  async function handleVideoDelete(storyId: string) {
    setBusyId(storyId);
    try {
      await apiRequest(`/api/admin/edustories/${storyId}/video`, { method: 'DELETE' });
      flashOk('Video MP4 berhasil dihapus dari cerita.');
      onRefresh();
    } catch (err) {
      flashErr(err);
    } finally {
      setBusyId(null);
    }
  }

  async function handleThumbUpload(storyId: string, e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusyId(storyId);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      await apiRequest(`/api/admin/edustories/${storyId}/thumbnail`, {
        method: 'POST',
        body: JSON.stringify({ filename: file.name, dataUrl }),
      });
      flashOk('Thumbnail cerita berhasil diperbarui.');
      onRefresh();
    } catch (err) {
      flashErr(err);
    } finally {
      setBusyId(null);
      e.target.value = '';
    }
  }

  async function handleSubtitleFile(storyId: string, e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusyId(storyId);
    try {
      const textContent = await readFileAsText(file);
      await apiRequest(`/api/admin/edustories/${storyId}/subtitle`, {
        method: 'POST',
        body: JSON.stringify({ filename: file.name, textContent }),
      });
      flashOk(`Subtitle "${file.name}" berhasil disimpan.`);
      onRefresh();
    } catch (err) {
      flashErr(err);
    } finally {
      setBusyId(null);
      e.target.value = '';
    }
  }

  async function handleSaveSubText(storyId: string) {
    if (!subText.trim()) return;
    setBusyId(storyId);
    try {
      await apiRequest(`/api/admin/edustories/${storyId}/subtitle`, {
        method: 'POST',
        body: JSON.stringify({ filename: 'subtitle.vtt', textContent: subText }),
      });
      setSubEditorId(null);
      setSubText('');
      flashOk('Subtitle bahasa Indonesia tersimpan.');
      onRefresh();
    } catch (err) {
      flashErr(err);
    } finally {
      setBusyId(null);
    }
  }

  async function toggleStoryField(story: EduStory, field: 'status' | 'active' | 'mandatory') {
    const payload =
      field === 'status'
        ? { status: story.status === 'published' ? 'draft' : 'published' }
        : field === 'active'
          ? { active: !story.active }
          : { mandatory: !story.mandatory };
    try {
      await apiRequest(`/api/admin/edustories/${story.id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      flashOk(`Status "${story.title}" diperbarui.`);
      onRefresh();
    } catch (err) {
      flashErr(err);
    }
  }

  async function handleDeleteStory(storyId: string) {
    try {
      await apiRequest(`/api/admin/edustories/${storyId}`, { method: 'DELETE' });
      flashOk('Cerita EduStory dihapus.');
      onRefresh();
    } catch (err) {
      flashErr(err);
    }
  }

  async function handleAddMaterial(e: FormEvent) {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/materials', {
        method: 'POST',
        body: JSON.stringify({
          title: matTitle,
          category: matCat,
          description: matDesc,
          content: matContent,
          mandatory: matMandatory,
          status: matStatus,
          pdfBase64: matPdf?.dataUrl,
          pdfName: matPdf?.name,
          imageBase64: matImg?.dataUrl,
          imageName: matImg?.name,
        }),
      });
      setMatTitle('');
      setMatDesc('');
      setMatContent('');
      setMatPdf(null);
      setMatImg(null);
      flashOk('Materi pembelajaran berhasil disimpan.');
      onRefresh();
    } catch (err) {
      flashErr(err);
    }
  }

  async function handleCreateQuiz(e: FormEvent) {
    e.preventDefault();
    const questions: QuizQuestion[] = qzQuestionText.trim()
      ? [
          {
            id: `qq-${Date.now()}`,
            question: qzQuestionText.trim(),
            options: qzOpts.map((o, i) => o.trim() || `Pilihan ${i + 1}`),
            correctIndex: qzCorrect,
            explanation: qzExplain.trim() || 'Tetap utamakan empati dan keselamatan.',
            points: 100,
          },
        ]
      : [];
    try {
      await apiRequest('/api/admin/quizzes', {
        method: 'POST',
        body: JSON.stringify({
          title: qzTitle,
          category: qzCat,
          description: qzDesc,
          passingScore: qzPass,
          timeLimitMin: qzTime,
          status: qzStatus,
          questions,
        }),
      });
      setQzTitle('');
      setQzDesc('');
      setQzQuestionText('');
      setQzOpts(['', '', '', '']);
      setQzExplain('');
      flashOk('Kuis berhasil ditambahkan.');
      onRefresh();
    } catch (err) {
      flashErr(err);
    }
  }

  async function handleCreateSimulator(e: FormEvent) {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/simulator', {
        method: 'POST',
        body: JSON.stringify({
          title: simTitle,
          category: simCat,
          level: simLevel,
          situation: simSituation,
          question: simQuestion,
          status: simStatus,
        }),
      });
      setSimTitle('');
      setSimSituation('');
      flashOk('Skenario Bystander Simulator ditambahkan.');
      onRefresh();
    } catch (err) {
      flashErr(err);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: 'hub' as const, label: 'Ringkasan Konten' },
          { key: 'videos' as const, label: 'Video & EduStory' },
          { key: 'materials' as const, label: 'Materi & PDF' },
          { key: 'quizzes' as const, label: 'Kuis & Soal' },
          { key: 'simulator' as const, label: 'Simulator' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => onSelectSubTab(t.key)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap ${
              subTab === t.key
                ? 'bg-[#0D9488] text-white'
                : 'bg-white border border-[#E4EAF2] text-[#526174] hover:text-[#182230]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {notice && (
        <div className="rounded-xl bg-[#F0FDFA] border border-[#99F6E4] px-4 py-3 text-sm text-[#0F766E]">
          {notice}
        </div>
      )}
      {error && (
        <div className="rounded-xl bg-[#FFF1F2] border border-[#FECDD3] px-4 py-3 text-sm text-[#BE123C]">
          {error}
        </div>
      )}

      {subTab === 'hub' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => onSelectSubTab('videos')}
            className="text-left bg-white rounded-2xl border border-[#E4EAF2] p-5 hover:border-[#0D9488]"
          >
            <p className="text-xs text-[#526174]">EduStory & Video MP4</p>
            <p className="text-2xl font-bold text-[#182230] tabular-nums mt-1">{stories.length}</p>
            <p className="text-xs text-[#0F766E] mt-2">
              {stories.filter((s) => Boolean(s.videoUrl)).length} file MP4 terunggah
            </p>
          </button>
          <button
            type="button"
            onClick={() => onSelectSubTab('materials')}
            className="text-left bg-white rounded-2xl border border-[#E4EAF2] p-5 hover:border-[#0D9488]"
          >
            <p className="text-xs text-[#526174]">Materi Pembelajaran</p>
            <p className="text-2xl font-bold text-[#182230] tabular-nums mt-1">{materials.length}</p>
            <p className="text-xs text-[#526174] mt-2">
              {materials.filter((m) => m.status === 'draft').length} draft
            </p>
          </button>
          <button
            type="button"
            onClick={() => onSelectSubTab('quizzes')}
            className="text-left bg-white rounded-2xl border border-[#E4EAF2] p-5 hover:border-[#0D9488]"
          >
            <p className="text-xs text-[#526174]">Kuis Interaktif</p>
            <p className="text-2xl font-bold text-[#182230] tabular-nums mt-1">{quizzes.length}</p>
            <p className="text-xs text-[#526174] mt-2">
              {quizzes.reduce((s, q) => s + q.questions.length, 0)} total soal
            </p>
          </button>
          <button
            type="button"
            onClick={() => onSelectSubTab('simulator')}
            className="text-left bg-white rounded-2xl border border-[#E4EAF2] p-5 hover:border-[#0D9488]"
          >
            <p className="text-xs text-[#526174]">Bystander Simulator</p>
            <p className="text-2xl font-bold text-[#182230] tabular-nums mt-1">{scenarios.length}</p>
            <p className="text-xs text-[#526174] mt-2">Level 1–3 bercabang</p>
          </button>
        </div>
      )}

      {subTab === 'videos' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#182230]">Manajemen Video & EduStory</h2>
              <p className="text-xs text-[#526174]">
                Unggah file MP4/WebM nyata (maks. 45 MB), ganti thumbnail, tambahkan subtitle VTT/SRT, dan atur status terbit.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowStoryForm((v) => !v)}
              className="px-4 py-2 rounded-xl bg-[#0D9488] text-white text-xs font-medium inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Cerita Baru</span>
            </button>
          </div>

          {showStoryForm && (
            <form onSubmit={handleCreateStory} className="bg-white rounded-2xl border border-[#E4EAF2] p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={stTitle}
                onChange={(e) => setStTitle(e.target.value)}
                placeholder="Judul cerita EduStory"
                className="px-3.5 py-2 rounded-xl border border-[#D4DEE9] text-sm"
              />
              <input
                type="text"
                required
                value={stCat}
                onChange={(e) => setStCat(e.target.value)}
                placeholder="Kategori permasalahan"
                className="px-3.5 py-2 rounded-xl border border-[#D4DEE9] text-sm"
              />
              <textarea
                rows={2}
                required
                value={stSummary}
                onChange={(e) => setStSummary(e.target.value)}
                placeholder="Deskripsi & ringkasan alur cerita"
                className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-[#D4DEE9] text-sm"
              />
              <input
                type="text"
                value={stMoral}
                onChange={(e) => setStMoral(e.target.value)}
                placeholder="Pesan moral utama"
                className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-[#D4DEE9] text-sm"
              />
              <div className="flex items-center gap-4 text-xs text-[#526174]">
                <select
                  value={stStatus}
                  onChange={(e) => setStStatus(e.target.value as 'draft' | 'published')}
                  className="px-3 py-2 rounded-lg border border-[#D4DEE9] bg-white text-sm text-[#182230]"
                >
                  <option value="draft">Simpan sebagai Draft</option>
                  <option value="published">Terbitkan Langsung</option>
                </select>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={stMandatory} onChange={(e) => setStMandatory(e.target.checked)} />
                  <span>Materi Wajib</span>
                </label>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowStoryForm(false)} className="px-4 py-2 rounded-xl border border-[#D4DEE9] text-xs font-medium">Batal</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#0D9488] text-white text-xs font-medium">Simpan Cerita</button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {stories.map((st) => {
              const hasMp4 = Boolean(safeMediaUrl(st.videoUrl));
              return (
                <article key={st.id} className="bg-white rounded-2xl border border-[#E4EAF2] p-4 space-y-3">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={safeMediaUrl(st.thumbnailUrl)}
                        alt={st.title}
                        referrerPolicy="no-referrer"
                        className="w-24 h-14 rounded-xl object-cover shrink-0 bg-[#EAF1F6]"
                      />
                      <div className="min-w-0">
                        <p className="text-xs text-[#526174]">
                          #{st.order} · {st.category} · {st.views} penonton ·{' '}
                          <span className={st.status === 'published' ? 'text-[#0F766E] font-medium' : 'text-[#B45309] font-medium'}>
                            {st.status === 'published' ? 'Terbit' : 'Draft'}
                          </span>
                          {' · '}
                          <span>{hasMp4 ? 'MP4 Tersedia' : 'Storyboard Interaktif'}</span>
                        </p>
                        <h3 className="text-sm font-bold text-[#182230] truncate">{st.title}</h3>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-medium inline-flex items-center gap-1.5">
                        <Video className="w-3.5 h-3.5" />
                        <span>{busyId === st.id ? 'Mengunggah...' : hasMp4 ? 'Ganti MP4' : 'Upload MP4'}</span>
                        <input type="file" accept=".mp4,.webm,video/mp4,video/webm" className="hidden" onChange={(e) => handleVideoUpload(st.id, e)} />
                      </label>

                      {hasMp4 && (
                        <button
                          type="button"
                          onClick={() => handleVideoDelete(st.id)}
                          className="px-2.5 py-1.5 rounded-lg border border-[#FECDD3] text-[#BE123C] text-xs font-medium"
                        >
                          Hapus MP4
                        </button>
                      )}

                      <label className="cursor-pointer px-3 py-1.5 rounded-lg border border-[#D4DEE9] text-[#182230] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#F6F8FB]">
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>Thumbnail</span>
                        <input type="file" accept=".jpg,.jpeg,.png,.webp" className="hidden" onChange={(e) => handleThumbUpload(st.id, e)} />
                      </label>

                      <label className="cursor-pointer px-3 py-1.5 rounded-lg border border-[#D4DEE9] text-[#182230] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#F6F8FB]">
                        <Subtitles className="w-3.5 h-3.5" />
                        <span>File VTT/SRT</span>
                        <input type="file" accept=".vtt,.srt" className="hidden" onChange={(e) => handleSubtitleFile(st.id, e)} />
                      </label>

                      <button
                        type="button"
                        onClick={() => {
                          setSubEditorId(subEditorId === st.id ? null : st.id);
                          setSubText(st.subtitleText || 'WEBVTT\n\n00:00:00.000 --> 00:00:05.000\nTulis subtitle di sini.');
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-[#D4DEE9] text-xs text-[#526174] hover:text-[#182230]"
                      >
                        Teks Sub
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleStoryField(st, 'status')}
                        className="px-2.5 py-1.5 rounded-lg border border-[#D4DEE9] text-xs text-[#182230]"
                      >
                        {st.status === 'published' ? 'Jadikan Draft' : 'Terbitkan'}
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleStoryField(st, 'mandatory')}
                        className="px-2.5 py-1.5 rounded-lg border border-[#D4DEE9] text-xs text-[#526174]"
                      >
                        {st.mandatory ? 'Wajib' : 'Opsional'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteStory(st.id)}
                        className="p-1.5 rounded-lg text-[#BE123C] hover:bg-[#FFF1F2]"
                        aria-label="Hapus cerita"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {subEditorId === st.id && (
                    <div className="pt-3 border-t border-[#EDF2F7] space-y-2">
                      <textarea
                        rows={4}
                        value={subText}
                        onChange={(e) => setSubText(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#D4DEE9] font-mono text-xs"
                      />
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setSubEditorId(null)} className="px-3 py-1.5 rounded-lg border text-xs">Batal</button>
                        <button type="button" onClick={() => handleSaveSubText(st.id)} className="px-3 py-1.5 rounded-lg bg-[#0D9488] text-white text-xs font-medium">Simpan Subtitle</button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          <section className="bg-white rounded-2xl border border-[#E4EAF2] p-5">
            <h3 className="text-sm font-bold text-[#182230] mb-3">Progress Menonton Siswa</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#EDF2F7] text-left text-xs text-[#526174]">
                    <th className="py-2 pr-3 font-medium">Nama Siswa</th>
                    <th className="py-2 px-3 font-medium">Kelas</th>
                    <th className="py-2 px-3 font-medium text-right">EduStory Selesai</th>
                    <th className="py-2 pl-3 font-medium text-right">Rata-rata Simulator</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF2F7]">
                  {studentProgress.map((sp) => (
                    <tr key={sp.userId}>
                      <td className="py-2.5 pr-3 font-medium text-[#182230]">{sp.fullName}</td>
                      <td className="py-2.5 px-3 text-[#526174]">{sp.classOrPosition}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">{sp.completedStories}/{sp.totalStories}</td>
                      <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-[#0F766E]">{sp.avgScore}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {subTab === 'materials' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleAddMaterial} className="lg:col-span-5 bg-white rounded-2xl border border-[#E4EAF2] p-5 space-y-3">
            <h2 className="text-base font-bold text-[#182230]">Tambah Materi Baru</h2>
            <input type="text" required value={matTitle} onChange={(e) => setMatTitle(e.target.value)} placeholder="Judul materi" className="w-full px-3.5 py-2 rounded-xl border border-[#D4DEE9] text-sm" />
            <input type="text" required value={matCat} onChange={(e) => setMatCat(e.target.value)} placeholder="Kategori" className="w-full px-3.5 py-2 rounded-xl border border-[#D4DEE9] text-sm" />
            <input type="text" value={matDesc} onChange={(e) => setMatDesc(e.target.value)} placeholder="Deskripsi singkat" className="w-full px-3.5 py-2 rounded-xl border border-[#D4DEE9] text-sm" />
            <textarea rows={4} required value={matContent} onChange={(e) => setMatContent(e.target.value)} placeholder="Isi materi pembelajaran" className="w-full px-3.5 py-2 rounded-xl border border-[#D4DEE9] text-sm" />
            <div className="flex flex-wrap gap-2">
              <label className="cursor-pointer px-3 py-2 rounded-xl border border-[#D4DEE9] text-xs font-medium inline-flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                <span>{matPdf ? matPdf.name : 'Upload PDF'}</span>
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) setMatPdf({ name: f.name, dataUrl: await readFileAsDataUrl(f) });
                  }}
                />
              </label>
              <label className="cursor-pointer px-3 py-2 rounded-xl border border-[#D4DEE9] text-xs font-medium inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                <span>{matImg ? matImg.name : 'Gambar Ilustrasi'}</span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) setMatImg({ name: f.name, dataUrl: await readFileAsDataUrl(f) });
                  }}
                />
              </label>
            </div>
            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={matMandatory} onChange={(e) => setMatMandatory(e.target.checked)} />
                <span>Materi Wajib</span>
              </label>
              <select value={matStatus} onChange={(e) => setMatStatus(e.target.value as 'draft' | 'published')} className="px-2.5 py-1.5 rounded-lg border border-[#D4DEE9] bg-white">
                <option value="draft">Draft</option>
                <option value="published">Terbit</option>
              </select>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#0D9488] text-white text-sm font-medium">Simpan Materi</button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {materials.map((m) => (
              <article key={m.id} className="bg-white rounded-2xl border border-[#E4EAF2] p-4 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs text-[#526174]">
                    {m.category} · {m.mandatory ? 'Wajib' : 'Opsional'} · {m.status === 'published' ? 'Terbit' : 'Draft'}
                  </p>
                  <h3 className="text-sm font-bold text-[#182230]">{m.title}</h3>
                  <p className="text-xs text-[#526174] mt-1 line-clamp-2">{m.description}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/api/admin/materials/${m.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ status: m.status === 'published' ? 'draft' : 'published' }),
                      });
                      onRefresh();
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-[#D4DEE9] text-xs"
                  >
                    {m.status === 'published' ? 'Draft' : 'Terbit'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/api/admin/materials/${m.id}`, { method: 'DELETE' });
                      onRefresh();
                    }}
                    className="p-1.5 rounded-lg text-[#BE123C] hover:bg-[#FFF1F2]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {subTab === 'quizzes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleCreateQuiz} className="lg:col-span-5 bg-white rounded-2xl border border-[#E4EAF2] p-5 space-y-3">
            <h2 className="text-base font-bold text-[#182230]">Tambah Kuis & Soal</h2>
            <input type="text" required value={qzTitle} onChange={(e) => setQzTitle(e.target.value)} placeholder="Judul kuis" className="w-full px-3.5 py-2 rounded-xl border border-[#D4DEE9] text-sm" />
            <input type="text" required value={qzCat} onChange={(e) => setQzCat(e.target.value)} placeholder="Kategori" className="w-full px-3.5 py-2 rounded-xl border border-[#D4DEE9] text-sm" />
            <input type="text" value={qzDesc} onChange={(e) => setQzDesc(e.target.value)} placeholder="Deskripsi singkat" className="w-full px-3.5 py-2 rounded-xl border border-[#D4DEE9] text-sm" />
            <div className="grid grid-cols-3 gap-2">
              <input type="number" min={1} value={qzTime} onChange={(e) => setQzTime(Number(e.target.value))} placeholder="Menit" className="px-3 py-2 rounded-xl border border-[#D4DEE9] text-xs" />
              <input type="number" min={1} max={100} value={qzPass} onChange={(e) => setQzPass(Number(e.target.value))} placeholder="KKM" className="px-3 py-2 rounded-xl border border-[#D4DEE9] text-xs" />
              <select value={qzStatus} onChange={(e) => setQzStatus(e.target.value as 'draft' | 'published')} className="px-2 py-2 rounded-xl border border-[#D4DEE9] text-xs bg-white">
                <option value="published">Terbit</option>
                <option value="draft">Draft</option>
              </select>
            </div>
            <div className="pt-2 border-t border-[#EDF2F7] space-y-2">
              <p className="text-xs font-semibold text-[#182230]">Soal Pertama</p>
              <input type="text" value={qzQuestionText} onChange={(e) => setQzQuestionText(e.target.value)} placeholder="Pertanyaan soal" className="w-full px-3 py-2 rounded-xl border border-[#D4DEE9] text-xs" />
              {qzOpts.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input type="radio" name="correctOpt" checked={qzCorrect === idx} onChange={() => setQzCorrect(idx)} />
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const next = [...qzOpts];
                      next[idx] = e.target.value;
                      setQzOpts(next);
                    }}
                    placeholder={`Pilihan ${String.fromCharCode(65 + idx)}`}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-[#D4DEE9] text-xs"
                  />
                </div>
              ))}
              <input type="text" value={qzExplain} onChange={(e) => setQzExplain(e.target.value)} placeholder="Penjelasan jawaban benar" className="w-full px-3 py-1.5 rounded-lg border border-[#D4DEE9] text-xs" />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#0D9488] text-white text-sm font-medium">Simpan Kuis</button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {quizzes.map((q) => (
              <article key={q.id} className="bg-white rounded-2xl border border-[#E4EAF2] p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#526174]">
                    {q.category} · {q.questions.length} soal · KKM {q.passingScore} · {q.status === 'published' ? 'Terbit' : 'Draft'}
                  </p>
                  <h3 className="text-sm font-bold text-[#182230]">{q.title}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/api/admin/quizzes/${q.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ status: q.status === 'published' ? 'draft' : 'published' }),
                      });
                      onRefresh();
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-[#D4DEE9] text-xs"
                  >
                    {q.status === 'published' ? 'Draft' : 'Terbit'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/api/admin/quizzes/${q.id}`, { method: 'DELETE' });
                      onRefresh();
                    }}
                    className="p-1.5 rounded-lg text-[#BE123C] hover:bg-[#FFF1F2]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {subTab === 'simulator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleCreateSimulator} className="lg:col-span-5 bg-white rounded-2xl border border-[#E4EAF2] p-5 space-y-3">
            <h2 className="text-base font-bold text-[#182230]">Tambah Skenario Simulator</h2>
            <input type="text" required value={simTitle} onChange={(e) => setSimTitle(e.target.value)} placeholder="Judul skenario" className="w-full px-3.5 py-2 rounded-xl border border-[#D4DEE9] text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <input type="text" value={simCat} onChange={(e) => setSimCat(e.target.value)} placeholder="Kategori" className="px-3 py-2 rounded-xl border border-[#D4DEE9] text-sm" />
              <select value={simLevel} onChange={(e) => setSimLevel(Number(e.target.value) as 1 | 2 | 3)} className="px-3 py-2 rounded-xl border border-[#D4DEE9] text-sm bg-white">
                <option value={1}>Level 1: Pemula</option>
                <option value={2}>Level 2: Menengah</option>
                <option value={3}>Level 3: Lanjutan</option>
              </select>
            </div>
            <textarea rows={3} required value={simSituation} onChange={(e) => setSimSituation(e.target.value)} placeholder="Cerita singkat situasi bullying" className="w-full px-3.5 py-2 rounded-xl border border-[#D4DEE9] text-sm" />
            <input type="text" value={simQuestion} onChange={(e) => setSimQuestion(e.target.value)} placeholder="Pertanyaan keputusan" className="w-full px-3.5 py-2 rounded-xl border border-[#D4DEE9] text-sm" />
            <select value={simStatus} onChange={(e) => setSimStatus(e.target.value as 'draft' | 'published')} className="w-full px-3 py-2 rounded-xl border border-[#D4DEE9] text-sm bg-white">
              <option value="draft">Draft</option>
              <option value="published">Terbit</option>
            </select>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#0D9488] text-white text-sm font-medium">Simpan Skenario</button>
          </form>

          <div className="lg:col-span-7 space-y-2.5">
            {scenarios.map((sc) => (
              <article key={sc.id} className="bg-white rounded-2xl border border-[#E4EAF2] p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs text-[#526174]">
                    Level {sc.level} · {sc.levelLabel} · {sc.category} · {sc.status === 'published' ? 'Terbit' : 'Draft'}
                  </p>
                  <h3 className="text-sm font-bold text-[#182230] truncate">{sc.title}</h3>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/api/admin/simulator/${sc.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ status: sc.status === 'published' ? 'draft' : 'published' }),
                      });
                      onRefresh();
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-[#D4DEE9] text-xs"
                  >
                    {sc.status === 'published' ? 'Draft' : 'Terbit'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/api/admin/simulator/${sc.id}`, { method: 'DELETE' });
                      onRefresh();
                    }}
                    className="p-1.5 rounded-lg text-[#BE123C] hover:bg-[#FFF1F2]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
