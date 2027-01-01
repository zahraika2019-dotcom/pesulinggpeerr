import { useState, type FormEvent } from 'react';
import { MessageCircle, ShieldAlert, Send, ExternalLink, CheckCircle2 } from 'lucide-react';
import { buildWhatsAppUrl, formatIndonesianDate } from '../constants/assets';
import { apiRequest } from '../lib/api';
import type {
  BullyingReport,
  PeerConnectRequest,
  PublicUser,
  WebsiteSettings,
  WhatsAppContact,
} from '../types/pesuling';
import { Avatar } from './Avatar';

interface SupportCenterViewProps {
  mode: 'peer_connect' | 'reporting' | 'bk_response';
  user: PublicUser;
  settings: WebsiteSettings;
  agents: { id: string; fullName: string; classOrPosition: string; photoUrl?: string; genderAvatar: 'male' | 'female'; agentAvailable: boolean; bio: string }[];
  whatsappContacts: WhatsAppContact[];
  peerConnectRequests: PeerConnectRequest[];
  reports: BullyingReport[];
  onRefresh: () => void;
}

export function SupportCenterView({
  mode,
  user,
  settings,
  agents,
  whatsappContacts,
  peerConnectRequests,
  reports,
  onRefresh,
}: SupportCenterViewProps) {
  // Peer Connect Form
  const [agentId, setAgentId] = useState(agents[0]?.id || '');
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [urgency, setUrgency] = useState<'rendah' | 'sedang' | 'tinggi'>('sedang');
  const [pcMsg, setPcMsg] = useState('');
  const [pcBusy, setPcBusy] = useState(false);

  // Agent Reply
  const [replyMap, setReplyMap] = useState<Record<string, string>>({});

  // Reporting Form
  const [repCategory, setRepCategory] = useState('Bullying Verbal & Body Shaming');
  const [repLocation, setRepLocation] = useState('');
  const [repDate, setRepDate] = useState(new Date().toISOString().slice(0, 10));
  const [repDesc, setRepDesc] = useState('');
  const [repUrgency, setRepUrgency] = useState<'rendah' | 'sedang' | 'tinggi' | 'darurat'>('sedang');
  const [repAnon, setRepAnon] = useState(false);
  const [repMsg, setRepMsg] = useState('');
  const [repBusy, setRepBusy] = useState(false);

  // BK Note State
  const [bkNoteMap, setBkNoteMap] = useState<Record<string, string>>({});
  const [bkStatusMap, setBkStatusMap] = useState<Record<string, string>>({});

  const bkWaList = whatsappContacts.filter((c) => c.roleType === 'guru_bk' && c.active);
  const agentWaList = whatsappContacts.filter((c) => c.roleType === 'agen' && c.active && c.available);

  async function submitPeerConnect(e: FormEvent) {
    e.preventDefault();
    setPcBusy(true);
    setPcMsg('');
    try {
      await apiRequest('/api/peer-connect', {
        method: 'POST',
        body: JSON.stringify({ agentId, topic, message, urgency }),
      });
      setTopic('');
      setMessage('');
      setPcMsg('Permintaan Peer Connect berhasil dikirim. Agen akan segera menanggapi.');
      onRefresh();
    } catch (err) {
      setPcMsg(err instanceof Error ? err.message : 'Gagal mengirim permintaan.');
    } finally {
      setPcBusy(false);
    }
  }

  async function updatePeerConnect(id: string, status: PeerConnectRequest['status']) {
    await apiRequest(`/api/peer-connect/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, agentReply: replyMap[id] || '' }),
    });
    onRefresh();
  }

  async function submitReport(e: FormEvent) {
    e.preventDefault();
    setRepBusy(true);
    setRepMsg('');
    try {
      const res = await apiRequest<{ report: BullyingReport }>('/api/reports', {
        method: 'POST',
        body: JSON.stringify({
          category: repCategory,
          location: repLocation,
          incidentDate: repDate,
          description: repDesc,
          urgency: repUrgency,
          isAnonymous: repAnon,
        }),
      });
      setRepDesc('');
      setRepLocation('');
      setRepMsg(`Laporan berhasil dikirim dengan kode ${res.report.code}. Hanya Guru BK dan pengelola berwenang yang dapat mengakses laporan ini.`);
      onRefresh();
    } catch (err) {
      setRepMsg(err instanceof Error ? err.message : 'Gagal mengirim laporan.');
    } finally {
      setRepBusy(false);
    }
  }

  async function updateReport(id: string, fallbackStatus: string) {
    const status = bkStatusMap[id] || fallbackStatus;
    const note = bkNoteMap[id] || '';
    await apiRequest(`/api/reports/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, note }),
    });
    setBkNoteMap((prev) => ({ ...prev, [id]: '' }));
    onRefresh();
  }

  if (mode === 'peer_connect') {
    const isStaffOrAgent = ['agen', 'guru_bk', 'admin'].includes(user.role);
    return (
      <div className="space-y-6 animate-slide-up">
        <div className="bg-gradient-to-r from-[#7DD3FC]/70 via-[#C4B5FD]/65 to-[#FFE4E6]/75 rounded-3xl border-2 border-white card-3d-sky p-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#182230]">Peer Connect</h1>
          <p className="text-sm text-[#334155] mt-1 max-w-2xl">
            Hubungi Agen Peer Support terlatih untuk teman bercerita awal. Untuk ancaman serius atau bahaya fisik, langsung gunakan Reporting Center atau WhatsApp Guru BK.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Request Form + Agent WhatsApp */}
          <div className="lg:col-span-5 space-y-6">
            <form onSubmit={submitPeerConnect} className="bg-white rounded-3xl border-2 border-[#C4B5FD] card-3d-violet p-6 space-y-4">
              <h2 className="text-base font-bold text-[#182230]">Kirim Permintaan Bercerita</h2>
              <div>
                <label className="block text-xs font-medium text-[#526174] mb-1">Pilih Agen (opsional)</label>
                <select
                  value={agentId}
                  onChange={(e) => setAgentId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DEE9] text-sm bg-white"
                >
                  <option value="">Agen mana pun yang tersedia</option>
                  {agents.map((ag) => (
                    <option key={ag.id} value={ag.id}>
                      {ag.fullName} — {ag.classOrPosition} {ag.agentAvailable ? '(Tersedia)' : '(Sibuk)'}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#526174] mb-1">Topik Singkat</label>
                <input
                  type="text"
                  required
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Contoh: Merasa tidak nyaman di kelas"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DEE9] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#526174] mb-1">Tingkat Urgensi</label>
                <select
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value as 'rendah' | 'sedang' | 'tinggi')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DEE9] text-sm bg-white"
                >
                  <option value="rendah">Rendah — Ingin bertukar cerita</option>
                  <option value="sedang">Sedang — Mulai mengganggu kenyamanan</option>
                  <option value="tinggi">Tinggi — Butuh segera didampingi</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#526174] mb-1">Pesan</label>
                <textarea
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ceritakan secukupnya. Jangan cantumkan data rahasia sensitif."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DEE9] text-sm"
                />
              </div>
              {pcMsg && <p className="text-xs text-[#0F766E] bg-[#F0FDFA] p-3 rounded-xl">{pcMsg}</p>}
              <button
                type="submit"
                disabled={pcBusy}
                className="w-full py-3 rounded-2xl btn-3d btn-3d-violet text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{pcBusy ? 'Mengirim...' : 'Kirim Permintaan Peer Connect'}</span>
              </button>
            </form>

            <section className="bg-white rounded-3xl border border-[#E4EAF2] p-6 space-y-4">
              <h3 className="text-base font-bold text-[#182230]">Agen Peer Support via WhatsApp</h3>
              {agentWaList.length === 0 ? (
                <div className="space-y-3 text-sm text-[#526174]">
                  <p>Saat ini belum ada agen yang tersedia melalui WhatsApp. Kamu bisa langsung menghubungi Guru BK.</p>
                  {bkWaList[0] && (
                    <a
                      href={buildWhatsAppUrl(bkWaList[0].phone, bkWaList[0].defaultMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0D9488] text-white text-xs font-medium"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Hubungi Guru BK via WhatsApp</span>
                    </a>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {agentWaList.map((ag) => (
                    <div key={ag.id} className="flex items-center justify-between gap-3 py-2 border-b last:border-b-0 border-[#EDF2F7]">
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar src={ag.photoUrl} gender={ag.genderAvatar} alt={ag.name} size="sm" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#182230] truncate">{ag.name}</p>
                          <p className="text-xs text-[#526174] truncate">{ag.titleOrClass}</p>
                        </div>
                      </div>
                      <a
                        href={buildWhatsAppUrl(ag.phone, ag.defaultMessage)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-[#F0FDFA] border border-[#99F6E4] text-[#0F766E] text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0 hover:bg-[#CCFBF1]"
                      >
                        <span>WhatsApp</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  ))}
                </div>
              )}
              <p className="text-[11px] text-[#64748B] leading-relaxed">
                {settings.safetyDisclaimer}
              </p>
            </section>
          </div>

          {/* Requests List */}
          <section className="lg:col-span-7 bg-white rounded-3xl border border-[#E4EAF2] p-6 space-y-4">
            <h2 className="text-base font-bold text-[#182230]">
              {isStaffOrAgent ? 'Daftar Permintaan Peer Connect Masuk' : 'Riwayat Permintaan Kamu'}
            </h2>
            {peerConnectRequests.length === 0 ? (
              <p className="text-sm text-[#526174]">Belum ada permintaan Peer Connect.</p>
            ) : (
              <div className="space-y-4">
                {peerConnectRequests.map((req) => (
                  <article key={req.id} className="rounded-2xl border border-[#E4EAF2] p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#526174]">
                      <span className="font-semibold text-[#182230]">
                        {req.studentName} · {req.studentClass}
                      </span>
                      <span className="font-mono">
                        {req.status === 'pending'
                          ? 'Menunggu'
                          : req.status === 'accepted'
                            ? 'Diterima'
                            : req.status === 'escalated_bk'
                              ? 'Dieskalasi ke BK'
                              : 'Selesai'}{' '}
                        · {req.urgency}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#182230]">{req.topic}</h3>
                    <p className="text-sm text-[#526174] leading-relaxed">{req.message}</p>
                    {req.agentReply && (
                      <div className="bg-[#F0FDFA] border border-[#CCFBF1] rounded-xl p-3 text-xs text-[#0F766E]">
                        <strong>Balasan ({req.agentName || 'Agen'}): </strong>
                        {req.agentReply}
                      </div>
                    )}

                    {isStaffOrAgent && req.status !== 'completed' && (
                      <div className="pt-2 border-t border-[#EDF2F7] space-y-2">
                        <input
                          type="text"
                          value={replyMap[req.id] || ''}
                          onChange={(e) => setReplyMap((prev) => ({ ...prev, [req.id]: e.target.value }))}
                          placeholder="Tulis balasan dukungan awal atau jadwal bertemu..."
                          className="w-full px-3 py-2 rounded-lg border border-[#D4DEE9] text-xs"
                        />
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => updatePeerConnect(req.id, 'accepted')}
                            className="px-3 py-1.5 rounded-lg bg-[#0D9488] text-white text-xs font-medium"
                          >
                            Terima & Balas
                          </button>
                          <button
                            type="button"
                            onClick={() => updatePeerConnect(req.id, 'completed')}
                            className="px-3 py-1.5 rounded-lg border border-[#D4DEE9] text-[#182230] text-xs font-medium"
                          >
                            Tandai Selesai
                          </button>
                          <button
                            type="button"
                            onClick={() => updatePeerConnect(req.id, 'escalated_bk')}
                            className="px-3 py-1.5 rounded-lg border border-[#FED7AA] bg-[#FFF7ED] text-[#C2410C] text-xs font-medium"
                          >
                            Eskalasi ke Guru BK
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    );
  }

  // Reporting Center OR BK Response
  const isBkView = mode === 'bk_response' && (user.role === 'guru_bk' || user.role === 'admin');

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="bg-gradient-to-r from-[#FDA4AF]/70 via-[#FDE68A]/70 to-[#7DD3FC]/70 rounded-3xl border-2 border-white card-3d-pink p-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#182230]">
          {isBkView ? 'BK Response — Penanganan Laporan' : 'Reporting Center'}
        </h1>
        <p className="text-sm text-[#334155] mt-1 max-w-2xl">
          {isBkView
            ? 'Tinjau laporan siswa secara rahasia. Setiap pembaruan tindak lanjut tercatat dalam audit log sekolah.'
            : 'Laporkan insiden perundungan, cyberbullying, atau penyalahgunaan AI secara aman. Identitas pelapor dapat dirahasiakan.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {!isBkView && (
          <div className="lg:col-span-5 space-y-6">
            <form onSubmit={submitReport} className="bg-white rounded-3xl border-2 border-[#FDA4AF] card-3d-pink p-6 space-y-4">
              <h2 className="text-base font-bold text-[#182230] flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-[#0D9488]" />
                <span>Formulir Laporan Aman</span>
              </h2>

              <div>
                <label className="block text-xs font-medium text-[#526174] mb-1">Kategori Kejadian</label>
                <select
                  value={repCategory}
                  onChange={(e) => setRepCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DEE9] text-sm bg-white"
                >
                  <option>Bullying Verbal & Body Shaming</option>
                  <option>Bullying Fisik & Intimidasi</option>
                  <option>Cyberbullying & Grup WhatsApp</option>
                  <option>Penyebaran Foto Tanpa Izin</option>
                  <option>Manipulasi AI / Deepfake</option>
                  <option>Akun Palsu / Impersonasi</option>
                  <option>Pengucilan Sosial / Diskriminasi</option>
                  <option>Ancaman / Pemerasan</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#526174] mb-1">Lokasi / Platform</label>
                  <input
                    type="text"
                    required
                    value={repLocation}
                    onChange={(e) => setRepLocation(e.target.value)}
                    placeholder="Koridor / Grup WA"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DEE9] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#526174] mb-1">Tanggal Kejadian</label>
                  <input
                    type="date"
                    value={repDate}
                    onChange={(e) => setRepDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DEE9] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#526174] mb-1">Tingkat Urgensi</label>
                <select
                  value={repUrgency}
                  onChange={(e) => setRepUrgency(e.target.value as BullyingReport['urgency'])}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DEE9] text-sm bg-white"
                >
                  <option value="rendah">Rendah</option>
                  <option value="sedang">Sedang</option>
                  <option value="tinggi">Tinggi</option>
                  <option value="darurat">Darurat — Butuh perlindungan segera</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#526174] mb-1">Kronologi Kejadian</label>
                <textarea
                  rows={4}
                  required
                  value={repDesc}
                  onChange={(e) => setRepDesc(e.target.value)}
                  placeholder="Ceritakan apa yang terjadi, siapa yang terdampak, dan bantuan yang dibutuhkan."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DEE9] text-sm"
                />
              </div>

              <label className="flex items-center gap-2.5 text-sm text-[#182230] cursor-pointer">
                <input
                  type="checkbox"
                  checked={repAnon}
                  onChange={(e) => setRepAnon(e.target.checked)}
                  className="w-4 h-4 rounded text-[#0D9488]"
                />
                <span>Kirim sebagai pelapor anonim</span>
              </label>

              {repMsg && (
                <div className="text-xs text-[#0F766E] bg-[#F0FDFA] border border-[#99F6E4] p-3 rounded-xl flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{repMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={repBusy}
                className="w-full py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-medium"
              >
                {repBusy ? 'Mengirim...' : 'Kirim Laporan Aman'}
              </button>
            </form>

            {/* Official Guru BK WhatsApp shortcut */}
            <section className="bg-white rounded-3xl border border-[#E4EAF2] p-6 space-y-3">
              <h3 className="text-base font-bold text-[#182230]">Alternatif WhatsApp Guru BK</h3>
              <p className="text-xs text-[#526174]">
                Data laporan di atas tidak dikirim otomatis lewat URL WhatsApp demi keamanan privasimu.
              </p>
              {bkWaList.map((bk) => (
                <a
                  key={bk.id}
                  href={buildWhatsAppUrl(bk.phone, bk.defaultMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#E4EAF2] hover:border-[#0D9488] hover:bg-[#F0FDFA]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar src={bk.photoUrl} gender={bk.genderAvatar} alt={bk.name} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#182230] truncate">{bk.name}</p>
                      <p className="text-xs text-[#526174] truncate">{bk.officeHours || bk.titleOrClass}</p>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[#0F766E] shrink-0" />
                </a>
              ))}
            </section>
          </div>
        )}

        <section className={`${isBkView ? 'lg:col-span-12' : 'lg:col-span-7'} bg-white rounded-3xl border border-[#E4EAF2] p-6 space-y-4`}>
          <h2 className="text-base font-bold text-[#182230]">
            {isBkView ? `Daftar Laporan Masuk (${reports.length})` : 'Status Laporan Kamu'}
          </h2>
          {reports.length === 0 ? (
            <p className="text-sm text-[#526174]">Belum ada laporan tercatat.</p>
          ) : (
            <div className="space-y-4">
              {reports.map((rep) => (
                <article key={rep.id} className="rounded-2xl border border-[#E4EAF2] p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#526174]">
                    <span className="font-mono font-semibold text-[#182230]">
                      {rep.code} · {rep.reporterName}
                    </span>
                    <span className="font-medium text-[#0F766E]">
                      Status: {rep.status} · Urgensi: {rep.urgency}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#182230]">{rep.category}</h3>
                    <p className="text-xs text-[#526174] mt-0.5">
                      Lokasi: {rep.location} · Kejadian: {rep.incidentDate}
                    </p>
                  </div>
                  <p className="text-sm text-[#182230] leading-relaxed">{rep.description}</p>

                  {rep.bkNotes.length > 0 && (
                    <div className="bg-[#F6F8FB] rounded-xl p-3.5 space-y-2">
                      <p className="text-xs font-semibold text-[#182230]">Catatan Tindak Lanjut BK</p>
                      {rep.bkNotes.map((n) => (
                        <div key={n.id} className="text-xs text-[#526174]">
                          <strong className="text-[#182230]">{n.authorName}:</strong> {n.note}
                          <span className="ml-2 font-mono text-[11px]">{formatIndonesianDate(n.createdAt)}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {isBkView && (
                    <div className="pt-3 border-t border-[#EDF2F7] grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                      <select
                        value={bkStatusMap[rep.id] || rep.status}
                        onChange={(e) => setBkStatusMap((prev) => ({ ...prev, [rep.id]: e.target.value }))}
                        className="sm:col-span-3 px-3 py-2 rounded-xl border border-[#D4DEE9] text-xs bg-white"
                      >
                        <option value="baru">Baru</option>
                        <option value="ditinjau">Ditinjau</option>
                        <option value="pendampingan">Pendampingan</option>
                        <option value="selesai">Selesai</option>
                      </select>
                      <input
                        type="text"
                        value={bkNoteMap[rep.id] || ''}
                        onChange={(e) => setBkNoteMap((prev) => ({ ...prev, [rep.id]: e.target.value }))}
                        placeholder="Tambahkan catatan tindak lanjut rahasia..."
                        className="sm:col-span-7 px-3 py-2 rounded-xl border border-[#D4DEE9] text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => updateReport(rep.id, rep.status)}
                        className="sm:col-span-2 py-2 px-3 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-medium"
                      >
                        Simpan
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
