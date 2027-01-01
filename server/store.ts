import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  AppNotification,
  AuditLogEntry,
  BullyingReport,
  EduStory,
  GenderAvatar,
  LearningMaterial,
  MoodEntry,
  PasswordResetRequest,
  PeerConnectRequest,
  PublicUser,
  QuizItem,
  RolePermissionMatrixItem,
  SimulatorAttempt,
  SimulatorScenario,
  StoryProgress,
  UserRole,
  WebsiteSettings,
  WhatsAppContact,
} from '../src/types/pesuling.ts';
import {
  SEED_EDUSTORIES,
  SEED_MATERIALS,
  SEED_NOTIFICATIONS,
  SEED_PEER_CONNECT,
  SEED_QUIZZES,
  SEED_REPORTS,
  SEED_ROLE_MATRIX,
  SEED_SCENARIOS,
  SEED_SETTINGS,
  SEED_WHATSAPP_CONTACTS,
} from './seedData.ts';

export interface StoredUser extends Omit<PublicUser, 'activityLog'> {
  passwordHash: string;
  passwordSalt: string;
  hasPassword: boolean;
  activityLog: { id: string; text: string; timestamp: string }[];
}

export interface SessionRecord {
  tokenHash: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
  rememberMe: boolean;
}

export interface PesulingDatabase {
  adminClaimed: boolean;
  users: StoredUser[];
  sessions: SessionRecord[];
  edustories: EduStory[];
  storyProgress: Record<string, Record<string, StoryProgress>>;
  simulatorScenarios: SimulatorScenario[];
  simulatorAttempts: Record<string, SimulatorAttempt[]>;
  materials: LearningMaterial[];
  completedMaterials: Record<string, string[]>;
  quizzes: QuizItem[];
  quizResults: Record<string, Record<string, { score: number; maxScore: number; passed: boolean; completedAt: string }>>;
  whatsappContacts: WhatsAppContact[];
  peerConnectRequests: PeerConnectRequest[];
  reports: BullyingReport[];
  passwordResetRequests: PasswordResetRequest[];
  notifications: AppNotification[];
  auditLogs: AuditLogEntry[];
  settings: WebsiteSettings;
  roleMatrix: RolePermissionMatrixItem[];
  moodLogs?: Record<string, MoodEntry[]>;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
const DB_PATH = path.resolve(DATA_DIR, 'pesuling_db.json');

const IMG_FEMALE = '/src/assets/images/char_female_3d_1798735705205.jpg';
const IMG_MALE = '/src/assets/images/char_male_3d_1798735704230.jpg';

export function hashPassword(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

export function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  if (!salt || !expectedHash) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function createInitialUsers(): StoredUser[] {
  const now = '2026-12-30T08:00:00.000Z';
  const blank = { passwordHash: '', passwordSalt: '', hasPassword: false };
  return [
    {
      id: 'u-admin-1',
      fullName: 'Administrator PESULING',
      displayName: 'Admin PESULING',
      nisNip: 'ADM-001',
      email: 'admin@pesuling.sch.id',
      username: 'admin',
      role: 'admin',
      classOrPosition: 'Super Administrator Sekolah',
      whatsapp: '6281234567890',
      status: 'active',
      genderAvatar: 'female',
      photoUrl: IMG_FEMALE,
      createdAt: now,
      activityLog: [{ id: 'act-a1', text: 'Akun Super Admin disiapkan.', timestamp: now }],
      ...blank,
    },
    {
      id: 'u-bk-1',
      fullName: 'Pak Budi Santoso, S.Pd.',
      displayName: 'Pak Budi',
      nisNip: 'NIP-19850412',
      email: 'budi.bk@pesuling.sch.id',
      username: 'budi.gurubk',
      role: 'guru_bk',
      classOrPosition: 'Koordinator Guru BK',
      whatsapp: '6281234567890',
      status: 'active',
      genderAvatar: 'male',
      photoUrl: IMG_MALE,
      specialty: 'Konseling Remaja & Pencegahan Perundungan',
      officeHours: 'Senin–Jumat, 07.30–14.30 WIB',
      createdAt: now,
      activityLog: [{ id: 'act-bk1', text: 'Terdaftar sebagai Koordinator Guru BK.', timestamp: now }],
      ...blank,
    },
    {
      id: 'u-bk-2',
      fullName: 'Bu Ratna Dewi, M.Psi.',
      displayName: 'Bu Ratna',
      nisNip: 'NIP-19890821',
      email: 'ratna.bk@pesuling.sch.id',
      username: 'ratna.gurubk',
      role: 'guru_bk',
      classOrPosition: 'Guru BK Konseling Digital',
      whatsapp: '6281298765432',
      status: 'active',
      genderAvatar: 'female',
      photoUrl: IMG_FEMALE,
      specialty: 'Cyberbullying & Perlindungan Privasi Digital',
      officeHours: 'Senin–Kamis, 08.00–14.00 WIB',
      createdAt: now,
      activityLog: [{ id: 'act-bk2', text: 'Terdaftar sebagai Guru BK.', timestamp: now }],
      ...blank,
    },
    {
      id: 'u-agen-1',
      fullName: 'Nisa Rahmawati',
      displayName: 'Nisa',
      nisNip: '20261012',
      email: 'nisa@pesuling.sch.id',
      username: 'nisa.agen',
      role: 'agen',
      classOrPosition: 'Kelas XI IPA 2',
      whatsapp: '628135550101',
      status: 'active',
      genderAvatar: 'female',
      photoUrl: IMG_FEMALE,
      agentAvailable: true,
      bio: 'Siap mendengarkan dengan tenang dan menemani mencari bantuan aman.',
      createdAt: now,
      activityLog: [{ id: 'act-ag1', text: 'Lulus pelatihan Peer Support Academy.', timestamp: now }],
      ...blank,
    },
    {
      id: 'u-agen-2',
      fullName: 'Farhan Pratama',
      displayName: 'Farhan',
      nisNip: '20261019',
      email: 'farhan@pesuling.sch.id',
      username: 'farhan.agen',
      role: 'agen',
      classOrPosition: 'Kelas XI IPS 1',
      whatsapp: '628135550202',
      status: 'active',
      genderAvatar: 'male',
      photoUrl: IMG_MALE,
      agentAvailable: true,
      bio: 'Mendukung teman sebaya agar tetap nyaman dan berani bersuara dengan aman.',
      createdAt: now,
      activityLog: [{ id: 'act-ag2', text: 'Lulus pelatihan Peer Support Academy.', timestamp: now }],
      ...blank,
    },
    {
      id: 'u-calon-1',
      fullName: 'Dinda Larasati',
      displayName: 'Dinda',
      nisNip: '20262044',
      email: 'dinda@pesuling.sch.id',
      username: 'dinda.calon',
      role: 'calon_agen',
      classOrPosition: 'Kelas X MIPA 1',
      status: 'active',
      genderAvatar: 'female',
      photoUrl: IMG_FEMALE,
      createdAt: now,
      activityLog: [{ id: 'act-c1', text: 'Bergabung dalam program Calon Agen Peer Support.', timestamp: now }],
      ...blank,
    },
    {
      id: 'u-siswa-1',
      fullName: 'Raka Mahendra',
      displayName: 'Raka',
      nisNip: '20263001',
      email: 'raka@pesuling.sch.id',
      username: 'raka.siswa',
      role: 'siswa',
      classOrPosition: 'Kelas VIII A',
      status: 'active',
      genderAvatar: 'male',
      photoUrl: IMG_MALE,
      createdAt: now,
      activityLog: [{ id: 'act-s1', text: 'Akun siswa aktif.', timestamp: now }],
      ...blank,
    },
    {
      id: 'u-siswa-2',
      fullName: 'Alya Putri',
      displayName: 'Alya',
      nisNip: '20263002',
      email: 'alya@pesuling.sch.id',
      username: 'alya.siswa',
      role: 'siswa',
      classOrPosition: 'Kelas IX B',
      status: 'active',
      genderAvatar: 'female',
      photoUrl: IMG_FEMALE,
      createdAt: now,
      activityLog: [{ id: 'act-s2', text: 'Akun siswa aktif.', timestamp: now }],
      ...blank,
    },
  ];
}

function createInitialDatabase(): PesulingDatabase {
  const now = '2026-12-30T08:00:00.000Z';
  return {
    adminClaimed: false,
    users: createInitialUsers(),
    sessions: [],
    edustories: structuredClone(SEED_EDUSTORIES),
    storyProgress: {
      'u-siswa-1': {
        'story-1': {
          storyId: 'story-1',
          watchedSeconds: 120,
          completed: false,
          lastWatchedAt: '2026-12-29T10:15:00.000Z',
        },
        'story-2': {
          storyId: 'story-2',
          watchedSeconds: 225,
          completed: true,
          quizScore: 100,
          quizPassed: true,
          lastWatchedAt: '2026-12-28T11:30:00.000Z',
        },
      },
    },
    simulatorScenarios: structuredClone(SEED_SCENARIOS),
    simulatorAttempts: {
      'u-siswa-1': [
        {
          id: 'att-seed-1',
          scenarioId: 'sim-1',
          scenarioTitle: 'Ejekan Bentuk Tubuh di Jam Istirahat',
          level: 1,
          firstChoiceId: 'C',
          firstChoiceQuality: 'best',
          followUpChoiceId: 'F1',
          score: 100,
          maxScore: 100,
          badgeEarned: 'Bystander Aman',
          completedAt: '2026-12-29T09:00:00.000Z',
        },
      ],
    },
    materials: structuredClone(SEED_MATERIALS),
    completedMaterials: {
      'u-siswa-1': ['mat-1'],
    },
    quizzes: structuredClone(SEED_QUIZZES),
    quizResults: {},
    whatsappContacts: structuredClone(SEED_WHATSAPP_CONTACTS),
    peerConnectRequests: structuredClone(SEED_PEER_CONNECT),
    reports: structuredClone(SEED_REPORTS),
    passwordResetRequests: [],
    notifications: structuredClone(SEED_NOTIFICATIONS),
    auditLogs: [
      {
        id: 'audit-init',
        actorId: 'system',
        actorName: 'Sistem PESULING',
        actorRole: 'admin',
        action: 'Inisialisasi Data',
        target: 'Platform PESULING',
        category: 'settings',
        details: 'Memuat 12 cerita EduStory, 15 skenario Bystander Simulator, materi, kuis, dan kontak resmi.',
        createdAt: now,
      },
    ],
    settings: structuredClone(SEED_SETTINGS),
    roleMatrix: structuredClone(SEED_ROLE_MATRIX),
  };
}

let cachedDb: PesulingDatabase | null = null;

export function ensureDirectories() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export function loadDb(): PesulingDatabase {
  if (cachedDb) return cachedDb;
  ensureDirectories();
  if (fs.existsSync(DB_PATH)) {
    try {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as PesulingDatabase;
      if (!parsed.moodLogs) parsed.moodLogs = {};
      cachedDb = parsed;
      return parsed;
    } catch {
      const fresh = createInitialDatabase();
      saveDb(fresh);
      return fresh;
    }
  }
  const fresh = createInitialDatabase();
  saveDb(fresh);
  return fresh;
}

export function saveDb(db: PesulingDatabase) {
  ensureDirectories();
  cachedDb = db;
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmpPath, DB_PATH);
}

export function toPublicUser(user: StoredUser): PublicUser {
  const { passwordHash: _h, passwordSalt: _s, hasPassword: _p, ...rest } = user;
  return rest;
}

export function appendAudit(
  db: PesulingDatabase,
  actor: Pick<StoredUser, 'id' | 'fullName' | 'role'>,
  category: AuditLogEntry['category'],
  action: string,
  target: string,
  details: string,
) {
  db.auditLogs.unshift({
    id: `aud-${crypto.randomUUID().slice(0, 8)}`,
    actorId: actor.id,
    actorName: actor.fullName,
    actorRole: actor.role,
    category,
    action,
    target,
    details,
    createdAt: new Date().toISOString(),
  });
  if (db.auditLogs.length > 500) {
    db.auditLogs = db.auditLogs.slice(0, 500);
  }
}

export function appendUserActivity(user: StoredUser, text: string) {
  user.activityLog.unshift({
    id: `act-${crypto.randomUUID().slice(0, 8)}`,
    text,
    timestamp: new Date().toISOString(),
  });
  if (user.activityLog.length > 40) {
    user.activityLog = user.activityLog.slice(0, 40);
  }
}

export function isValidRole(role: string): role is UserRole {
  return ['siswa', 'calon_agen', 'agen', 'guru_bk', 'admin'].includes(role);
}

export function isValidGender(gender: string): gender is GenderAvatar {
  return gender === 'female' || gender === 'male';
}

export function sanitizePhone(phone: string): string {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('62')) return digits;
  return `62${digits}`;
}

export function sanitizeSafeUrl(url?: string): string | undefined {
  if (!url || typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  ) {
    return trimmed;
  }
  return undefined;
}
