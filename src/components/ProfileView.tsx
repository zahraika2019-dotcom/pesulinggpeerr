import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Camera, Trash2, Check, X, Lock, Clock } from 'lucide-react';
import { formatIndonesianDate, ROLE_LABELS } from '../constants/assets';
import { apiRequest, readFileAsDataUrl } from '../lib/api';
import type { GenderAvatar, PublicUser } from '../types/pesuling';
import { Avatar } from './Avatar';

interface ProfileViewProps {
  user: PublicUser;
  onUserUpdated: (user: PublicUser) => void;
}

const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_PHOTO_BYTES = 3 * 1024 * 1024;

export function ProfileView({ user, onUserUpdated }: ProfileViewProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [displayName, setDisplayName] = useState(user.displayName);
  const [genderAvatar, setGenderAvatar] = useState<GenderAvatar>(user.genderAvatar);
  const [bio, setBio] = useState(user.bio || '');
  const [agentAvailable, setAgentAvailable] = useState(user.agentAvailable !== false);

  const [pendingPhoto, setPendingPhoto] = useState<{ name: string; dataUrl: string } | null>(null);
  const [photoMsg, setPhotoMsg] = useState('');
  const [photoErr, setPhotoErr] = useState('');
  const [photoBusy, setPhotoBusy] = useState(false);

  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [profileBusy, setProfileBusy] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdMsg, setPwdMsg] = useState('');
  const [pwdErr, setPwdErr] = useState('');
  const [pwdBusy, setPwdBusy] = useState(false);

  async function handleFileSelect(e: ChangeEvent<HTMLInputElement>) {
    setPhotoErr('');
    setPhotoMsg('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      setPhotoErr('Format foto harus JPG, JPEG, PNG, atau WebP.');
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoErr('Ukuran foto maksimal 3 MB.');
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setPendingPhoto({ name: file.name, dataUrl });
    } catch {
      setPhotoErr('Gagal membaca file gambar.');
    }
  }

  async function handleSavePhoto() {
    if (!pendingPhoto) return;
    setPhotoBusy(true);
    setPhotoErr('');
    try {
      const res = await apiRequest<{ user: PublicUser }>('/api/profile/photo', {
        method: 'POST',
        body: JSON.stringify({ filename: pendingPhoto.name, dataUrl: pendingPhoto.dataUrl }),
      });
      onUserUpdated(res.user);
      setPendingPhoto(null);
      setPhotoMsg('Foto profil berhasil disimpan.');
      if (fileRef.current) fileRef.current.value = '';
    } catch (err) {
      setPhotoErr(err instanceof Error ? err.message : 'Gagal menyimpan foto profil.');
    } finally {
      setPhotoBusy(false);
    }
  }

  async function handleDeletePhoto() {
    setPhotoBusy(true);
    setPhotoErr('');
    setPhotoMsg('');
    try {
      const res = await apiRequest<{ user: PublicUser }>('/api/profile/photo', {
        method: 'DELETE',
      });
      onUserUpdated(res.user);
      setPendingPhoto(null);
      setPhotoMsg('Foto profil dihapus. Avatar default digunakan.');
    } catch (err) {
      setPhotoErr(err instanceof Error ? err.message : 'Gagal menghapus foto.');
    } finally {
      setPhotoBusy(false);
    }
  }

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    setProfileBusy(true);
    setProfileErr('');
    setProfileMsg('');
    try {
      const res = await apiRequest<{ user: PublicUser }>('/api/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          displayName,
          genderAvatar,
          bio,
          ...(user.role === 'agen' ? { agentAvailable } : {}),
        }),
      });
      onUserUpdated(res.user);
      setProfileMsg('Perubahan profil tersimpan.');
    } catch (err) {
      setProfileErr(err instanceof Error ? err.message : 'Gagal menyimpan profil.');
    } finally {
      setProfileBusy(false);
    }
  }

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    setPwdErr('');
    setPwdMsg('');
    if (newPassword.length < 6) {
      setPwdErr('Password baru minimal 6 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdErr('Konfirmasi password baru tidak cocok.');
      return;
    }
    setPwdBusy(true);
    try {
      await apiRequest('/api/profile/password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setPwdMsg('Password akun berhasil diperbarui.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPwdErr(err instanceof Error ? err.message : 'Gagal mengubah password.');
    } finally {
      setPwdBusy(false);
    }
  }

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h1 className="text-2xl font-bold text-[#182230]">Profil Pengguna</h1>
        <p className="text-sm text-[#526174] mt-1">
          Atur foto profil, nama tampilan, avatar default, dan keamanan password akunmu.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Foto Profil & Info Akun */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-[#E4EAF2] p-6 space-y-5">
          <div className="flex items-center gap-4">
            {pendingPhoto ? (
              <img
                src={pendingPhoto.dataUrl}
                alt="Preview foto profil baru"
                className="w-24 h-24 rounded-full object-cover object-top border-2 border-[#0D9488]"
              />
            ) : (
              <Avatar src={user.photoUrl} gender={genderAvatar} alt={user.fullName} size="xl" />
            )}
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-[#182230] truncate">{user.displayName}</h2>
              <p className="text-sm text-[#526174] truncate">{user.fullName}</p>
              <p className="text-xs text-[#0F766E] font-medium mt-1">
                {ROLE_LABELS[user.role] || user.role} · {user.classOrPosition}
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-[#EDF2F7]">
            <input
              ref={fileRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handleFileSelect}
              className="hidden"
            />

            {!pendingPhoto ? (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <Camera className="w-4 h-4" />
                  <span>{user.photoUrl ? 'Ganti Foto' : 'Upload Foto'}</span>
                </button>
                {user.photoUrl && (
                  <button
                    type="button"
                    disabled={photoBusy}
                    onClick={handleDeletePhoto}
                    className="px-4 py-2 rounded-xl border border-[#FECDD3] text-[#BE123C] hover:bg-[#FFF1F2] text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Hapus Foto</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="rounded-xl bg-[#F0FDFA] border border-[#99F6E4] p-3 space-y-2.5">
                <p className="text-xs text-[#0F766E] font-medium">
                  Preview foto baru siap disimpan ({pendingPhoto.name}).
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={photoBusy}
                    onClick={handleSavePhoto}
                    className="px-3.5 py-2 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-medium inline-flex items-center gap-1.5"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{photoBusy ? 'Menyimpan...' : 'Simpan Foto'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPendingPhoto(null);
                      if (fileRef.current) fileRef.current.value = '';
                    }}
                    className="px-3.5 py-2 rounded-lg border border-[#CBD5E1] bg-white text-[#526174] text-xs font-medium inline-flex items-center gap-1.5"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Batal</span>
                  </button>
                </div>
              </div>
            )}

            <p className="text-xs text-[#64748B]">
              Mendukung JPG, JPEG, PNG, dan WebP (maks. 3 MB). Jika foto tidak diunggah, avatar 3D default akan ditampilkan.
            </p>
            {photoErr && <p className="text-xs text-[#BE123C]">{photoErr}</p>}
            {photoMsg && <p className="text-xs text-[#0F766E]">{photoMsg}</p>}
          </div>

          <dl className="divide-y divide-[#EDF2F7] text-sm pt-2">
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#526174]">Username</dt>
              <dd className="font-mono text-[#182230]">{user.username}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#526174]">NIS / NIP</dt>
              <dd className="font-mono tabular-nums text-[#182230]">{user.nisNip}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#526174]">Email</dt>
              <dd className="text-[#182230] truncate">{user.email}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#526174]">Peran</dt>
              <dd className="text-[#182230] font-medium">{ROLE_LABELS[user.role]}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#526174]">Kelas / Jabatan</dt>
              <dd className="text-[#182230]">{user.classOrPosition}</dd>
            </div>
          </dl>
        </section>

        {/* Right Forms */}
        <div className="lg:col-span-7 space-y-6">
          <form onSubmit={handleSaveProfile} className="bg-white rounded-2xl border border-[#E4EAF2] p-6 space-y-4">
            <h3 className="text-base font-bold text-[#182230]">Informasi Tampilan</h3>

            <div>
              <label className="block text-sm font-medium text-[#182230] mb-1.5">
                Nama Tampilan
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DEE9] text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>

            <div>
              <span className="block text-sm font-medium text-[#182230] mb-2">
                Avatar 3D Default
              </span>
              <div className="grid grid-cols-2 gap-3">
                {(['female', 'male'] as GenderAvatar[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGenderAvatar(g)}
                    className={`p-3 rounded-xl border flex items-center gap-3 text-left transition-colors ${
                      genderAvatar === g
                        ? 'border-[#0D9488] bg-[#F0FDFA]'
                        : 'border-[#E4EAF2] hover:bg-[#F6F8FB]'
                    }`}
                  >
                    <Avatar gender={g} alt={g === 'male' ? 'Laki-laki' : 'Perempuan'} size="sm" />
                    <div>
                      <div className="text-sm font-medium text-[#182230]">
                        {g === 'male' ? 'Laki-laki' : 'Perempuan'}
                      </div>
                      <div className="text-xs text-[#526174]">Avatar 3D ramah</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#182230] mb-1.5">
                Bio singkat (opsional)
              </label>
              <textarea
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Ceritakan sedikit tentang dirimu atau kesiapanmu membantu teman."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DEE9] text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>

            {user.role === 'agen' && (
              <label className="flex items-center justify-between gap-4 p-3 rounded-xl bg-[#F6F8FB] border border-[#E4EAF2] cursor-pointer">
                <div>
                  <div className="text-sm font-medium text-[#182230]">Status Ketersediaan Agen</div>
                  <div className="text-xs text-[#526174]">
                    Tampilkan dirimu sebagai tersedia untuk menerima teman bercerita.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={agentAvailable}
                  onChange={(e) => setAgentAvailable(e.target.checked)}
                  className="w-5 h-5 rounded text-[#0D9488] focus:ring-[#0D9488]"
                />
              </label>
            )}

            {profileErr && <p className="text-sm text-[#BE123C]">{profileErr}</p>}
            {profileMsg && <p className="text-sm text-[#0F766E]">{profileMsg}</p>}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={profileBusy}
                className="px-5 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-medium disabled:opacity-60"
              >
                {profileBusy ? 'Menyimpan...' : 'Simpan Profil'}
              </button>
            </div>
          </form>

          <form onSubmit={handleChangePassword} className="bg-white rounded-2xl border border-[#E4EAF2] p-6 space-y-4">
            <h3 className="text-base font-bold text-[#182230] flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#0D9488]" />
              <span>Ubah Password</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#526174] mb-1">Password Saat Ini</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#D4DEE9] text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#526174] mb-1">Password Baru</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#D4DEE9] text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#526174] mb-1">Ulangi Password Baru</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#D4DEE9] text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                />
              </div>
            </div>

            {pwdErr && <p className="text-sm text-[#BE123C]">{pwdErr}</p>}
            {pwdMsg && <p className="text-sm text-[#0F766E]">{pwdMsg}</p>}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={pwdBusy}
                className="px-5 py-2.5 rounded-xl bg-[#182230] hover:bg-[#0F172A] text-white text-sm font-medium disabled:opacity-60"
              >
                {pwdBusy ? 'Memperbarui...' : 'Perbarui Password'}
              </button>
            </div>
          </form>

          <section className="bg-white rounded-2xl border border-[#E4EAF2] p-6">
            <h3 className="text-base font-bold text-[#182230] flex items-center gap-2 mb-4">
              <Clock className="w-4 h-4 text-[#0D9488]" />
              <span>Aktivitas Akun Terakhir</span>
            </h3>
            {user.activityLog.length === 0 ? (
              <p className="text-sm text-[#526174]">Belum ada aktivitas tercatat.</p>
            ) : (
              <ul className="divide-y divide-[#EDF2F7] text-sm">
                {user.activityLog.slice(0, 8).map((act) => (
                  <li key={act.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                    <span className="text-[#182230]">{act.text}</span>
                    <span className="text-xs text-[#64748B] font-mono tabular-nums whitespace-nowrap">
                      {formatIndonesianDate(act.timestamp)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
