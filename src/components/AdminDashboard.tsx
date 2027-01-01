import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Plus,
  Trash2,
  KeyRound,
  Download,
  Upload,
  ExternalLink,
  CheckCircle2,
  ImagePlus,
  RotateCcw,
} from 'lucide-react';
import { buildWhatsAppUrl, formatIndonesianDate, ROLE_LABELS } from '../constants/assets';
import { useMascots } from '../context/MascotContext';
import { apiRequest, readFileAsDataUrl, readFileAsText } from '../lib/api';
import type {
  AuditLogEntry,
  BullyingReport,
  EduStory,
  LearningMaterial,
  PasswordResetRequest,
  PeerConnectRequest,
  PublicUser,
  QuizItem,
  RolePermissionMatrixItem,
  SimulatorScenario,
  UserRole,
  WebsiteSettings,
  WhatsAppContact,
} from '../types/pesuling';
import { AdminContentManager, type ContentSubTab } from './AdminContentManager';
import { Avatar } from './Avatar';
import { SupportCenterView } from './SupportCenterView';

export type AdminSection =
  | 'overview'
  | 'users'
  | 'roles'
  | 'content'
  | 'videos'
  | 'materials'
  | 'quizzes'
  | 'simulator'
  | 'agents'
  | 'guru_bk'
  | 'whatsapp'
  | 'reports'
  | 'bk_response'
  | 'program'
  | 'settings'
  | 'audit';

interface AdminOverviewPayload {
  stats: {
    totalUsers: number;
    activeUsers: number;
    roleCounts: Record<string, number>;
    totalStories: number;
    storiesWithVideo: number;
    totalViews: number;
    totalScenarios: number;
    totalAttempts: number;
    avgSimScore: number;
    totalReports: number;
    reportsByStatus: Record<string, number>;
    reportsByCategory: Record<string, number>;
    pendingPeerConnect: number;
    pendingResets: number;
  };
  studentStoryProgress: {
    userId: string;
    fullName: string;
    role: string;
    classOrPosition: string;
    completedStories: number;
    totalStories: number;
    simulatorCount: number;
    avgScore: number;
  }[];
  users?: PublicUser[];
  roleMatrix: RolePermissionMatrixItem[];
  auditLogs: AuditLogEntry[];
  resetRequests: PasswordResetRequest[];
  settings: WebsiteSettings;
}

interface AdminDashboardProps {
  section: AdminSection;
  onSelectSection: (section: AdminSection) => void;
  currentUser: PublicUser;
  overview: AdminOverviewPayload | null;
  stories: EduStory[];
  materials: LearningMaterial[];
  quizzes: QuizItem[];
  scenarios: SimulatorScenario[];
  whatsappContacts: WhatsAppContact[];
  peerConnectRequests: PeerConnectRequest[];
  reports: BullyingReport[];
  agents: { id: string; fullName: string; classOrPosition: string; photoUrl?: string; genderAvatar: 'male' | 'female'; agentAvailable: boolean; bio: string }[];
  onRefresh: () => void;
}

export function AdminDashboard({
  section,
  onSelectSection,
  currentUser,
  overview,
  stories,
  materials,
  quizzes,
  scenarios,
  whatsappContacts,
  peerConnectRequests,
  reports,
  agents,
  onRefresh,
}: AdminDashboardProps) {
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  // User Management
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [showAddUser, setShowAddUser] = useState(false);
  const [uForm, setUForm] = useState({
    fullName: '',
    nisNip: '',
    email: '',
    username: '',
    password: '',
    classOrPosition: '',
    role: 'siswa' as UserRole,
    whatsapp: '',
    genderAvatar: 'female' as 'male' | 'female',
    status: 'active' as 'active' | 'inactive',
  });
  const [resetTarget, setResetTarget] = useState<PublicUser | null>(null);
  const [resetNewPwd, setResetNewPwd] = useState('');

  // WhatsApp Form
  const [waForm, setWaForm] = useState({
    roleType: 'guru_bk' as 'guru_bk' | 'agen',
    name: '',
    titleOrClass: '',
    phone: '',
    defaultMessage:
      'Halo, Bapak/Ibu Guru BK. Saya ingin meminta bantuan atau berkonsultasi mengenai suatu permasalahan di sekolah. Apakah saya bisa berbicara dengan Bapak/Ibu?',
    officeHours: '',
    genderAvatar: 'male' as 'male' | 'female',
    isPrimary: false,
  });

  // Settings Form
  const [settingsDraft, setSettingsDraft] = useState<WebsiteSettings | null>(overview?.settings || null);

  const users = overview?.users || [];
  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      const okRole = roleFilter === 'all' || u.role === roleFilter;
      const okQ =
        !q ||
        u.fullName.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.nisNip.toLowerCase().includes(q);
      return okRole && okQ;
    });
  }, [users, userSearch, roleFilter]);

  function flash(msg: string) {
    setError('');
    setNotice(msg);
  }
  function fail(err: unknown) {
    setNotice('');
    setError(err instanceof Error ? err.message : 'Terjadi kesalahan.');
  }

  async function handleCreateUser(e: FormEvent) {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/users', { method: 'POST', body: JSON.stringify(uForm) });
      setUForm({
        fullName: '',
        nisNip: '',
        email: '',
        username: '',
        password: '',
        classOrPosition: '',
        role: 'siswa',
        whatsapp: '',
        genderAvatar: 'female',
        status: 'active',
      });
      setShowAddUser(false);
      flash('Akun pengguna baru berhasil dibuat.');
      onRefresh();
    } catch (err) {
      fail(err);
    }
  }

  async function handleImportCsv(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await readFileAsText(file);
      const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (lines.length < 2) throw new Error('CSV harus memiliki header dan minimal 1 baris data.');
      const headers = lines[0].split(',').map((h) => h.trim());
      const rows = lines.slice(1).map((line) => {
        const cols = line.split(',').map((c) => c.trim());
        const obj: Record<string, string> = {};
        headers.forEach((h, i) => {
          obj[h] = cols[i] || '';
        });
        return obj;
      });
      const res = await apiRequest<{ created: number; skipped: string[] }>('/api/admin/users/import-csv', {
        method: 'POST',
        body: JSON.stringify({ rows }),
      });
      flash(`Impor selesai: ${res.created} akun dibuat, ${res.skipped.length} dilewati.`);
      onRefresh();
    } catch (err) {
      fail(err);
    } finally {
      e.target.value = '';
    }
  }

  function downloadCsvTemplate() {
    const csv = [
      'fullName,nisNip,email,username,password,classOrPosition,role,whatsapp,genderAvatar,status',
      'Bima Saputra,20264011,bima@pesuling.sch.id,bima.siswa,Ganti1234,Kelas VIII C,siswa,,male,active',
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'template_pengguna_pesuling.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleAddWhatsApp(e: FormEvent) {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/whatsapp-contacts', {
        method: 'POST',
        body: JSON.stringify(waForm),
      });
      setWaForm({ ...waForm, name: '', titleOrClass: '', phone: '', officeHours: '' });
      flash('Kontak WhatsApp resmi berhasil ditambahkan.');
      onRefresh();
    } catch (err) {
      fail(err);
    }
  }

  const {
    femaleUrl,
    maleUrl,
    iconUrl,
    femaleName,
    maleName,
    hasCustomFemale,
    hasCustomMale,
    hasCustomIcon,
    homeAnimationUrl,
    homeAnimationType,
    homeAnimationLabel,
    hasCustomHomeAnim,
  } = useMascots();
  const [mascotBusy, setMascotBusy] = useState<'female' | 'male' | 'icon' | 'homeAnim' | null>(null);

  async function handleSaveSettings(e: FormEvent) {
    e.preventDefault();
    const payload = settingsDraft || overview?.settings;
    if (!payload) return;
    try {
      await apiRequest('/api/admin/settings', {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      flash('Pengaturan website berhasil disimpan.');
      onRefresh();
    } catch (err) {
      fail(err);
    }
  }

  async function handleUploadMascot(target: 'female' | 'male' | 'icon', e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      fail(new Error('Ukuran foto maksimal 3 MB.'));
      return;
    }
    setMascotBusy(target);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const res = await apiRequest<{ settings: WebsiteSettings }>('/api/admin/settings/mascot', {
        method: 'POST',
        body: JSON.stringify({ target, filename: file.name, dataUrl }),
      });
      setSettingsDraft(res.settings);
      flash('Foto maskot/ikon berhasil diperbarui dan langsung aktif di halaman login serta seluruh website.');
      onRefresh();
    } catch (err) {
      fail(err);
    } finally {
      setMascotBusy(null);
    }
  }

  async function handleResetMascot(target: 'female' | 'male' | 'icon') {
    setMascotBusy(target);
    try {
      const res = await apiRequest<{ settings: WebsiteSettings }>(`/api/admin/settings/mascot/${target}`, {
        method: 'DELETE',
      });
      setSettingsDraft(res.settings);
      flash('Foto maskot/ikon berhasil dikembalikan ke bawaan.');
      onRefresh();
    } catch (err) {
      fail(err);
    } finally {
      setMascotBusy(null);
    }
  }

  async function handleUploadHomeAnimation(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      fail(new Error('Ukuran animasi maksimal 15 MB.'));
      return;
    }
    setMascotBusy('homeAnim');
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const label = (settingsDraft || overview?.settings)?.homeAnimationLabel || homeAnimationLabel;
      const res = await apiRequest<{ settings: WebsiteSettings }>('/api/admin/settings/home-animation', {
        method: 'POST',
        body: JSON.stringify({ filename: file.name, dataUrl, label }),
      });
      setSettingsDraft(res.settings);
      flash('Animasi karakter beranda default berhasil diperbarui.');
      onRefresh();
    } catch (err) {
      fail(err);
    } finally {
      setMascotBusy(null);
    }
  }

  async function handleResetHomeAnimation() {
    setMascotBusy('homeAnim');
    try {
      const res = await apiRequest<{ settings: WebsiteSettings }>('/api/admin/settings/home-animation', {
        method: 'DELETE',
      });
      setSettingsDraft(res.settings);
      flash('Animasi karakter beranda dikembalikan ke tampilan maskot bawaan.');
      onRefresh();
    } catch (err) {
      fail(err);
    } finally {
      setMascotBusy(null);
    }
  }

  if (!overview) {
    return <div className="text-sm text-[#526174]">Memuat data dashboard admin...</div>;
  }

  const contentTabMap: Partial<Record<AdminSection, ContentSubTab>> = {
    content: 'hub',
    videos: 'videos',
    materials: 'materials',
    quizzes: 'quizzes',
    simulator: 'simulator',
  };

  if (contentTabMap[section]) {
    return (
      <div className="space-y-4 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold text-[#182230]">Content Management</h1>
          <p className="text-sm text-[#526174] mt-1">
            Pusat pengelolaan EduStory, video MP4, materi PDF, kuis, dan skenario Bystander Simulator.
          </p>
        </div>
        <AdminContentManager
          subTab={contentTabMap[section]!}
          stories={stories}
          materials={materials}
          quizzes={quizzes}
          scenarios={scenarios}
          studentProgress={overview.studentStoryProgress}
          onRefresh={onRefresh}
          onSelectSubTab={(sub) =>
            onSelectSection(sub === 'hub' ? 'content' : sub)
          }
        />
      </div>
    );
  }

  if (section === 'reports' || section === 'bk_response') {
    return (
      <SupportCenterView
        mode="bk_response"
        user={currentUser}
        settings={overview.settings}
        agents={agents}
        whatsappContacts={whatsappContacts}
        peerConnectRequests={peerConnectRequests}
        reports={reports}
        onRefresh={onRefresh}
      />
    );
  }

  return (
    <div className="space-y-6 animate-slide-up">
      {notice && (
        <div className="rounded-xl bg-[#F0FDFA] border border-[#99F6E4] px-4 py-3 text-sm text-[#0F766E] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}
      {error && (
        <div className="rounded-xl bg-[#FFF1F2] border border-[#FECDD3] px-4 py-3 text-sm text-[#BE123C]">
          {error}
        </div>
      )}

      {/* 1. OVERVIEW */}
      {section === 'overview' && (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#182230]">Dashboard Overview</h1>
            <p className="text-sm text-[#526174] mt-1">
              Ringkasan menyeluruh program PESULING · {overview.settings.schoolName}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-[#E4EAF2] p-5">
              <p className="text-xs text-[#526174]">Total Pengguna Aktif</p>
              <p className="text-2xl font-bold text-[#182230] tabular-nums mt-1">
                {overview.stats.activeUsers}
                <span className="text-sm font-normal text-[#64748B]"> / {overview.stats.totalUsers}</span>
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E4EAF2] p-5">
              <p className="text-xs text-[#526174]">Tayangan EduStory</p>
              <p className="text-2xl font-bold text-[#182230] tabular-nums mt-1">{overview.stats.totalViews}</p>
              <p className="text-xs text-[#0F766E] mt-1 tabular-nums">{overview.stats.storiesWithVideo}/{overview.stats.totalStories} video MP4</p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E4EAF2] p-5">
              <p className="text-xs text-[#526174]">Rata-rata Skor Simulator</p>
              <p className="text-2xl font-bold text-[#0F766E] tabular-nums mt-1">{overview.stats.avgSimScore}</p>
              <p className="text-xs text-[#526174] mt-1 tabular-nums">{overview.stats.totalAttempts} percobaan</p>
            </div>
            <div className="bg-white rounded-2xl border border-[#E4EAF2] p-5">
              <p className="text-xs text-[#526174]">Laporan & Reset Pending</p>
              <p className="text-2xl font-bold text-[#182230] tabular-nums mt-1">
                {overview.stats.totalReports} · {overview.stats.pendingResets}
              </p>
              <p className="text-xs text-[#526174] mt-1 tabular-nums">{overview.stats.pendingPeerConnect} Peer Connect menunggu</p>
            </div>
          </div>

          {overview.resetRequests.some((r) => r.status === 'pending') && (
            <section className="bg-white rounded-2xl border border-[#FED7AA] p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#182230]">Permintaan Reset Password Masuk</h2>
              {overview.resetRequests
                .filter((r) => r.status === 'pending')
                .map((rr) => (
                  <div key={rr.id} className="flex flex-wrap items-center justify-between gap-2 text-sm border-b last:border-b-0 border-[#EDF2F7] pb-2">
                    <div>
                      <span className="font-mono font-medium text-[#182230]">{rr.identifier}</span>
                      <span className="text-xs text-[#526174] ml-2">{rr.note}</span>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiRequest(`/api/admin/reset-requests/${rr.id}`, { method: 'PATCH' });
                        onRefresh();
                      }}
                      className="text-xs text-[#0F766E] font-medium hover:underline"
                    >
                      Tandai Selesai
                    </button>
                  </div>
                ))}
            </section>
          )}
        </div>
      )}

      {/* 2. MANAJEMEN PENGGUNA */}
      {section === 'users' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-[#182230]">Manajemen Pengguna</h1>
              <p className="text-sm text-[#526174]">Kelola akun seluruh peran, reset password, aktif/nonaktifkan, dan impor massal CSV.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={downloadCsvTemplate}
                className="px-3.5 py-2 rounded-xl border border-[#D4DEE9] bg-white text-xs font-medium text-[#182230] inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Template CSV</span>
              </button>
              <label className="cursor-pointer px-3.5 py-2 rounded-xl border border-[#D4DEE9] bg-white text-xs font-medium text-[#182230] inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                <span>Impor CSV</span>
                <input type="file" accept=".csv,text/csv" className="hidden" onChange={handleImportCsv} />
              </label>
              <button
                type="button"
                onClick={() => setShowAddUser((v) => !v)}
                className="px-4 py-2 rounded-xl bg-[#0D9488] text-white text-xs font-medium inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Pengguna</span>
              </button>
            </div>
          </div>

          {showAddUser && (
            <form onSubmit={handleCreateUser} className="bg-white rounded-2xl border border-[#E4EAF2] p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <input required value={uForm.fullName} onChange={(e) => setUForm({ ...uForm, fullName: e.target.value })} placeholder="Nama lengkap" className="px-3 py-2 rounded-xl border border-[#D4DEE9] text-sm" />
              <input value={uForm.nisNip} onChange={(e) => setUForm({ ...uForm, nisNip: e.target.value })} placeholder="NIS / NIP" className="px-3 py-2 rounded-xl border border-[#D4DEE9] text-sm" />
              <input type="email" required value={uForm.email} onChange={(e) => setUForm({ ...uForm, email: e.target.value })} placeholder="Email" className="px-3 py-2 rounded-xl border border-[#D4DEE9] text-sm" />
              <input required value={uForm.username} onChange={(e) => setUForm({ ...uForm, username: e.target.value })} placeholder="Username" className="px-3 py-2 rounded-xl border border-[#D4DEE9] text-sm" />
              <input type="password" required minLength={6} value={uForm.password} onChange={(e) => setUForm({ ...uForm, password: e.target.value })} placeholder="Password awal (min 6)" className="px-3 py-2 rounded-xl border border-[#D4DEE9] text-sm" />
              <input value={uForm.classOrPosition} onChange={(e) => setUForm({ ...uForm, classOrPosition: e.target.value })} placeholder="Kelas atau Jabatan" className="px-3 py-2 rounded-xl border border-[#D4DEE9] text-sm" />
              <select value={uForm.role} onChange={(e) => setUForm({ ...uForm, role: e.target.value as UserRole })} className="px-3 py-2 rounded-xl border border-[#D4DEE9] text-sm bg-white">
                <option value="siswa">Siswa</option>
                <option value="calon_agen">Calon Agen</option>
                <option value="agen">Agen Peer Support</option>
                <option value="guru_bk">Guru BK</option>
                <option value="admin">Administrator</option>
              </select>
              <input value={uForm.whatsapp} onChange={(e) => setUForm({ ...uForm, whatsapp: e.target.value })} placeholder="Nomor WhatsApp (628...)" className="px-3 py-2 rounded-xl border border-[#D4DEE9] text-sm" />
              <select value={uForm.genderAvatar} onChange={(e) => setUForm({ ...uForm, genderAvatar: e.target.value as 'male' | 'female' })} className="px-3 py-2 rounded-xl border border-[#D4DEE9] text-sm bg-white">
                <option value="female">Avatar Perempuan</option>
                <option value="male">Avatar Laki-laki</option>
              </select>
              <div className="sm:col-span-2 lg:col-span-3 flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddUser(false)} className="px-4 py-2 rounded-xl border border-[#D4DEE9] text-xs font-medium">Batal</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#0D9488] text-white text-xs font-medium">Simpan Akun</button>
              </div>
            </form>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <input type="search" value={userSearch} onChange={(e) => setUserSearch(e.target.value)} placeholder="Cari nama, username, NIS, atau email..." className="px-3.5 py-2 rounded-xl border border-[#D4DEE9] bg-white text-sm w-full sm:w-72" />
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value as 'all' | UserRole)} className="px-3 py-2 rounded-xl border border-[#D4DEE9] bg-white text-sm">
              <option value="all">Semua Peran</option>
              <option value="siswa">Siswa</option>
              <option value="calon_agen">Calon Agen</option>
              <option value="agen">Agen</option>
              <option value="guru_bk">Guru BK</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <section className="bg-white rounded-2xl border border-[#E4EAF2] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#EDF2F7] text-left text-xs text-[#526174] bg-[#FAFBFD]">
                    <th className="py-3 px-4 font-medium">Pengguna</th>
                    <th className="py-3 px-3 font-medium">Username / NIS</th>
                    <th className="py-3 px-3 font-medium">Peran</th>
                    <th className="py-3 px-3 font-medium">Kelas / Jabatan</th>
                    <th className="py-3 px-3 font-medium">Status</th>
                    <th className="py-3 px-4 font-medium text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF2F7]">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-[#FAFBFD]">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <Avatar src={u.photoUrl} gender={u.genderAvatar} alt={u.fullName} size="xs" />
                          <div className="min-w-0">
                            <p className="font-semibold text-[#182230] truncate">{u.fullName}</p>
                            <p className="text-xs text-[#526174] truncate">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono text-xs text-[#182230]">
                        {u.username}<span className="block text-[#64748B]">{u.nisNip}</span>
                      </td>
                      <td className="py-3 px-3">
                        <select
                          value={u.role}
                          onChange={async (e) => {
                            await apiRequest(`/api/admin/users/${u.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ role: e.target.value }),
                            });
                            flash(`Peran ${u.username} diubah.`);
                            onRefresh();
                          }}
                          className="text-xs border border-[#D4DEE9] rounded-lg px-2 py-1 bg-white"
                        >
                          <option value="siswa">Siswa</option>
                          <option value="calon_agen">Calon Agen</option>
                          <option value="agen">Agen</option>
                          <option value="guru_bk">Guru BK</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="py-3 px-3 text-xs text-[#526174]">{u.classOrPosition}</td>
                      <td className="py-3 px-3 text-xs font-medium">
                        <span className={u.status === 'active' ? 'text-[#0F766E]' : 'text-[#BE123C]'}>
                          {u.status === 'active' ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await apiRequest(`/api/admin/users/${u.id}`, {
                                  method: 'PATCH',
                                  body: JSON.stringify({ status: u.status === 'active' ? 'inactive' : 'active' }),
                                });
                                flash(`Status ${u.username} diperbarui.`);
                                onRefresh();
                              } catch (err) {
                                fail(err);
                              }
                            }}
                            className="px-2.5 py-1 rounded-lg border border-[#D4DEE9] text-xs"
                          >
                            {u.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setResetTarget(u);
                              setResetNewPwd('');
                            }}
                            className="p-1.5 rounded-lg border border-[#D4DEE9] text-[#526174] hover:text-[#0F766E]"
                            title="Reset Password"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                          </button>
                          {u.id !== currentUser.id && (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await apiRequest(`/api/admin/users/${u.id}`, { method: 'DELETE' });
                                  flash(`Akun ${u.username} dihapus.`);
                                  onRefresh();
                                } catch (err) {
                                  fail(err);
                                }
                              }}
                              className="p-1.5 rounded-lg text-[#BE123C] hover:bg-[#FFF1F2]"
                              title="Hapus akun"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {resetTarget && (
            <div className="fixed inset-0 z-50 bg-[#182230]/40 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl border border-[#E4EAF2] p-6 max-w-sm w-full space-y-4">
                <h3 className="text-base font-bold text-[#182230]">Reset Password · {resetTarget.username}</h3>
                <input
                  type="password"
                  minLength={6}
                  value={resetNewPwd}
                  onChange={(e) => setResetNewPwd(e.target.value)}
                  placeholder="Password baru minimal 6 karakter"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DEE9] text-sm"
                />
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setResetTarget(null)} className="px-4 py-2 rounded-xl border text-xs">Batal</button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await apiRequest(`/api/admin/users/${resetTarget.id}/reset-password`, {
                          method: 'POST',
                          body: JSON.stringify({ newPassword: resetNewPwd }),
                        });
                        flash(`Password ${resetTarget.username} berhasil direset.`);
                        setResetTarget(null);
                        onRefresh();
                      } catch (err) {
                        fail(err);
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-[#0D9488] text-white text-xs font-medium"
                  >
                    Simpan Password
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. MANAJEMEN PERAN */}
      {section === 'roles' && (
        <div className="space-y-4">
          <h1 className="text-2xl font-bold text-[#182230]">Manajemen Peran & Hak Akses</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {overview.roleMatrix.map((rm) => (
              <article key={rm.role} className="bg-white rounded-2xl border border-[#E4EAF2] p-5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#182230]">{rm.label}</h2>
                  <span className="font-mono text-xs text-[#0F766E] tabular-nums">
                    {overview.stats.roleCounts[rm.role] || 0} akun
                  </span>
                </div>
                <p className="text-xs text-[#526174]">{rm.description}</p>
                <ul className="pt-2 border-t border-[#EDF2F7] space-y-1 text-xs text-[#182230]">
                  {rm.permissions.map((perm, i) => (
                    <li key={i}>• {perm}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* 9. MANAJEMEN AGEN */}
      {section === 'agents' && (
        <div className="space-y-4">
          <h1 className="text-2xl font-bold text-[#182230]">Manajemen Agen & Calon Agen</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {users
              .filter((u) => u.role === 'agen' || u.role === 'calon_agen')
              .map((u) => (
                <article key={u.id} className="bg-white rounded-2xl border border-[#E4EAF2] p-5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar src={u.photoUrl} gender={u.genderAvatar} alt={u.fullName} size="md" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#182230] truncate">{u.fullName}</p>
                      <p className="text-xs text-[#526174]">{ROLE_LABELS[u.role]} · {u.classOrPosition}</p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5 shrink-0">
                    {u.role === 'calon_agen' ? (
                      <button
                        type="button"
                        onClick={async () => {
                          await apiRequest(`/api/admin/users/${u.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ role: 'agen', agentAvailable: true }),
                          });
                          flash(`${u.fullName} diangkat menjadi Agen Peer Support.`);
                          onRefresh();
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#0D9488] text-white text-xs font-medium"
                      >
                        Angkat Jadi Agen
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={async () => {
                          await apiRequest(`/api/admin/users/${u.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ agentAvailable: !u.agentAvailable }),
                          });
                          onRefresh();
                        }}
                        className="px-3 py-1.5 rounded-lg border border-[#D4DEE9] text-xs"
                      >
                        {u.agentAvailable !== false ? 'Set Sibuk' : 'Set Tersedia'}
                      </button>
                    )}
                  </div>
                </article>
              ))}
          </div>
        </div>
      )}

      {/* 10. MANAJEMEN GURU BK */}
      {section === 'guru_bk' && (
        <div className="space-y-4">
          <h1 className="text-2xl font-bold text-[#182230]">Manajemen Guru BK</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {users
              .filter((u) => u.role === 'guru_bk')
              .map((u) => (
                <article key={u.id} className="bg-white rounded-2xl border border-[#E4EAF2] p-5 space-y-2">
                  <div className="flex items-center gap-3">
                    <Avatar src={u.photoUrl} gender={u.genderAvatar} alt={u.fullName} size="md" />
                    <div>
                      <h2 className="text-sm font-bold text-[#182230]">{u.fullName}</h2>
                      <p className="text-xs text-[#526174]">{u.classOrPosition} · {u.nisNip}</p>
                    </div>
                  </div>
                  <p className="text-xs text-[#526174]">Fokus: {u.specialty || 'Konseling Sekolah'}</p>
                  <p className="text-xs text-[#0F766E]">Jadwal: {u.officeHours || 'Jam sekolah'}</p>
                </article>
              ))}
          </div>
        </div>
      )}

      {/* 11. MANAJEMEN KONTAK WHATSAPP */}
      {section === 'whatsapp' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleAddWhatsApp} className="lg:col-span-5 bg-white rounded-2xl border border-[#E4EAF2] p-5 space-y-3">
            <h1 className="text-lg font-bold text-[#182230]">Tambah Kontak WhatsApp Resmi</h1>
            <select value={waForm.roleType} onChange={(e) => setWaForm({ ...waForm, roleType: e.target.value as 'guru_bk' | 'agen' })} className="w-full px-3 py-2 rounded-xl border border-[#D4DEE9] text-sm bg-white">
              <option value="guru_bk">Guru BK</option>
              <option value="agen">Agen Peer Support</option>
            </select>
            <input required value={waForm.name} onChange={(e) => setWaForm({ ...waForm, name: e.target.value })} placeholder="Nama lengkap" className="w-full px-3 py-2 rounded-xl border border-[#D4DEE9] text-sm" />
            <input required value={waForm.titleOrClass} onChange={(e) => setWaForm({ ...waForm, titleOrClass: e.target.value })} placeholder="Jabatan / Kelas" className="w-full px-3 py-2 rounded-xl border border-[#D4DEE9] text-sm" />
            <input required value={waForm.phone} onChange={(e) => setWaForm({ ...waForm, phone: e.target.value })} placeholder="Nomor WA format 62812..." className="w-full px-3 py-2 rounded-xl border border-[#D4DEE9] text-sm font-mono" />
            <input value={waForm.officeHours} onChange={(e) => setWaForm({ ...waForm, officeHours: e.target.value })} placeholder="Jam layanan (opsional)" className="w-full px-3 py-2 rounded-xl border border-[#D4DEE9] text-sm" />
            <textarea rows={3} value={waForm.defaultMessage} onChange={(e) => setWaForm({ ...waForm, defaultMessage: e.target.value })} placeholder="Pesan otomatis WhatsApp" className="w-full px-3 py-2 rounded-xl border border-[#D4DEE9] text-xs" />
            <label className="inline-flex items-center gap-2 text-xs text-[#182230]">
              <input type="checkbox" checked={waForm.isPrimary} onChange={(e) => setWaForm({ ...waForm, isPrimary: e.target.checked })} />
              <span>Jadikan kontak utama</span>
            </label>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#0D9488] text-white text-sm font-medium">Simpan Kontak WhatsApp</button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {whatsappContacts.map((c) => (
              <article key={c.id} className="bg-white rounded-2xl border border-[#E4EAF2] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar src={c.photoUrl} gender={c.genderAvatar} alt={c.name} size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#182230] truncate">
                      {c.name}{c.isPrimary ? ' · Utama' : ''}
                    </p>
                    <p className="text-xs text-[#526174]">
                      {c.roleType === 'guru_bk' ? 'Guru BK' : 'Agen'} · <span className="font-mono">{c.phone}</span> · {c.active ? 'Aktif' : 'Nonaktif'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={buildWhatsAppUrl(c.phone, c.defaultMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1.5 rounded-lg bg-[#F0FDFA] text-[#0F766E] text-xs font-medium inline-flex items-center gap-1"
                  >
                    <span>Uji</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/api/admin/whatsapp-contacts/${c.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ isPrimary: true }),
                      });
                      onRefresh();
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-[#D4DEE9] text-xs"
                  >
                    Utama
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/api/admin/whatsapp-contacts/${c.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ active: !c.active }),
                      });
                      onRefresh();
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-[#D4DEE9] text-xs"
                  >
                    {c.active ? 'Nonaktif' : 'Aktif'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/api/admin/whatsapp-contacts/${c.id}`, { method: 'DELETE' });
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

      {/* 14. PROGRAM DASHBOARD */}
      {section === 'program' && (
        <div className="space-y-6">
          <h1 className="text-2xl font-bold text-[#182230]">Program Dashboard & Statistik</h1>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-white rounded-2xl border border-[#E4EAF2] p-6 space-y-4">
              <h2 className="text-base font-bold text-[#182230]">Distribusi Laporan per Kategori</h2>
              <div className="space-y-3">
                {Object.entries(overview.stats.reportsByCategory).map(([cat, count]) => {
                  const pct = overview.stats.totalReports
                    ? Math.round((count / overview.stats.totalReports) * 100)
                    : 0;
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-[#182230]">{cat}</span>
                        <span className="font-mono tabular-nums text-[#526174]">{count} ({pct}%)</span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-[#EDF2F7] overflow-hidden">
                        <div className="h-full bg-[#0D9488]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
                {Object.keys(overview.stats.reportsByCategory).length === 0 && (
                  <p className="text-sm text-[#526174]">Belum ada laporan masuk.</p>
                )}
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-[#E4EAF2] p-6 space-y-4">
              <h2 className="text-base font-bold text-[#182230]">Top 5 Tayangan EduStory</h2>
              <div className="space-y-3">
                {[...stories]
                  .sort((a, b) => b.views - a.views)
                  .slice(0, 5)
                  .map((s) => {
                    const maxV = Math.max(1, ...stories.map((x) => x.views));
                    return (
                      <div key={s.id} className="space-y-1">
                        <div className="flex justify-between text-xs gap-2">
                          <span className="text-[#182230] truncate">{s.title}</span>
                          <span className="font-mono tabular-nums text-[#526174] shrink-0">{s.views}</span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-[#EDF2F7] overflow-hidden">
                          <div className="h-full bg-[#0284C7]" style={{ width: `${Math.round((s.views / maxV) * 100)}%` }} />
                        </div>
                      </div>
                    );
                  })}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* 15. PENGATURAN WEBSITE */}
      {section === 'settings' && (
        <div className="space-y-6 max-w-4xl">
          {/* Admin-only Custom Mascot & Site Icon Uploader */}
          <section className="bg-white rounded-2xl border border-[#E4EAF2] p-6 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-[#182230]">
                Foto Maskot & Ikon Website (Khusus Admin)
              </h2>
              <p className="text-sm text-[#526174] mt-1">
                Unggah foto sendiri untuk mengganti gambar maskot atau ikon yang tampil di halaman login, header, dashboard, EduStory, dan simulator. Format: JPG, PNG, atau WebP (maks. 3 MB).
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Maskot Perempuan */}
              <div className="rounded-2xl border border-[#FECDD3] bg-gradient-to-br from-[#FFF1F2] to-white p-4 flex flex-col items-center text-center gap-3">
                <img
                  src={femaleUrl}
                  alt="Preview Maskot Perempuan"
                  referrerPolicy="no-referrer"
                  className="w-24 h-24 rounded-full object-cover object-top border-4 border-white shadow-md"
                />
                <div>
                  <p className="text-sm font-bold text-[#BE123C]">Maskot Perempuan ({femaleName})</p>
                  <p className="text-[11px] text-[#526174] mt-0.5">
                    {hasCustomFemale ? 'Menggunakan foto kustom' : 'Menggunakan foto bawaan'}
                  </p>
                </div>
                <div className="w-full space-y-2 mt-auto">
                  <label className="w-full py-2 px-3 rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors">
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>{mascotBusy === 'female' ? 'Mengunggah...' : 'Ganti Foto'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      disabled={mascotBusy !== null}
                      onChange={(e) => handleUploadMascot('female', e)}
                    />
                  </label>
                  {hasCustomFemale && (
                    <button
                      type="button"
                      disabled={mascotBusy !== null}
                      onClick={() => handleResetMascot('female')}
                      className="w-full py-1.5 px-3 rounded-xl border border-[#FECDD3] bg-white text-[#BE123C] text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[#FFF1F2]"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset Default</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Maskot Laki-laki */}
              <div className="rounded-2xl border border-[#BAE6FD] bg-gradient-to-br from-[#F0F9FF] to-white p-4 flex flex-col items-center text-center gap-3">
                <img
                  src={maleUrl}
                  alt="Preview Maskot Laki-laki"
                  referrerPolicy="no-referrer"
                  className="w-24 h-24 rounded-full object-cover object-top border-4 border-white shadow-md"
                />
                <div>
                  <p className="text-sm font-bold text-[#0369A1]">Maskot Laki-laki ({maleName})</p>
                  <p className="text-[11px] text-[#526174] mt-0.5">
                    {hasCustomMale ? 'Menggunakan foto kustom' : 'Menggunakan foto bawaan'}
                  </p>
                </div>
                <div className="w-full space-y-2 mt-auto">
                  <label className="w-full py-2 px-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors">
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>{mascotBusy === 'male' ? 'Mengunggah...' : 'Ganti Foto'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      disabled={mascotBusy !== null}
                      onChange={(e) => handleUploadMascot('male', e)}
                    />
                  </label>
                  {hasCustomMale && (
                    <button
                      type="button"
                      disabled={mascotBusy !== null}
                      onClick={() => handleResetMascot('male')}
                      className="w-full py-1.5 px-3 rounded-xl border border-[#BAE6FD] bg-white text-[#0369A1] text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[#F0F9FF]"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset Default</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Ikon / Logo Utama Website (Opsional) */}
              <div className="rounded-2xl border border-[#DDD6FE] bg-gradient-to-br from-[#F5F3FF] to-white p-4 flex flex-col items-center text-center gap-3">
                {iconUrl ? (
                  <img
                    src={iconUrl}
                    alt="Preview Ikon Utama Website"
                    referrerPolicy="no-referrer"
                    className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-md"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-[#FFE4E6] via-[#FEF3C7] to-[#E0F2FE] border-4 border-white shadow-md flex items-center justify-center">
                    <img
                      src={femaleUrl}
                      alt="Maskot Perempuan"
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full object-cover object-top border-2 border-white"
                    />
                    <img
                      src={maleUrl}
                      alt="Maskot Laki-laki"
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 -ml-3 rounded-full object-cover object-top border-2 border-white"
                    />
                  </div>
                )}
                <div>
                  <p className="text-sm font-bold text-[#6D28D9]">Ikon / Logo Utama</p>
                  <p className="text-[11px] text-[#526174] mt-0.5">
                    {hasCustomIcon ? 'Menggunakan ikon kustom' : 'Default: sepasang maskot'}
                  </p>
                </div>
                <div className="w-full space-y-2 mt-auto">
                  <label className="w-full py-2 px-3 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors">
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>{mascotBusy === 'icon' ? 'Mengunggah...' : 'Ganti Ikon'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      disabled={mascotBusy !== null}
                      onChange={(e) => handleUploadMascot('icon', e)}
                    />
                  </label>
                  {hasCustomIcon && (
                    <button
                      type="button"
                      disabled={mascotBusy !== null}
                      onClick={() => handleResetMascot('icon')}
                      className="w-full py-1.5 px-3 rounded-xl border border-[#DDD6FE] bg-white text-[#6D28D9] text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[#F5F3FF]"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset Default</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Global Default Home Dashboard Animation Slot */}
            <div className="pt-4 border-t border-[#EDF2F7] grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              <div className="sm:col-span-4 rounded-2xl border border-[#FDE68A] bg-gradient-to-br from-[#FEF3C7] via-[#FFF1F2] to-[#E0F2FE] aspect-[4/3] overflow-hidden flex items-center justify-center">
                {homeAnimationUrl ? (
                  homeAnimationType === 'video' ? (
                    <video
                      src={homeAnimationUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      src={homeAnimationUrl}
                      alt={homeAnimationLabel}
                      className="w-full h-full object-cover"
                    />
                  )
                ) : (
                  <div className="flex items-center justify-center gap-2 p-3">
                    <img
                      src={femaleUrl}
                      alt={femaleName}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-full object-cover object-top border-2 border-white shadow-sm animate-char-float"
                    />
                    <img
                      src={maleUrl}
                      alt={maleName}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-full object-cover object-top border-2 border-white shadow-sm animate-char-float"
                      style={{ animationDelay: '0.5s' }}
                    />
                  </div>
                )}
              </div>
              <div className="sm:col-span-8 space-y-2.5">
                <div>
                  <h3 className="text-sm font-bold text-[#182230]">
                    Animasi Karakter Beranda Default
                  </h3>
                  <p className="text-xs text-[#526174] mt-0.5 leading-relaxed">
                    Tampil di halaman Beranda siswa (setiap siswa juga bisa mengganti animasinya sendiri). Mendukung GIF, WebP animasi, PNG, JPG, MP4, atau WebM (maks. 15 MB).
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <label className="py-2 px-4 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{mascotBusy === 'homeAnim' ? 'Mengunggah...' : 'Unggah Animasi Beranda'}</span>
                    <input
                      type="file"
                      accept="image/gif,image/webp,image/png,image/jpeg,video/mp4,video/webm"
                      className="sr-only"
                      disabled={mascotBusy !== null}
                      onChange={handleUploadHomeAnimation}
                    />
                  </label>
                  {hasCustomHomeAnim && (
                    <button
                      type="button"
                      disabled={mascotBusy !== null}
                      onClick={handleResetHomeAnimation}
                      className="py-2 px-3 rounded-xl border border-[#FDE68A] bg-white text-[#B45309] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#FFFBEB]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Default</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>

          <form onSubmit={handleSaveSettings} className="bg-white rounded-2xl border border-[#E4EAF2] p-6 space-y-4">
            <h1 className="text-xl font-bold text-[#182230]">Pengaturan Website</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#526174] mb-1">Nama Aplikasi</label>
                <input
                  value={(settingsDraft || overview.settings).appName}
                  onChange={(e) => setSettingsDraft({ ...(settingsDraft || overview.settings), appName: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#D4DEE9] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#526174] mb-1">Nama Sekolah</label>
                <input
                  value={(settingsDraft || overview.settings).schoolName}
                  onChange={(e) => setSettingsDraft({ ...(settingsDraft || overview.settings), schoolName: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#D4DEE9] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#BE123C] mb-1">Nama Maskot Perempuan</label>
                <input
                  value={(settingsDraft || overview.settings).mascotFemaleName ?? 'Dinda'}
                  onChange={(e) => setSettingsDraft({ ...(settingsDraft || overview.settings), mascotFemaleName: e.target.value })}
                  placeholder="Contoh: Dinda"
                  maxLength={40}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#FECDD3] bg-[#FFF1F2]/40 text-sm focus:outline-none focus:ring-2 focus:ring-[#FB7185]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0369A1] mb-1">Nama Maskot Laki-laki</label>
                <input
                  value={(settingsDraft || overview.settings).mascotMaleName ?? 'Raka'}
                  onChange={(e) => setSettingsDraft({ ...(settingsDraft || overview.settings), mascotMaleName: e.target.value })}
                  placeholder="Contoh: Raka"
                  maxLength={40}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#BAE6FD] bg-[#F0F9FF]/40 text-sm focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#526174] mb-1">Judul Kartu Animasi Beranda</label>
              <input
                value={(settingsDraft || overview.settings).homeAnimationLabel ?? 'Teman Animasi Harian'}
                onChange={(e) => setSettingsDraft({ ...(settingsDraft || overview.settings), homeAnimationLabel: e.target.value })}
                maxLength={60}
                className="w-full px-3.5 py-2 rounded-xl border border-[#D4DEE9] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#526174] mb-1">Tagline</label>
              <input
                value={(settingsDraft || overview.settings).tagline}
                onChange={(e) => setSettingsDraft({ ...(settingsDraft || overview.settings), tagline: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#D4DEE9] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#526174] mb-1">Pesan Selamat Datang Dashboard</label>
              <textarea
                rows={2}
                value={(settingsDraft || overview.settings).welcomeMessage}
                onChange={(e) => setSettingsDraft({ ...(settingsDraft || overview.settings), welcomeMessage: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#D4DEE9] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#526174] mb-1">Pesan Keselamatan & Batas Peran Agen</label>
              <textarea
                rows={2}
                value={(settingsDraft || overview.settings).safetyDisclaimer}
                onChange={(e) => setSettingsDraft({ ...(settingsDraft || overview.settings), safetyDisclaimer: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#D4DEE9] text-sm"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-[#182230]">
              <input
                type="checkbox"
                checked={(settingsDraft || overview.settings).enablePublicResetRequest}
                onChange={(e) => setSettingsDraft({ ...(settingsDraft || overview.settings), enablePublicResetRequest: e.target.checked })}
              />
              <span>Izinkan pengguna mengirim permintaan lupa password dari halaman login</span>
            </label>
            <div className="flex justify-end">
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-medium">
                Simpan Pengaturan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 16. AUDIT LOG */}
      {section === 'audit' && (
        <div className="space-y-4">
          <h1 className="text-2xl font-bold text-[#182230]">Audit Log</h1>
          <p className="text-sm text-[#526174]">
            Catatan aktivitas penting administrator, perubahan akun, konten, unggahan video, serta akses laporan sensitif.
          </p>
          <section className="bg-white rounded-2xl border border-[#E4EAF2] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#EDF2F7] text-left text-xs text-[#526174] bg-[#FAFBFD]">
                    <th className="py-3 px-4 font-medium">Waktu</th>
                    <th className="py-3 px-3 font-medium">Pelaku</th>
                    <th className="py-3 px-3 font-medium">Aksi</th>
                    <th className="py-3 px-3 font-medium">Target</th>
                    <th className="py-3 px-4 font-medium">Detail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF2F7]">
                  {overview.auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-2.5 px-4 font-mono text-xs text-[#526174] tabular-nums whitespace-nowrap">
                        {formatIndonesianDate(log.createdAt)}
                      </td>
                      <td className="py-2.5 px-3 text-xs font-medium text-[#182230] whitespace-nowrap">
                        {log.actorName} ({ROLE_LABELS[log.actorRole]})
                      </td>
                      <td className="py-2.5 px-3 text-xs text-[#0F766E] font-medium whitespace-nowrap">{log.action}</td>
                      <td className="py-2.5 px-3 text-xs text-[#182230]">{log.target}</td>
                      <td className="py-2.5 px-4 text-xs text-[#526174]">{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
