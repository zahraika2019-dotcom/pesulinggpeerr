import { useCallback, useEffect, useState } from 'react';
import {
  Home,
  PlayCircle,
  Compass,
  BookOpen,
  ClipboardCheck,
  Users,
  ShieldAlert,
  UserCircle,
  LogOut,
  Menu,
  X,
  LayoutDashboard,
  UserCog,
  ShieldCheck,
  Layers,
  Video,
  FileText,
  BarChart3,
  Settings,
  ScrollText,
  MessageCircle,
  GraduationCap,
  Download,
  FileArchive,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  installGlobal3DSoundListener,
  isSoundEnabled,
  playNavSound,
  setSoundEnabled,
} from './lib/soundFx';
import { Avatar } from './components/Avatar';
import { MascotBrand } from './components/MascotBrand';
import { MascotProvider } from './context/MascotContext';
import { AdminDashboard, type AdminSection } from './components/AdminDashboard';
import { EduStoryView } from './components/EduStoryView';
import { LearningAndQuizzesView } from './components/LearningAndQuizzesView';
import { LoginView } from './components/LoginView';
import { ProfileView } from './components/ProfileView';
import { SimulatorView } from './components/SimulatorView';
import { StudentDashboard } from './components/StudentDashboard';
import { SupportCenterView } from './components/SupportCenterView';
import { ROLE_LABELS } from './constants/assets';
import { apiRequest, getAuthToken, setAuthToken } from './lib/api';
import type {
  AppNotification,
  BootstrapStatus,
  BullyingReport,
  EduStory,
  LearningMaterial,
  PeerConnectRequest,
  PublicUser,
  QuizItem,
  SimulatorAttempt,
  SimulatorScenario,
  StoryProgress,
  StudentDashboardSummary,
  WebsiteSettings,
  WhatsAppContact,
} from './types/pesuling';

interface AppDataPayload {
  settings: WebsiteSettings;
  user: PublicUser;
  edustories: EduStory[];
  simulatorScenarios: SimulatorScenario[];
  materials: LearningMaterial[];
  quizzes: QuizItem[];
  whatsappContacts: WhatsAppContact[];
  notifications: AppNotification[];
  visibleAgents: {
    id: string;
    fullName: string;
    classOrPosition: string;
    photoUrl?: string;
    genderAvatar: 'male' | 'female';
    agentAvailable: boolean;
    bio: string;
  }[];
  peerConnectRequests: PeerConnectRequest[];
  reports: BullyingReport[];
  studentSummary: StudentDashboardSummary;
}

const ADMIN_NAV_ITEMS: { id: AdminSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'users', label: 'Manajemen Pengguna', icon: UserCog },
  { id: 'roles', label: 'Manajemen Peran', icon: ShieldCheck },
  { id: 'content', label: 'Content Management', icon: Layers },
  { id: 'videos', label: 'Manajemen Video', icon: Video },
  { id: 'materials', label: 'Manajemen Materi', icon: FileText },
  { id: 'quizzes', label: 'Manajemen Kuis', icon: ClipboardCheck },
  { id: 'simulator', label: 'Manajemen Simulator', icon: Compass },
  { id: 'agents', label: 'Manajemen Agen', icon: Users },
  { id: 'guru_bk', label: 'Manajemen Guru BK', icon: GraduationCap },
  { id: 'whatsapp', label: 'Kontak WhatsApp', icon: MessageCircle },
  { id: 'reports', label: 'Reporting Center', icon: ShieldAlert },
  { id: 'bk_response', label: 'BK Response', icon: ShieldCheck },
  { id: 'program', label: 'Program Dashboard', icon: BarChart3 },
  { id: 'settings', label: 'Pengaturan Website', icon: Settings },
  { id: 'audit', label: 'Audit Log', icon: ScrollText },
];

export default function App() {
  const [booting, setBooting] = useState(true);
  const [bootstrapStatus, setBootstrapStatus] = useState<BootstrapStatus | null>(null);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [appData, setAppData] = useState<AppDataPayload | null>(null);
  const [adminOverview, setAdminOverview] = useState<any>(null);

  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [adminSection, setAdminSection] = useState<AdminSection>('overview');
  const [openStoryId, setOpenStoryId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sfxOn, setSfxOn] = useState<boolean>(() => isSoundEnabled());

  useEffect(() => {
    return installGlobal3DSoundListener();
  }, []);

  function toggleSfx() {
    const next = !sfxOn;
    setSfxOn(next);
    setSoundEnabled(next);
  }

  const loadAuthenticatedData = useCallback(async (role: PublicUser['role']) => {
    const data = await apiRequest<AppDataPayload>('/api/app/bootstrap');
    setAppData(data);
    setUser(data.user);
    setBootstrapStatus((prev) =>
      prev
        ? {
            ...prev,
            appName: data.settings.appName,
            schoolName: data.settings.schoolName,
            tagline: data.settings.tagline,
            mascotFemaleUrl: data.settings.mascotFemaleUrl,
            mascotMaleUrl: data.settings.mascotMaleUrl,
            mascotFemaleName: data.settings.mascotFemaleName,
            mascotMaleName: data.settings.mascotMaleName,
            siteIconUrl: data.settings.siteIconUrl,
          }
        : prev,
    );
    if (role === 'admin' || role === 'guru_bk') {
      try {
        const ov = await apiRequest('/api/admin/overview');
        setAdminOverview(ov);
      } catch {
        // non-blocking
      }
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    async function init() {
      try {
        const bs = await apiRequest<BootstrapStatus>('/api/bootstrap/status');
        if (!mounted) return;
        setBootstrapStatus(bs);
        try {
          const me = await apiRequest<{ user: PublicUser }>('/api/auth/me');
          if (!mounted) return;
          setUser(me.user);
          await loadAuthenticatedData(me.user.role);
          setActiveTab(
            me.user.role === 'admin'
              ? 'admin'
              : me.user.role === 'guru_bk'
                ? 'bk_response'
                : 'dashboard',
          );
        } catch {
          // not logged in yet
        }
      } finally {
        if (mounted) setBooting(false);
      }
    }
    init();
    return () => {
      mounted = false;
    };
  }, [loadAuthenticatedData]);

  async function handleLoginSuccess(loggedUser: PublicUser) {
    setUser(loggedUser);
    await loadAuthenticatedData(loggedUser.role);
    setActiveTab(
      loggedUser.role === 'admin'
        ? 'admin'
        : loggedUser.role === 'guru_bk'
          ? 'bk_response'
          : 'dashboard',
    );
    setAdminSection('overview');
  }

  async function handleSetupComplete(adminUser: PublicUser) {
    setBootstrapStatus((prev) => (prev ? { ...prev, needsAdminSetup: false } : prev));
    await handleLoginSuccess(adminUser);
  }

  async function handleLogout() {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setAuthToken(null);
    setUser(null);
    setAppData(null);
    setAdminOverview(null);
    setMobileMenuOpen(false);
    setActiveTab('dashboard');
  }

  async function refreshAll() {
    if (!user) return;
    await loadAuthenticatedData(user.role);
  }

  if (booting) {
    return (
      <div className="min-h-screen bg-[#F6F8FB] flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="font-display text-2xl font-bold text-[#0F766E]">PESULING</div>
          <p className="text-sm text-[#526174]">Memuat ruang aman sekolah...</p>
        </div>
      </div>
    );
  }

  if (!user || !appData) {
    return (
      <MascotProvider
        mascotFemaleUrl={bootstrapStatus?.mascotFemaleUrl}
        mascotMaleUrl={bootstrapStatus?.mascotMaleUrl}
        mascotFemaleName={bootstrapStatus?.mascotFemaleName}
        mascotMaleName={bootstrapStatus?.mascotMaleName}
        siteIconUrl={bootstrapStatus?.siteIconUrl}
      >
        <LoginView
          bootstrapStatus={bootstrapStatus}
          onLoginSuccess={handleLoginSuccess}
          onSetupComplete={handleSetupComplete}
        />
      </MascotProvider>
    );
  }

  const isAdmin = user.role === 'admin';
  const isBk = user.role === 'guru_bk';

  const memberNav = [
    { id: 'dashboard', label: 'Beranda', icon: Home, activeClass: 'btn-3d btn-3d-blue text-white', iconColor: 'text-[#0284C7]' },
    { id: 'edustory', label: 'EduStory', icon: PlayCircle, activeClass: 'btn-3d btn-3d-pink text-white', iconColor: 'text-[#E11D48]' },
    { id: 'simulator', label: 'Simulator', icon: Compass, activeClass: 'btn-3d btn-3d-violet text-white', iconColor: 'text-[#7C3AED]' },
    { id: 'materials', label: 'Materi', icon: BookOpen, activeClass: 'btn-3d btn-3d-amber text-[#451A03]', iconColor: 'text-[#D97706]' },
    { id: 'quizzes', label: 'Kuis', icon: ClipboardCheck, activeClass: 'btn-3d btn-3d-teal text-white', iconColor: 'text-[#0D9488]' },
    { id: 'peer_connect', label: 'Peer Connect', icon: Users, activeClass: 'btn-3d btn-3d-blue text-white', iconColor: 'text-[#4F46E5]' },
    { id: 'reporting', label: 'Reporting Center', icon: ShieldAlert, activeClass: 'btn-3d btn-3d-pink text-white', iconColor: 'text-[#E11D48]' },
    ...(isBk ? [{ id: 'bk_response', label: 'BK Response', icon: ShieldCheck, activeClass: 'btn-3d btn-3d-blue text-white', iconColor: 'text-[#0284C7]' }] : []),
    ...(isAdmin ? [{ id: 'admin', label: 'Admin Console', icon: LayoutDashboard, activeClass: 'btn-3d btn-3d-violet text-white', iconColor: 'text-[#7C3AED]' }] : []),
    { id: 'profile', label: 'Profil Saya', icon: UserCircle, activeClass: 'btn-3d btn-3d-amber text-[#451A03]', iconColor: 'text-[#EA580C]' },
  ];

  function selectNav(id: string) {
    setActiveTab(id);
    if (id !== 'edustory') setOpenStoryId(null);
    setMobileMenuOpen(false);
  }

  function selectAdminMenu(sec: AdminSection) {
    setActiveTab('admin');
    setAdminSection(sec);
    setMobileMenuOpen(false);
    if (sec === 'reports' || sec === 'bk_response') {
      apiRequest('/api/reports/sensitive').then((res) => {
        setAppData((prev) => (prev ? { ...prev, reports: res.reports } : prev));
      }).catch(() => {});
    }
  }

  async function handleAdminExport(url: string, filename: string) {
    try {
      const token = getAuthToken();
      const headers: Record<string, string> = { 'X-Requested-With': 'PESULING' };
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const res = await fetch(url, { headers, credentials: 'include' });
      if (!res.ok) return;
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    } catch {
      // ignore failed download
    }
  }

  function handleStoryProgressUpdate(storyId: string, progress: StoryProgress) {
    setAppData((prev) => {
      if (!prev) return prev;
      const nextMap = { ...prev.studentSummary.storyProgressMap, [storyId]: progress };
      return {
        ...prev,
        studentSummary: {
          ...prev.studentSummary,
          storyProgressMap: nextMap,
          completedStories: Object.values(nextMap).filter((p) => p.completed).length,
        },
      };
    });
  }

  function handleStoryViewsUpdate(storyId: string, views: number) {
    setAppData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        edustories: prev.edustories.map((s) => (s.id === storyId ? { ...s, views } : s)),
      };
    });
  }

  function handleAttemptSaved(
    attempt: SimulatorAttempt,
    badges: { id: string; title: string; description: string; earnedAt: string }[],
  ) {
    setAppData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        studentSummary: {
          ...prev.studentSummary,
          simulatorAttempts: [attempt, ...prev.studentSummary.simulatorAttempts],
          badges,
        },
      };
    });
  }

  return (
    <MascotProvider
      mascotFemaleUrl={appData.settings.mascotFemaleUrl}
      mascotMaleUrl={appData.settings.mascotMaleUrl}
      mascotFemaleName={appData.settings.mascotFemaleName}
      mascotMaleName={appData.settings.mascotMaleName}
      siteIconUrl={appData.settings.siteIconUrl}
      homeAnimationUrl={appData.settings.homeAnimationUrl}
      homeAnimationType={appData.settings.homeAnimationType}
      homeAnimationLabel={appData.settings.homeAnimationLabel}
    >
    <div className="min-h-screen pesuling-canvas flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-white/95 backdrop-blur-sm border-r border-[#E4EAF2] sticky top-0 h-screen">
        <div className="px-4 py-4 border-b border-[#EDF2F7] bg-gradient-to-r from-[#FFF1F2]/60 via-[#FEF3C7]/45 to-[#E0F2FE]/60">
          <MascotBrand
            appName={appData.settings.appName}
            subtitle={appData.settings.schoolName}
            size="sm"
            onClick={() => selectNav(isAdmin ? 'admin' : isBk ? 'bk_response' : 'dashboard')}
          />
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {isAdmin && activeTab === 'admin' ? (
            <>
              <button
                type="button"
                onClick={() => selectNav('dashboard')}
                className="w-full px-3 py-2 rounded-xl text-xs font-medium text-[#0F766E] hover:bg-[#F0FDFA] text-left mb-2"
              >
                ← Lihat Tampilan Siswa
              </button>
              {ADMIN_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = adminSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectAdminMenu(item.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#F0FDFA] text-[#0F766E]'
                        : 'text-[#526174] hover:bg-[#F6F8FB] hover:text-[#182230]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </>
          ) : (
            memberNav.map((item, idx) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-sfx="custom"
                  onClick={() => {
                    playNavSound(idx);
                    selectNav(item.id);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? `${item.activeClass}`
                      : 'text-[#475569] hover:bg-gradient-to-r hover:from-[#F0F9FF] hover:to-[#FFF1F2] hover:text-[#182230] hover:translate-x-1'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'animate-bouncy-hop' : item.iconColor}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })
          )}
        </nav>

        <div className="p-4 border-t border-[#EDF2F7] space-y-3">
          <button
            type="button"
            onClick={() => selectNav('profile')}
            className="w-full flex items-center gap-2.5 text-left p-1.5 rounded-xl hover:bg-[#F6F8FB]"
          >
            <Avatar src={user.photoUrl} gender={user.genderAvatar} alt={user.fullName} size="sm" />
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#182230] truncate">{user.displayName}</p>
              <p className="text-[11px] text-[#526174] truncate">{ROLE_LABELS[user.role]}</p>
            </div>
          </button>
          {isAdmin && (
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => handleAdminExport('/api/export/vscode-zip', 'pesuling-vscode.zip')}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[#0D9488] text-xs font-medium text-white hover:bg-[#0F766E] transition-colors whitespace-nowrap"
              >
                <FileArchive className="w-3.5 h-3.5" />
                <span>Project VS Code (.zip)</span>
              </button>
              <button
                type="button"
                onClick={() => handleAdminExport('/api/export/html', 'pesuling.html')}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[#F0FDFA] border border-[#99F6E4] text-xs font-medium text-[#0F766E] hover:bg-[#CCFBF1] transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>HTML Mandiri (.html)</span>
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-[#E4EAF2] text-xs font-medium text-[#526174] hover:text-[#BE123C] hover:border-[#FECDD3] hover:bg-[#FFF1F2]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#182230]/40" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col shadow-xl">
            <div className="px-4 py-4 border-b border-[#EDF2F7] flex items-center justify-between bg-gradient-to-r from-[#FFF1F2]/70 via-[#FEF3C7]/50 to-[#E0F2FE]/70">
              <MascotBrand appName={appData.settings.appName} size="sm" />
              <button type="button" onClick={() => setMobileMenuOpen(false)} className="p-1 text-[#526174]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
              {memberNav.map((item, idx) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-sfx="custom"
                    onClick={() => {
                      playNavSound(idx);
                      selectNav(item.id);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-bold ${
                      active ? item.activeClass : 'text-[#526174]'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? '' : item.iconColor}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
              {isAdmin && (
                <div className="pt-3 mt-3 border-t border-[#EDF2F7] space-y-1">
                  <p className="px-3 text-xs font-semibold text-[#182230] mb-1">Menu Admin</p>
                  {ADMIN_NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => selectAdminMenu(item.id)}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium ${
                          activeTab === 'admin' && adminSection === item.id
                            ? 'bg-[#F0FDFA] text-[#0F766E]'
                            : 'text-[#526174]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </nav>
            <div className="p-4 border-t border-[#EDF2F7]">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-2.5 rounded-xl border border-[#FECDD3] text-[#BE123C] text-sm font-medium"
              >
                Keluar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b-2 border-[#E0E7FF] px-4 sm:px-8 py-3 flex items-center justify-between gap-4 shadow-[0_6px_22px_-16px_rgba(124,58,237,0.35)]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl btn-3d btn-3d-soft border border-[#E4EAF2] text-[#182230]"
              aria-label="Buka menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-display text-sm sm:text-base font-extrabold bg-gradient-to-r from-[#0284C7] via-[#7C3AED] to-[#EC4899] bg-clip-text text-transparent truncate">
              {activeTab === 'admin'
                ? ADMIN_NAV_ITEMS.find((i) => i.id === adminSection)?.label || 'Admin Console'
                : memberNav.find((i) => i.id === activeTab)?.label || 'PESULING'}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              data-sfx="custom"
              onClick={toggleSfx}
              title={sfxOn ? 'Matikan suara tombol' : 'Aktifkan suara tombol'}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap btn-3d ${
                sfxOn ? 'btn-3d-teal' : 'btn-3d-soft border border-[#CBD5E1] text-[#64748B]'
              }`}
            >
              {sfxOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{sfxOn ? 'Suara Aktif' : 'Senyap'}</span>
            </button>
            {isAdmin && activeTab !== 'admin' && (
              <button
                type="button"
                onClick={() => selectAdminMenu('overview')}
                className="px-3 py-1.5 rounded-xl btn-3d btn-3d-violet text-xs font-bold whitespace-nowrap"
              >
                Admin Console
              </button>
            )}
            <button
              type="button"
              onClick={() => selectNav('profile')}
              className="flex items-center gap-2 whitespace-nowrap cursor-pointer hover:scale-105 transition-transform"
            >
              <Avatar src={user.photoUrl} gender={user.genderAvatar} alt={user.fullName} size="xs" />
              <span className="hidden sm:inline text-xs font-bold text-[#182230]">{user.displayName}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-6 sm:py-8">
          {activeTab === 'dashboard' && (
            <StudentDashboard
              user={user}
              settings={appData.settings}
              stories={appData.edustories.filter((s) => s.status === 'published' && s.active)}
              scenarios={appData.simulatorScenarios.filter((s) => s.status === 'published')}
              materials={appData.materials.filter((m) => m.status === 'published')}
              quizzes={appData.quizzes.filter((q) => q.status === 'published')}
              whatsappContacts={appData.whatsappContacts}
              notifications={appData.notifications}
              agents={appData.visibleAgents}
              summary={appData.studentSummary}
              onOpenStory={(id) => {
                setOpenStoryId(id);
                setActiveTab('edustory');
              }}
              onNavigate={selectNav}
              onMoodSaved={(moodLogs) =>
                setAppData((prev) =>
                  prev
                    ? { ...prev, studentSummary: { ...prev.studentSummary, moodLogs } }
                    : prev,
                )
              }
              onUserUpdated={(updated) => {
                setUser(updated);
                setAppData((prev) => (prev ? { ...prev, user: updated } : prev));
              }}
            />
          )}

          {activeTab === 'edustory' && (
            <EduStoryView
              stories={appData.edustories.filter((s) => isAdmin || (s.status === 'published' && s.active))}
              progressMap={appData.studentSummary.storyProgressMap}
              initialStoryId={openStoryId}
              onProgressUpdate={handleStoryProgressUpdate}
              onStoryViewsUpdate={handleStoryViewsUpdate}
              isAdmin={isAdmin}
              onNavigateAdminVideo={() => selectAdminMenu('videos')}
            />
          )}

          {activeTab === 'simulator' && (
            <SimulatorView
              scenarios={appData.simulatorScenarios.filter((s) => isAdmin || s.status === 'published')}
              attempts={appData.studentSummary.simulatorAttempts}
              badges={appData.studentSummary.badges}
              onAttemptSaved={handleAttemptSaved}
            />
          )}

          {(activeTab === 'materials' || activeTab === 'quizzes') && (
            <LearningAndQuizzesView
              mode={activeTab}
              materials={appData.materials.filter((m) => isAdmin || m.status === 'published')}
              completedMaterials={appData.studentSummary.completedMaterials}
              quizzes={appData.quizzes.filter((q) => isAdmin || q.status === 'published')}
              quizScores={appData.studentSummary.quizScores}
              onMaterialsToggled={(completed) =>
                setAppData((prev) =>
                  prev
                    ? { ...prev, studentSummary: { ...prev.studentSummary, completedMaterials: completed } }
                    : prev,
                )
              }
              onQuizCompleted={(quizId, result) =>
                setAppData((prev) =>
                  prev
                    ? {
                        ...prev,
                        studentSummary: {
                          ...prev.studentSummary,
                          quizScores: { ...prev.studentSummary.quizScores, [quizId]: result },
                        },
                      }
                    : prev,
                )
              }
            />
          )}

          {(activeTab === 'peer_connect' || activeTab === 'reporting' || activeTab === 'bk_response') && (
            <SupportCenterView
              mode={activeTab}
              user={user}
              settings={appData.settings}
              agents={appData.visibleAgents}
              whatsappContacts={appData.whatsappContacts}
              peerConnectRequests={appData.peerConnectRequests}
              reports={appData.reports}
              onRefresh={refreshAll}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              user={user}
              onUserUpdated={(updated) => {
                setUser(updated);
                setAppData((prev) => (prev ? { ...prev, user: updated } : prev));
              }}
            />
          )}

          {activeTab === 'admin' && isAdmin && (
            <AdminDashboard
              section={adminSection}
              onSelectSection={selectAdminMenu}
              currentUser={user}
              overview={adminOverview}
              stories={appData.edustories}
              materials={appData.materials}
              quizzes={appData.quizzes}
              scenarios={appData.simulatorScenarios}
              whatsappContacts={appData.whatsappContacts}
              peerConnectRequests={appData.peerConnectRequests}
              reports={appData.reports}
              agents={appData.visibleAgents}
              onRefresh={refreshAll}
            />
          )}
        </main>
      </div>
    </div>
    </MascotProvider>
  );
}
