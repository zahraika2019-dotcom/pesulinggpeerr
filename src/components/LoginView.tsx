import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Lock, ShieldCheck, User, ArrowRight, KeyRound, CheckCircle2 } from 'lucide-react';
import { ASSETS } from '../constants/assets';
import { apiRequest, setAuthToken } from '../lib/api';
import type { BootstrapStatus, GenderAvatar, PublicUser } from '../types/pesuling';
import { AnimatedCharacter, type CharacterReaction } from './AnimatedCharacter';
import { MascotBrand } from './MascotBrand';
import { useMascots } from '../context/MascotContext';
import { playBoingSound, playChimeSound, playStickerSound } from '../lib/soundFx';

const LOGIN_STICKERS = [
  { id: 'star', emoji: '⭐', pos: 'top-4 right-5', msg: 'Halo bintang!' },
  { id: 'heart', emoji: '💖', pos: 'top-16 right-16', msg: 'Salam hangat!' },
  { id: 'rainbow', emoji: '🌈', pos: 'bottom-36 left-5', msg: 'Hari yang cerah!' },
  { id: 'cloud', emoji: '☁️', pos: 'top-5 left-1/2 -translate-x-1/2', msg: 'Ruang aman!' },
];

interface LoginViewProps {
  bootstrapStatus: BootstrapStatus | null;
  onLoginSuccess: (user: PublicUser) => void;
  onSetupComplete: (user: PublicUser) => void;
}

export function LoginView({ bootstrapStatus, onLoginSuccess, onSetupComplete }: LoginViewProps) {
  const { femaleName, maleName } = useMascots();
  const [selectedGender, setSelectedGender] = useState<GenderAvatar>('female');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [reaction, setReaction] = useState<CharacterReaction>('idle');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [stickerPop, setStickerPop] = useState<string | null>(null);
  const [stickerMsg, setStickerMsg] = useState('');

  // Forgot password modal state
  const [showForgot, setShowForgot] = useState(false);
  const [forgotId, setForgotId] = useState('');
  const [forgotNote, setForgotNote] = useState('');
  const [forgotMsg, setForgotMsg] = useState('');

  // First-run admin claim setup
  const [setupAdminPwd, setSetupAdminPwd] = useState('');
  const [setupDemoPwd, setSetupDemoPwd] = useState('');
  const [setupBusy, setSetupBusy] = useState(false);
  const [setupError, setSetupError] = useState('');

  const needsSetup = Boolean(bootstrapStatus?.needsAdminSetup);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest<{ token: string; user: PublicUser }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password, rememberMe }),
      });
      setAuthToken(res.token);
      setReaction('success');
      playChimeSound();
      setTimeout(() => onLoginSuccess(res.user), 300);
    } catch (err) {
      setReaction('error');
      setError(err instanceof Error ? err.message : 'Login gagal. Periksa kembali akun Anda.');
    } finally {
      setLoading(false);
    }
  }

  async function handleFirstRunSetup(e: FormEvent) {
    e.preventDefault();
    setSetupError('');
    if (setupAdminPwd.length < 6) {
      setSetupError('Password administrator minimal 6 karakter.');
      return;
    }
    if (setupDemoPwd && setupDemoPwd.length < 6) {
      setSetupError('Password awal akun sekolah minimal 6 karakter.');
      return;
    }
    setSetupBusy(true);
    try {
      const res = await apiRequest<{ token: string; user: PublicUser }>('/api/bootstrap/claim-admin', {
        method: 'POST',
        body: JSON.stringify({ adminPassword: setupAdminPwd, demoPassword: setupDemoPwd }),
      });
      setAuthToken(res.token);
      setReaction('success');
      onSetupComplete(res.user);
    } catch (err) {
      setSetupError(err instanceof Error ? err.message : 'Gagal menyelesaikan pengaturan awal.');
    } finally {
      setSetupBusy(false);
    }
  }

  async function handleForgotSubmit(e: FormEvent) {
    e.preventDefault();
    setForgotMsg('');
    try {
      const res = await apiRequest<{ message: string }>('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ identifier: forgotId, note: forgotNote }),
      });
      setForgotMsg(res.message);
      setForgotId('');
      setForgotNote('');
    } catch (err) {
      setForgotMsg(err instanceof Error ? err.message : 'Gagal mengirim permintaan.');
    }
  }

  return (
    <div className="min-h-screen pesuling-canvas flex flex-col">
      {/* Clean top bar with male & female mascot icon */}
      <header className="w-full max-w-[1200px] mx-auto px-6 py-5 flex items-center justify-between gap-6">
        <MascotBrand
          appName={bootstrapStatus?.appName || 'PESULING'}
          size="md"
        />
        <div className="text-xs font-medium text-[#475569] bg-white/80 px-3.5 py-1.5 rounded-full border border-white whitespace-nowrap truncate shadow-xs">
          {bootstrapStatus?.schoolName || 'Peer Support Counseling Sekolah'}
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1160px] mx-auto px-6 py-6 sm:py-10 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Stage: Vibrant 3D Multi-color Dual Mascots */}
          <section className="lg:col-span-6 bg-gradient-to-br from-[#FFF1F2] via-[#FEF3C7] to-[#E0F2FE] rounded-3xl border-2 border-white card-3d-violet overflow-hidden flex flex-col justify-between p-6 sm:p-9 relative">
            {LOGIN_STICKERS.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                data-sfx="custom"
                onClick={() => {
                  playStickerSound(st.id);
                  setStickerPop(st.id);
                  setStickerMsg(st.msg);
                  window.setTimeout(() => setStickerPop((c) => (c === st.id ? null : c)), 600);
                }}
                aria-label={st.msg}
                className={`absolute ${st.pos} z-20 w-9 h-9 rounded-full bg-white/95 sticker-3d flex items-center justify-center text-lg cursor-pointer ${
                  stickerPop === st.id
                    ? 'animate-squish-3d'
                    : idx % 2 === 0
                      ? 'animate-float-cloud'
                      : 'animate-sparkle'
                }`}
                style={{ animationDelay: `${idx * 0.4}s` }}
              >
                {st.emoji}
              </button>
            ))}

            <div className="relative z-10">
              <p className="text-xs font-extrabold text-[#DB2777] mb-2">
                Ruang Aman · Ceria · Anti-Bullying · Teman Sebaya
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#182230] leading-tight max-w-md">
                Sekolah lebih hangat saat kita saling mendengar
              </h1>
              <p className="mt-3 text-sm sm:text-[15px] text-[#334155] leading-relaxed max-w-md">
                {bootstrapStatus?.tagline ||
                  'Belajar empati lewat cerita animasi EduStory, berlatih di Bystander Simulator, dan terhubung dengan Agen Peer Support atau Guru BK.'}
              </p>
              {stickerMsg && (
                <p className="mt-2 inline-block px-3 py-1 rounded-full bg-white/95 text-xs font-bold text-[#7C3AED] shadow-sm animate-mood-spring">
                  {stickerMsg} ✨
                </p>
              )}
            </div>

            {/* Interactive 3D Companion Stage */}
            <div className="my-7 flex flex-col items-center relative z-10">
              <div className="w-full flex items-center justify-center gap-4 sm:gap-6">
                <button
                  type="button"
                  data-sfx="custom"
                  onClick={() => {
                    playBoingSound('female');
                    setSelectedGender('female');
                    setReaction('idle');
                  }}
                  className={`group flex flex-col items-center p-3 rounded-3xl transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4899] ${
                    selectedGender === 'female'
                      ? 'bg-white/90 card-3d-pink scale-105'
                      : 'opacity-80 hover:opacity-100 hover:scale-105'
                  }`}
                  aria-label={`Pilih karakter perempuan ${femaleName}`}
                >
                  <AnimatedCharacter
                    gender="female"
                    name={femaleName}
                    reaction={selectedGender === 'female' ? reaction : 'idle'}
                    size={selectedGender === 'female' ? 'md' : 'sm'}
                    showWave={selectedGender === 'female'}
                  />
                  <span className="mt-2 text-xs font-bold text-[#BE123C] whitespace-nowrap">
                    {femaleName} · Perempuan
                  </span>
                </button>

                <button
                  type="button"
                  data-sfx="custom"
                  onClick={() => {
                    playBoingSound('male');
                    setSelectedGender('male');
                    setReaction('idle');
                  }}
                  className={`group flex flex-col items-center p-3 rounded-3xl transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] ${
                    selectedGender === 'male'
                      ? 'bg-white/90 card-3d-sky scale-105'
                      : 'opacity-80 hover:opacity-100 hover:scale-105'
                  }`}
                  aria-label={`Pilih karakter laki-laki ${maleName}`}
                >
                  <AnimatedCharacter
                    gender="male"
                    name={maleName}
                    reaction={selectedGender === 'male' ? reaction : 'idle'}
                    size={selectedGender === 'male' ? 'md' : 'sm'}
                    showWave={selectedGender === 'male'}
                  />
                  <span className="mt-2 text-xs font-bold text-[#0369A1] whitespace-nowrap">
                    {maleName} · Laki-laki
                  </span>
                </button>
              </div>
              <p className="mt-3 text-[11px] font-semibold text-[#475569] bg-white/75 px-3 py-0.5 rounded-full">
                Tekan maskot atau stiker untuk mendengar suara lucunya!
              </p>
            </div>

            {/* Subtle school diorama footer banner */}
            <div className="relative h-28 rounded-2xl overflow-hidden border border-[#E4EAF2]">
              <img
                src={ASSETS.heroCourtyard}
                alt="Lingkungan sekolah yang ramah dan aman"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#182230]/75 via-[#182230]/25 to-transparent flex items-end p-4">
                <p className="text-xs text-white/95 leading-snug">
                  12 cerita animasi EduStory · 15 skenario Bystander Simulator · Layanan Guru BK & Agen
                </p>
              </div>
            </div>
          </section>

          {/* Right Panel: First-Run Admin Setup OR Main Login Form */}
          <section className="lg:col-span-6 bg-white/95 rounded-3xl border-2 border-white card-3d-sky p-6 sm:p-10 flex flex-col justify-center">
            {needsSetup ? (
              <form onSubmit={handleFirstRunSetup} className="space-y-5">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-2 text-xs font-medium text-[#0F766E]">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Pengaturan Awal Sekolah</span>
                  </div>
                  <h2 className="text-2xl font-bold text-[#182230]">
                    Aktifkan Akun Administrator
                  </h2>
                  <p className="text-sm text-[#526174] leading-relaxed">
                    Buat password utama untuk akun <strong className="text-[#182230]">admin</strong>. Langkah ini hanya tampil satu kali sebelum sistem dikunci secara otomatis.
                  </p>
                </div>

                {setupError && (
                  <div className="rounded-xl bg-[#FFF1F2] border border-[#FECDD3] px-4 py-3 text-sm text-[#BE123C]">
                    {setupError}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-[#182230] mb-1.5">
                    Password Utama Admin
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={setupAdminPwd}
                    onChange={(e) => {
                      setSetupAdminPwd(e.target.value);
                      setReaction('typing_pass');
                    }}
                    onBlur={() => setReaction('idle')}
                    placeholder="Minimal 6 karakter"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#D4DEE9] bg-[#FAFBFD] text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#182230] mb-1.5">
                    Password Awal Akun Sekolah (Opsional)
                  </label>
                  <input
                    type="password"
                    value={setupDemoPwd}
                    onChange={(e) => {
                      setSetupDemoPwd(e.target.value);
                      setReaction('typing_pass');
                    }}
                    onBlur={() => setReaction('idle')}
                    placeholder="Kosongkan jika ingin mengatur satu per satu nanti"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#D4DEE9] bg-[#FAFBFD] text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                  />
                  <p className="mt-1.5 text-xs text-[#526174] leading-relaxed">
                    Jika diisi, akun sekolah awal (raka.siswa, dinda.calon, nisa.agen, farhan.agen, budi.gurubk, ratna.gurubk) dapat langsung diuji menggunakan password ini. Semua password disimpan terenkripsi (hash scrypt).
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={setupBusy}
                  className="w-full py-3 px-5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-medium text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <span>{setupBusy ? 'Menyimpan...' : 'Aktifkan & Masuk sebagai Admin'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-5">
                <div className="space-y-1.5">
                  <h2 className="text-2xl sm:text-[28px] font-bold text-[#182230]">
                    Masuk ke PESULING
                  </h2>
                  <p className="text-sm text-[#526174]">
                    Gunakan akun resmi sekolah yang dibuat oleh Administrator. Peran akun akan dikenali secara otomatis.
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl bg-[#FFF1F2] border border-[#FECDD3] px-4 py-3 text-sm text-[#BE123C]"
                  >
                    {error}
                  </div>
                )}

                <div>
                  <label htmlFor="login-id" className="block text-sm font-medium text-[#182230] mb-1.5">
                    Username, NIS, atau Email
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#7B8B9E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="login-id"
                      type="text"
                      required
                      autoComplete="username"
                      value={identifier}
                      onFocus={() => setReaction('typing_user')}
                      onChange={(e) => {
                        setIdentifier(e.target.value);
                        setReaction('typing_user');
                      }}
                      onBlur={() => setReaction('idle')}
                      placeholder="Contoh: raka.siswa atau NIS/email"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D4DEE9] bg-[#FAFBFD] text-sm text-[#182230] placeholder:text-[#8A99AB] focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:border-[#0D9488]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="login-pwd" className="block text-sm font-medium text-[#182230] mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#7B8B9E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="login-pwd"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onFocus={() => setReaction('typing_pass')}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setReaction('typing_pass');
                      }}
                      onBlur={() => setReaction('idle')}
                      placeholder="Masukkan password akun"
                      className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-[#D4DEE9] bg-[#FAFBFD] text-sm text-[#182230] placeholder:text-[#8A99AB] focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:border-[#0D9488]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#64748B] hover:text-[#182230]"
                      aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 text-sm">
                  <label className="inline-flex items-center gap-2 cursor-pointer text-[#526174]">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-[#CBD5E1] text-[#0D9488] focus:ring-[#0D9488]"
                    />
                    <span>Ingat saya</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setShowForgot(true);
                      setForgotMsg('');
                    }}
                    className="text-[#0F766E] hover:underline font-medium whitespace-nowrap"
                  >
                    Lupa password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-5 rounded-2xl btn-3d btn-3d-rainbow font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  <span>{loading ? 'Memeriksa akun...' : 'Masuk'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="pt-4 border-t border-[#EDF2F7] text-xs text-[#526174] leading-relaxed">
                  Belum memiliki akun? Hubungi Administrator atau Guru BK sekolah untuk pendaftaran akun.
                </div>
              </form>
            )}
          </section>
        </div>
      </main>

      {/* Forgot Password Modal */}
      {showForgot && (
        <div
          className="fixed inset-0 z-50 bg-[#182230]/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white rounded-2xl border border-[#E4EAF2] p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-[#182230] flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-[#0D9488]" />
                  <span>Reset Password</span>
                </h3>
                <p className="text-xs text-[#526174] mt-1">
                  Permintaan dikirim ke Administrator sekolah untuk verifikasi aman.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowForgot(false)}
                className="text-sm text-[#526174] hover:text-[#182230]"
              >
                Tutup
              </button>
            </div>

            {forgotMsg ? (
              <div className="rounded-xl bg-[#F0FDFA] border border-[#99F6E4] p-4 text-sm text-[#0F766E] flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{forgotMsg}</span>
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-[#182230] mb-1">
                    Username, NIS, atau Email
                  </label>
                  <input
                    type="text"
                    required
                    value={forgotId}
                    onChange={(e) => setForgotId(e.target.value)}
                    placeholder="Masukkan identitas akunmu"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DEE9] text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#182230] mb-1">
                    Keterangan singkat (opsional)
                  </label>
                  <textarea
                    rows={2}
                    value={forgotNote}
                    onChange={(e) => setForgotNote(e.target.value)}
                    placeholder="Contoh: Kelas VIII A, lupa password setelah libur"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#D4DEE9] text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowForgot(false)}
                    className="px-4 py-2 rounded-xl border border-[#D4DEE9] text-sm font-medium text-[#526174] hover:bg-[#F6F8FB]"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-medium"
                  >
                    Kirim Permintaan
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
