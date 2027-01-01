import { GoogleGenAI } from '@google/genai';
import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  buildUnifiedStoryNarration,
  getNarratorVoice,
  NARRATOR_VOICES,
} from './src/constants/voices.ts';
import type {
  BullyingReport,
  EduStory,
  LearningMaterial,
  MoodEntry,
  MoodKey,
  QuizItem,
  SimulatorAttempt,
  SimulatorScenario,
  UserRole,
  WhatsAppContact,
} from './src/types/pesuling.ts';
import {
  appendAudit,
  appendUserActivity,
  ensureDirectories,
  hashPassword,
  hashToken,
  isValidGender,
  isValidRole,
  loadDb,
  sanitizePhone,
  sanitizeSafeUrl,
  saveDb,
  toPublicUser,
  UPLOADS_DIR,
  verifyPassword,
  type StoredUser,
} from './server/store.ts';

dotenv.config();
ensureDirectories();

const PORT = Number(process.env.PORT || 3000);
const COOKIE_NAME = 'pesuling_session';
const TTS_DIR = path.resolve(UPLOADS_DIR, 'tts');

// Dedicated Gemini audio client (v1beta required for gemini-3.8-flash-lite-tts)
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});
const inFlightTts = new Map<string, Promise<string>>();

async function synthesizeAndCacheWav(cacheKey: string, text: string, voiceId?: string): Promise<string> {
  if (!fs.existsSync(TTS_DIR)) {
    fs.mkdirSync(TTS_DIR, { recursive: true });
  }
  const safeHash = crypto.createHash('sha256').update(cacheKey).digest('hex').slice(0, 28);
  const filePath = path.resolve(TTS_DIR, `tts-${safeHash}.wav`);
  if (!filePath.startsWith(TTS_DIR + path.sep)) {
    throw new Error('Lokasi file audio tidak valid.');
  }
  if (fs.existsSync(filePath) && fs.statSync(filePath).size > 100) {
    return filePath;
  }
  const existing = inFlightTts.get(safeHash);
  if (existing) return existing;

  const task = (async () => {
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) {
      const err = new Error('Layanan suara narasi belum tersedia di server (GEMINI_API_KEY belum diatur).');
      (err as Error & { statusCode?: number }).statusCode = 503;
      throw err;
    }

    const voice = getNarratorVoice(voiceId);
    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text: text.trim().slice(0, 5500),
          annotations: [
            {
              type: 'speech_metadata',
              style: voice.stylePrompt,
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: 'id-ID',
            voice: voice.geminiVoice,
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      throw new Error('Model suara tidak mengembalikan audio. Silakan coba lagi.');
    }
    const wavBuffer = Buffer.from(audio.data, 'base64');
    fs.writeFileSync(filePath, wavBuffer);
    return filePath;
  })();

  inFlightTts.set(safeHash, task);
  try {
    return await task;
  } finally {
    inFlightTts.delete(safeHash);
  }
}

function sendWavWithRange(req: Request, res: Response, filePath: string) {
  const stat = fs.statSync(filePath);
  res.setHeader('Content-Type', 'audio/wav');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Cache-Control', 'private, max-age=86400');

  const range = req.headers.range;
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (match) {
      const start = match[1] ? parseInt(match[1], 10) : 0;
      const end = match[2] ? Math.min(parseInt(match[2], 10), stat.size - 1) : stat.size - 1;
      if (start >= stat.size || start > end) {
        return res.status(416).setHeader('Content-Range', `bytes */${stat.size}`).end();
      }
      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
      res.setHeader('Content-Length', String(end - start + 1));
      fs.createReadStream(filePath, { start, end }).pipe(res);
      return;
    }
  }
  res.setHeader('Content-Length', String(stat.size));
  fs.createReadStream(filePath).pipe(res);
}

interface AuthRequest extends Request {
  user?: StoredUser;
  tokenHash?: string;
  usedCookie?: boolean;
}

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.pdf': 'application/pdf',
  '.vtt': 'text/vtt; charset=utf-8',
  '.srt': 'text/plain; charset=utf-8',
};

const UPLOAD_RULES: Record<string, { allowedExt: string[]; maxBytes: number }> = {
  photo: { allowedExt: ['.jpg', '.jpeg', '.png', '.webp'], maxBytes: 3 * 1024 * 1024 },
  homeAnimation: { allowedExt: ['.gif', '.webp', '.png', '.jpg', '.jpeg', '.mp4', '.webm'], maxBytes: 15 * 1024 * 1024 },
  thumbnail: { allowedExt: ['.jpg', '.jpeg', '.png', '.webp'], maxBytes: 4 * 1024 * 1024 },
  video: { allowedExt: ['.mp4', '.webm'], maxBytes: 45 * 1024 * 1024 },
  pdf: { allowedExt: ['.pdf'], maxBytes: 15 * 1024 * 1024 },
  subtitle: { allowedExt: ['.vtt', '.srt'], maxBytes: 512 * 1024 },
};

function parseCookies(header?: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    try {
      out[k] = decodeURIComponent(v);
    } catch {
      out[k] = v;
    }
  }
  return out;
}

function getEnvAdminPasscode(): string {
  return (process.env.PESULING_ADMIN_PASSCODE || '').trim();
}

function setSessionCookie(res: Response, token: string, maxAgeSeconds: number) {
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=${maxAgeSeconds}`,
  );
}

function clearSessionCookie(res: Response) {
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0`,
  );
}

function isOriginSafe(req: Request): boolean {
  const xrw = req.headers['x-requested-with'];
  if (xrw === 'PESULING') return true;
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host;
    const host = (req.headers['x-forwarded-host'] as string) || req.headers.host || '';
    return originHost === host;
  } catch {
    return false;
  }
}

function createSession(res: Response, userId: string, rememberMe: boolean): string {
  const db = loadDb();
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const ttlMs = rememberMe ? 14 * 24 * 60 * 60 * 1000 : 12 * 60 * 60 * 1000;
  const now = Date.now();
  db.sessions = db.sessions.filter((s) => new Date(s.expiresAt).getTime() > now);
  db.sessions.push({
    tokenHash,
    userId,
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + ttlMs).toISOString(),
    rememberMe,
  });
  saveDb(db);
  if (rememberMe) {
    setSessionCookie(res, rawToken, Math.floor(ttlMs / 1000));
  }
  return rawToken;
}

function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  const db = loadDb();
  let rawToken = '';
  let usedCookie = false;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    rawToken = authHeader.slice(7).trim();
  } else {
    const cookies = parseCookies(req.headers.cookie);
    if (cookies[COOKIE_NAME]) {
      rawToken = cookies[COOKIE_NAME];
      usedCookie = true;
    }
  }

  if (!rawToken) {
    return res.status(401).json({ error: 'Silakan login terlebih dahulu.' });
  }

  if (usedCookie && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && !isOriginSafe(req)) {
    return res.status(403).json({ error: 'Permintaan tidak valid.' });
  }

  const tokenHash = hashToken(rawToken);
  const session = db.sessions.find((s) => s.tokenHash === tokenHash);
  if (!session || new Date(session.expiresAt).getTime() <= Date.now()) {
    return res.status(401).json({ error: 'Sesi login telah berakhir. Silakan masuk kembali.' });
  }

  const user = db.users.find((u) => u.id === session.userId);
  if (!user || user.status !== 'active') {
    db.sessions = db.sessions.filter((s) => s.userId !== session.userId);
    saveDb(db);
    return res.status(403).json({ error: 'Akun Anda sedang dinonaktifkan oleh administrator.' });
  }

  req.user = user;
  req.tokenHash = tokenHash;
  req.usedCookie = usedCookie;
  next();
}

function requireRoles(...roles: UserRole[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Anda tidak memiliki hak akses untuk fitur ini.' });
    }
    next();
  };
}

function saveBase64Upload(kind: keyof typeof UPLOAD_RULES, originalName: string, dataUrlOrBase64: string): { url: string; filename: string } {
  const rule = UPLOAD_RULES[kind];
  const ext = path.extname(originalName || '').toLowerCase();
  if (!rule.allowedExt.includes(ext)) {
    throw new Error(`Format file tidak didukung. Gunakan: ${rule.allowedExt.join(', ')}`);
  }

  let base64Body = dataUrlOrBase64;
  const commaIdx = dataUrlOrBase64.indexOf(',');
  if (commaIdx !== -1 && dataUrlOrBase64.startsWith('data:')) {
    base64Body = dataUrlOrBase64.slice(commaIdx + 1);
  }

  const buffer = Buffer.from(base64Body, 'base64');
  if (buffer.length === 0) {
    throw new Error('File kosong atau tidak dapat dibaca.');
  }
  if (buffer.length > rule.maxBytes) {
    const mb = Math.round(rule.maxBytes / (1024 * 1024));
    throw new Error(`Ukuran file melebihi batas maksimal ${mb} MB.`);
  }

  const storedName = `${kind}-${crypto.randomUUID()}${ext}`;
  const resolved = path.resolve(UPLOADS_DIR, storedName);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    throw new Error('Lokasi file tidak valid.');
  }
  fs.writeFileSync(resolved, buffer);
  return { url: `/uploads/${storedName}`, filename: storedName };
}

function deleteUploadIfLocal(url?: string) {
  if (!url || !url.startsWith('/uploads/')) return;
  const safeBase = path.basename(url);
  const resolved = path.resolve(UPLOADS_DIR, safeBase);
  if (resolved.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(resolved)) {
    try {
      fs.unlinkSync(resolved);
    } catch {
      // ignore missing file cleanup error
    }
  }
}

function computeBadges(db: ReturnType<typeof loadDb>, userId: string) {
  const attempts = db.simulatorAttempts[userId] || [];
  const progress = db.storyProgress[userId] || {};
  const completedStoryCount = Object.values(progress).filter((p) => p.completed).length;
  const badges: { id: string; title: string; description: string; earnedAt: string }[] = [];

  if (completedStoryCount >= 1) {
    badges.push({ id: 'b-story-1', title: 'Pendengar Empatis', description: 'Menyelesaikan cerita EduStory pertama.', earnedAt: '2026-12-28T11:30:00.000Z' });
  }
  if (completedStoryCount >= 4) {
    badges.push({ id: 'b-story-4', title: 'Penjelajah EduStory', description: 'Menyelesaikan 4 atau lebih cerita animasi anti-bullying.', earnedAt: new Date().toISOString() });
  }
  if (attempts.some((a) => a.score >= 85)) {
    badges.push({ id: 'b-sim-safe', title: 'Bystander Aman', description: 'Mengambil keputusan empatik & aman dengan skor ≥ 85.', earnedAt: attempts[0]?.completedAt || new Date().toISOString() });
  }
  if (new Set(attempts.map((a) => a.level)).size >= 2) {
    badges.push({ id: 'b-sim-lvl', title: 'Penjaga Ruang Aman', description: 'Menyelesaikan skenario simulator di beberapa tingkat kesulitan.', earnedAt: new Date().toISOString() });
  }
  if (attempts.some((a) => a.level === 3 && a.score >= 80)) {
    badges.push({ id: 'b-sim-l3', title: 'Pelindung Digital & Krisis', description: 'Lulus skenario Level 3 Lanjutan dengan skor tinggi.', earnedAt: new Date().toISOString() });
  }
  if (completedStoryCount >= 12 && attempts.length >= 10) {
    badges.push({ id: 'b-hero', title: 'Teladan Peer Support', description: 'Menuntaskan seluruh EduStory dan latihan aktif Bystander Simulator.', earnedAt: new Date().toISOString() });
  }
  return badges;
}

function srtToVtt(raw: string): string {
  if (raw.trim().startsWith('WEBVTT')) return raw;
  const converted = raw
    .replace(/\r\n/g, '\n')
    .replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2');
  return `WEBVTT\n\n${converted.trim()}\n`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '60mb' }));

  // Serve uploaded files securely with HTTP Range support for MP4 streaming
  app.get('/uploads/:filename', (req: Request, res: Response) => {
    const rawName = String(req.params.filename || '');
    const safeName = path.basename(rawName);
    const resolved = path.resolve(UPLOADS_DIR, safeName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      return res.status(404).send('File tidak ditemukan.');
    }
    const ext = path.extname(safeName).toLowerCase();
    const mime = MIME_BY_EXT[ext] || 'application/octet-stream';
    const stat = fs.statSync(resolved);
    res.setHeader('Content-Type', mime);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Accept-Ranges', 'bytes');

    const range = req.headers.range;
    if (range && (ext === '.mp4' || ext === '.webm')) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (match) {
        const start = match[1] ? parseInt(match[1], 10) : 0;
        const end = match[2] ? Math.min(parseInt(match[2], 10), stat.size - 1) : stat.size - 1;
        if (start >= stat.size || start > end) {
          return res.status(416).setHeader('Content-Range', `bytes */${stat.size}`).end();
        }
        res.status(206);
        res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
        res.setHeader('Content-Length', String(end - start + 1));
        fs.createReadStream(resolved, { start, end }).pipe(res);
        return;
      }
    }
    res.setHeader('Content-Length', String(stat.size));
    fs.createReadStream(resolved).pipe(res);
  });

  // Serve standalone HTML export as a downloadable file (Admin only)
  app.get('/api/export/html', authenticate, requireRoles('admin'), (_req: AuthRequest, res: Response) => {
    const publicDir = path.resolve(process.cwd(), 'public');
    const htmlPath = path.resolve(publicDir, 'pesuling-standalone.html');
    if (!htmlPath.startsWith(publicDir + path.sep) || !fs.existsSync(htmlPath)) {
      return res.status(404).send('File HTML tidak ditemukan.');
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="pesuling.html"');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(htmlPath);
  });

  // Serve full VS Code project archive (Admin only; excludes .env, data/, uploads/, node_modules/)
  app.get('/api/export/vscode-zip', authenticate, requireRoles('admin'), (_req: AuthRequest, res: Response) => {
    const publicDir = path.resolve(process.cwd(), 'public');
    const zipPath = path.resolve(publicDir, 'pesuling-vscode.zip');
    if (!zipPath.startsWith(publicDir + path.sep) || !fs.existsSync(zipPath)) {
      return res.status(404).send('Arsip project VS Code tidak ditemukan.');
    }
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="pesuling-vscode.zip"');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(zipPath);
  });

  // -------- NATURAL INDONESIAN STORYTELLING TTS (1 UNIFIED NARRATION) --------
  app.get('/api/tts/voices', (_req: Request, res: Response) => {
    res.json({
      voices: NARRATOR_VOICES.map(({ id, label, shortRole, gender, accentBg, accentBorder, accentText, chipColor }) => ({
        id,
        label,
        shortRole,
        gender,
        accentBg,
        accentBorder,
        accentText,
        chipColor,
      })),
    });
  });

  app.get('/api/tts/preview', authenticate, async (req: AuthRequest, res: Response) => {
    try {
      const voice = getNarratorVoice(String(req.query.voice || 'kak_ceria'));
      const cacheKey = `preview|v1|${voice.id}|${voice.previewText}`;
      const wavPath = await synthesizeAndCacheWav(cacheKey, voice.previewText, voice.id);
      sendWavWithRange(req, res, wavPath);
    } catch (err) {
      const status = (err as { statusCode?: number }).statusCode || 502;
      const msg = err instanceof Error ? err.message : 'Gagal membuat contoh suara.';
      res.status(status).json({ error: msg });
    }
  });

  app.get('/api/tts/story/:id', authenticate, async (req: AuthRequest, res: Response) => {
    try {
      const db = loadDb();
      const story = db.edustories.find((s) => s.id === req.params.id);
      if (!story) {
        return res.status(404).json({ error: 'Cerita EduStory tidak ditemukan.' });
      }
      const voice = getNarratorVoice(String(req.query.voice || 'kak_ceria'));
      const unifiedText = buildUnifiedStoryNarration(story);
      const cacheKey = `story|v1|${story.id}|${voice.id}|${unifiedText}`;
      const wavPath = await synthesizeAndCacheWav(cacheKey, unifiedText, voice.id);
      sendWavWithRange(req, res, wavPath);
    } catch (err) {
      const status = (err as { statusCode?: number }).statusCode || 502;
      const msg = err instanceof Error ? err.message : 'Gagal membuat audio narasi cerita.';
      res.status(status).json({ error: msg });
    }
  });

  // -------- BOOTSTRAP / FIRST-RUN ADMIN SETUP --------
  app.get('/api/bootstrap/status', (_req: Request, res: Response) => {
    const db = loadDb();
    const envPasscodeConfigured = getEnvAdminPasscode().length > 0;
    const adminUser = db.users.find((u) => u.role === 'admin');
    const needsAdminSetup = !envPasscodeConfigured && !db.adminClaimed && (!adminUser || !adminUser.hasPassword);
    res.json({
      needsAdminSetup,
      envPasscodeConfigured,
      schoolName: db.settings.schoolName,
      appName: db.settings.appName,
      tagline: db.settings.tagline,
      mascotFemaleUrl: db.settings.mascotFemaleUrl,
      mascotMaleUrl: db.settings.mascotMaleUrl,
      mascotFemaleName: db.settings.mascotFemaleName || 'Dinda',
      mascotMaleName: db.settings.mascotMaleName || 'Raka',
      siteIconUrl: db.settings.siteIconUrl,
    });
  });

  app.post('/api/bootstrap/claim-admin', (req: Request, res: Response) => {
    const db = loadDb();
    const envPasscodeConfigured = getEnvAdminPasscode().length > 0;
    if (envPasscodeConfigured || db.adminClaimed) {
      return res.status(409).json({ error: 'Pengaturan awal admin sudah dikunci.' });
    }
    const adminPassword = String(req.body?.adminPassword || '');
    const demoPassword = String(req.body?.demoPassword || '').trim();
    if (adminPassword.length < 6) {
      return res.status(400).json({ error: 'Password admin minimal 6 karakter.' });
    }
    if (demoPassword && demoPassword.length < 6) {
      return res.status(400).json({ error: 'Password akun sekolah awal minimal 6 karakter.' });
    }

    const adminUser = db.users.find((u) => u.role === 'admin');
    if (adminUser) {
      const { salt, hash } = hashPassword(adminPassword);
      adminUser.passwordSalt = salt;
      adminUser.passwordHash = hash;
      adminUser.hasPassword = true;
      appendUserActivity(adminUser, 'Password awal Super Admin diaktifkan.');
    }

    const userInitialPwd = demoPassword || adminPassword;
    if (demoPassword) {
      for (const u of db.users) {
        if (u.role !== 'admin' && !u.hasPassword) {
          const { salt, hash } = hashPassword(userInitialPwd);
          u.passwordSalt = salt;
          u.passwordHash = hash;
          u.hasPassword = true;
          appendUserActivity(u, 'Password awal disiapkan melalui pengaturan sekolah.');
        }
      }
    }

    db.adminClaimed = true;
    appendAudit(
      db,
      { id: adminUser?.id || 'admin', fullName: adminUser?.fullName || 'Administrator', role: 'admin' },
      'auth',
      'Aktivasi Awal Sistem',
      'Akun Administrator',
      demoPassword
        ? 'Super Admin menetapkan password utama dan password awal akun sekolah.'
        : 'Super Admin menetapkan password utama.',
    );
    saveDb(db);

    const token = adminUser ? createSession(res, adminUser.id, false) : '';
    res.json({
      ok: true,
      token,
      user: adminUser ? toPublicUser(adminUser) : null,
      demoAccountsActivated: Boolean(demoPassword),
    });
  });

  // -------- AUTH --------
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const db = loadDb();
    const identifier = String(req.body?.identifier || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const rememberMe = Boolean(req.body?.rememberMe);

    if (!identifier || !password) {
      return res.status(400).json({ error: 'Masukkan username/NIS/email dan password.' });
    }

    const user = db.users.find(
      (u) =>
        u.username.toLowerCase() === identifier ||
        u.email.toLowerCase() === identifier ||
        u.nisNip.toLowerCase() === identifier,
    );

    if (!user) {
      return res.status(401).json({ error: 'Akun atau password tidak sesuai.' });
    }

    if (user.status !== 'active') {
      return res.status(403).json({ error: 'Akun Anda sedang dinonaktifkan oleh administrator.' });
    }

    let valid = false;
    const envPasscode = getEnvAdminPasscode();
    if (user.role === 'admin' && envPasscode) {
      const a = Buffer.from(password);
      const b = Buffer.from(envPasscode);
      if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
        valid = true;
      }
    }
    if (!valid && user.hasPassword) {
      valid = verifyPassword(password, user.passwordSalt, user.passwordHash);
    }

    if (!valid) {
      if (user.role === 'admin' && !db.adminClaimed && !envPasscode) {
        return res.status(401).json({ error: 'Silakan selesaikan Pengaturan Awal Admin terlebih dahulu.' });
      }
      if (!user.hasPassword) {
        return res.status(401).json({ error: 'Akun ini belum memiliki password aktif. Hubungi admin untuk reset password.' });
      }
      return res.status(401).json({ error: 'Akun atau password tidak sesuai.' });
    }

    user.lastLoginAt = new Date().toISOString();
    appendUserActivity(user, 'Berhasil login ke PESULING.');
    if (user.role === 'admin') {
      appendAudit(db, user, 'auth', 'Login Admin', user.username, 'Masuk ke Dashboard Administrator.');
    }
    saveDb(db);

    const token = createSession(res, user.id, rememberMe);
    res.json({ token, user: toPublicUser(user) });
  });

  app.get('/api/auth/me', authenticate, (req: AuthRequest, res: Response) => {
    res.json({ user: toPublicUser(req.user!) });
  });

  app.post('/api/auth/logout', authenticate, (req: AuthRequest, res: Response) => {
    const db = loadDb();
    if (req.tokenHash) {
      db.sessions = db.sessions.filter((s) => s.tokenHash !== req.tokenHash);
      saveDb(db);
    }
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  app.post('/api/auth/forgot-password', (req: Request, res: Response) => {
    const db = loadDb();
    if (!db.settings.enablePublicResetRequest) {
      return res.status(403).json({ error: 'Pengajuan reset mandiri sedang ditutup. Hubungi admin sekolah.' });
    }
    const identifier = String(req.body?.identifier || '').trim();
    const note = String(req.body?.note || '').trim().slice(0, 300);
    if (!identifier) {
      return res.status(400).json({ error: 'Masukkan username, NIS, atau email Anda.' });
    }
    db.passwordResetRequests.unshift({
      id: `rst-${crypto.randomUUID().slice(0, 8)}`,
      identifier: identifier.slice(0, 120),
      note,
      status: 'pending',
      createdAt: new Date().toISOString(),
    });
    saveDb(db);
    res.json({
      ok: true,
      message: 'Permintaan reset password telah diteruskan ke Administrator sekolah. Demi keamanan, admin akan melakukan verifikasi dan memberikan password sementara.',
    });
  });

  // -------- PUBLIC-ISH AUTHENTICATED SETTINGS & BOOTSTRAP DATA --------
  app.get('/api/app/bootstrap', authenticate, (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const user = req.user!;
    const isAdmin = user.role === 'admin';
    const isBk = user.role === 'guru_bk';

    const edustories = isAdmin
      ? [...db.edustories].sort((a, b) => a.order - b.order)
      : db.edustories.filter((s) => s.status === 'published' && s.active).sort((a, b) => a.order - b.order);

    const simulatorScenarios = isAdmin
      ? [...db.simulatorScenarios].sort((a, b) => a.order - b.order)
      : db.simulatorScenarios.filter((s) => s.status === 'published').sort((a, b) => a.order - b.order);

    const materials = isAdmin
      ? [...db.materials].sort((a, b) => a.order - b.order)
      : db.materials
          .filter((m) => m.status === 'published' && m.audience.includes(user.role))
          .sort((a, b) => a.order - b.order);

    const quizzes = isAdmin ? db.quizzes : db.quizzes.filter((q) => q.status === 'published');

    const whatsappContacts = isAdmin
      ? db.whatsappContacts
      : db.whatsappContacts.filter((c) => c.active);

    const notifications = db.notifications.filter((n) => n.targetRoles.includes(user.role) || isAdmin);

    const storyProgressMap = db.storyProgress[user.id] || {};
    const simulatorAttempts = db.simulatorAttempts[user.id] || [];
    const quizScores = db.quizResults[user.id] || {};
    const completedMaterials = db.completedMaterials[user.id] || [];
    const badges = computeBadges(db, user.id);

    const visibleAgents = db.users
      .filter((u) => u.role === 'agen' && u.status === 'active')
      .map((u) => ({
        id: u.id,
        fullName: u.fullName,
        classOrPosition: u.classOrPosition,
        photoUrl: u.photoUrl,
        genderAvatar: u.genderAvatar,
        agentAvailable: u.agentAvailable !== false,
        bio: u.bio || '',
      }));

    const peerConnectRequests =
      isAdmin || isBk || user.role === 'agen'
        ? db.peerConnectRequests
        : db.peerConnectRequests.filter((r) => r.studentId === user.id);

    const reports = isAdmin || isBk
      ? db.reports
      : db.reports.filter((r) => r.reporterId === user.id);

    res.json({
      settings: db.settings,
      user: toPublicUser(user),
      edustories,
      simulatorScenarios,
      materials,
      quizzes,
      whatsappContacts,
      notifications,
      visibleAgents,
      peerConnectRequests,
      reports,
      studentSummary: {
        completedStories: Object.values(storyProgressMap).filter((p) => p.completed).length,
        totalStories: edustories.filter((s) => s.status === 'published' && s.active).length,
        storyProgressMap,
        simulatorAttempts,
        quizScores,
        completedMaterials,
        badges,
        recentActivity: user.activityLog.slice(0, 10).map((a) => ({ id: a.id, label: a.text, timestamp: a.timestamp })),
        moodLogs: (db.moodLogs?.[user.id] || []).slice(0, 14),
      },
    });
  });

  // -------- STUDENT MOOD CHECK-IN --------
  const ALLOWED_MOODS: Record<MoodKey, { emoji: string; label: string }> = {
    happy: { emoji: '😄', label: 'Senang' },
    excited: { emoji: '🤩', label: 'Semangat' },
    calm: { emoji: '😌', label: 'Tenang' },
    okay: { emoji: '🙂', label: 'Biasa Saja' },
    sad: { emoji: '😢', label: 'Sedih' },
    angry: { emoji: '😠', label: 'Kesal' },
    anxious: { emoji: '😰', label: 'Cemas' },
    confused: { emoji: '🤔', label: 'Bingung' },
  };

  app.post('/api/mood', authenticate, (req: AuthRequest, res: Response) => {
    const moodKey = String(req.body?.mood || '').trim() as MoodKey;
    const note = typeof req.body?.note === 'string' ? req.body.note.trim().slice(0, 180) : undefined;
    const meta = ALLOWED_MOODS[moodKey];
    if (!meta) {
      return res.status(400).json({ error: 'Pilihan suasana hati tidak valid.' });
    }
    const db = loadDb();
    if (!db.moodLogs) db.moodLogs = {};
    const list = db.moodLogs[req.user!.id] || [];
    const entry: MoodEntry = {
      id: `mood-${crypto.randomUUID().slice(0, 8)}`,
      mood: moodKey,
      emoji: meta.emoji,
      label: meta.label,
      note: note || undefined,
      createdAt: new Date().toISOString(),
    };
    list.unshift(entry);
    db.moodLogs[req.user!.id] = list.slice(0, 30);
    saveDb(db);
    res.json({ moodEntry: entry, moodLogs: db.moodLogs[req.user!.id].slice(0, 14) });
  });

  // -------- PERSONAL HOME ANIMATION UPLOAD (GIF/WebP/PNG/JPG/MP4/WebM) --------
  app.post('/api/profile/animation', authenticate, (req: AuthRequest, res: Response) => {
    try {
      const filename = String(req.body?.filename || '').trim();
      const dataUrl = String(req.body?.dataUrl || '');
      if (!filename || !dataUrl) {
        return res.status(400).json({ error: 'File animasi wajib dipilih.' });
      }
      const { url } = saveBase64Upload('homeAnimation', filename, dataUrl);
      const ext = path.extname(filename).toLowerCase();
      const kind: 'image' | 'video' = ext === '.mp4' || ext === '.webm' ? 'video' : 'image';
      const db = loadDb();
      const user = db.users.find((u) => u.id === req.user!.id)!;
      user.customAnimationUrl = url;
      user.customAnimationType = kind;
      appendUserActivity(user, 'Mengganti karakter animasi pribadi di Beranda.');
      saveDb(db);
      res.json({ user: toPublicUser(user), url, type: kind });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal mengunggah animasi.' });
    }
  });

  app.delete('/api/profile/animation', authenticate, (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const user = db.users.find((u) => u.id === req.user!.id)!;
    delete user.customAnimationUrl;
    delete user.customAnimationType;
    saveDb(db);
    res.json({ user: toPublicUser(user) });
  });

  // -------- PROFILE --------
  app.patch('/api/profile', authenticate, (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const user = db.users.find((u) => u.id === req.user!.id)!;
    const { displayName, genderAvatar, bio, agentAvailable } = req.body || {};

    if (typeof displayName === 'string' && displayName.trim().length >= 2) {
      user.displayName = displayName.trim().slice(0, 60);
    }
    if (genderAvatar && isValidGender(genderAvatar)) {
      user.genderAvatar = genderAvatar;
    }
    if (typeof bio === 'string') {
      user.bio = bio.trim().slice(0, 240);
    }
    if (typeof agentAvailable === 'boolean' && user.role === 'agen') {
      user.agentAvailable = agentAvailable;
      const wa = db.whatsappContacts.find((c) => c.userId === user.id);
      if (wa) wa.available = agentAvailable;
    }
    appendUserActivity(user, 'Memperbarui informasi profil.');
    saveDb(db);
    res.json({ user: toPublicUser(user) });
  });

  app.post('/api/profile/photo', authenticate, (req: AuthRequest, res: Response) => {
    try {
      const { filename, dataUrl } = req.body || {};
      if (!filename || !dataUrl) {
        return res.status(400).json({ error: 'Data foto tidak lengkap.' });
      }
      const db = loadDb();
      const user = db.users.find((u) => u.id === req.user!.id)!;
      const saved = saveBase64Upload('photo', String(filename), String(dataUrl));
      deleteUploadIfLocal(user.photoUrl);
      user.photoUrl = saved.url;
      const wa = db.whatsappContacts.find((c) => c.userId === user.id);
      if (wa) wa.photoUrl = saved.url;
      appendUserActivity(user, 'Memperbarui foto profil.');
      saveDb(db);
      res.json({ user: toPublicUser(user), photoUrl: saved.url });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal mengunggah foto.' });
    }
  });

  app.delete('/api/profile/photo', authenticate, (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const user = db.users.find((u) => u.id === req.user!.id)!;
    deleteUploadIfLocal(user.photoUrl);
    user.photoUrl = undefined;
    const wa = db.whatsappContacts.find((c) => c.userId === user.id);
    if (wa) wa.photoUrl = undefined;
    appendUserActivity(user, 'Menghapus foto profil khusus (kembali ke avatar default).');
    saveDb(db);
    res.json({ user: toPublicUser(user) });
  });

  app.post('/api/profile/password', authenticate, (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const user = db.users.find((u) => u.id === req.user!.id)!;
    const currentPassword = String(req.body?.currentPassword || '');
    const newPassword = String(req.body?.newPassword || '');
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Password baru minimal 6 karakter.' });
    }
    const envPasscode = getEnvAdminPasscode();
    let validCurrent = false;
    if (user.role === 'admin' && envPasscode && currentPassword === envPasscode) {
      validCurrent = true;
    } else if (user.hasPassword) {
      validCurrent = verifyPassword(currentPassword, user.passwordSalt, user.passwordHash);
    }
    if (!validCurrent) {
      return res.status(400).json({ error: 'Password saat ini tidak sesuai.' });
    }
    const { salt, hash } = hashPassword(newPassword);
    user.passwordSalt = salt;
    user.passwordHash = hash;
    user.hasPassword = true;
    appendUserActivity(user, 'Berhasil mengubah password akun.');
    if (user.role === 'admin') {
      appendAudit(db, user, 'auth', 'Ubah Password', user.username, 'Admin memperbarui password pribadi.');
    }
    saveDb(db);
    res.json({ ok: true });
  });

  // -------- EDUSTORY --------
  app.post('/api/edustories/:id/view', authenticate, (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const story = db.edustories.find((s) => s.id === req.params.id);
    if (!story) return res.status(404).json({ error: 'Cerita tidak ditemukan.' });
    story.views += 1;
    saveDb(db);
    res.json({ views: story.views });
  });

  app.post('/api/edustories/:id/progress', authenticate, (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const user = req.user!;
    const story = db.edustories.find((s) => s.id === req.params.id);
    if (!story) return res.status(404).json({ error: 'Cerita tidak ditemukan.' });
    if (!db.storyProgress[user.id]) db.storyProgress[user.id] = {};
    const prev = db.storyProgress[user.id][story.id];
    const watchedSeconds = Math.max(0, Math.min(story.durationSeconds, Number(req.body?.watchedSeconds || 0)));
    const completed = Boolean(req.body?.completed || prev?.completed || watchedSeconds >= story.durationSeconds * 0.85);
    db.storyProgress[user.id][story.id] = {
      storyId: story.id,
      watchedSeconds: Math.max(watchedSeconds, prev?.watchedSeconds || 0),
      completed,
      quizScore: prev?.quizScore,
      quizPassed: prev?.quizPassed,
      lastWatchedAt: new Date().toISOString(),
    };
    if (completed && !prev?.completed) {
      appendUserActivity(user, `Menyelesaikan cerita EduStory: "${story.title}".`);
    }
    saveDb(db);
    res.json({ progress: db.storyProgress[user.id][story.id], badges: computeBadges(db, user.id) });
  });

  app.post('/api/edustories/:id/quiz', authenticate, (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const user = req.user!;
    const story = db.edustories.find((s) => s.id === req.params.id);
    if (!story) return res.status(404).json({ error: 'Cerita tidak ditemukan.' });
    const answers = Array.isArray(req.body?.answers) ? req.body.answers : [];
    let earned = 0;
    let total = 0;
    const details = story.quizQuestions.map((q, idx) => {
      total += q.points;
      const correct = Number(answers[idx]) === q.correctIndex;
      if (correct) earned += q.points;
      return { questionId: q.id, correct, correctIndex: q.correctIndex, explanation: q.explanation };
    });
    const pct = total > 0 ? Math.round((earned / total) * 100) : 100;
    const passed = pct >= 70;
    if (!db.storyProgress[user.id]) db.storyProgress[user.id] = {};
    const prev = db.storyProgress[user.id][story.id];
    db.storyProgress[user.id][story.id] = {
      storyId: story.id,
      watchedSeconds: Math.max(prev?.watchedSeconds || 0, story.durationSeconds),
      completed: true,
      quizScore: pct,
      quizPassed: passed,
      lastWatchedAt: new Date().toISOString(),
    };
    appendUserActivity(user, `Menyelesaikan kuis EduStory "${story.title}" dengan nilai ${pct}.`);
    saveDb(db);
    res.json({ score: pct, passed, details, progress: db.storyProgress[user.id][story.id], badges: computeBadges(db, user.id) });
  });

  // Admin EduStory CRUD + real MP4/Thumbnail/Subtitle upload
  app.post('/api/admin/edustories', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const body = req.body || {};
    if (!body.title || !body.category) {
      return res.status(400).json({ error: 'Judul dan kategori wajib diisi.' });
    }
    const id = `story-${crypto.randomUUID().slice(0, 8)}`;
    const nextOrder = db.edustories.length + 1;
    const newStory: EduStory = {
      id,
      order: Number(body.order || nextOrder),
      title: String(body.title).trim(),
      category: String(body.category).trim(),
      theme: String(body.theme || body.category).trim(),
      summary: String(body.summary || '').trim(),
      durationLabel: String(body.durationLabel || '3:00'),
      durationSeconds: Number(body.durationSeconds || 180),
      thumbnailUrl: sanitizeSafeUrl(body.thumbnailUrl) || '/src/assets/images/edustory_classroom_1798735706117.jpg',
      mandatory: Boolean(body.mandatory),
      status: body.status === 'draft' ? 'draft' : 'published',
      active: body.active !== false,
      views: 0,
      moralMessage: String(body.moralMessage || 'Setiap siswa berhak merasa aman dan dihormati.'),
      learningPoints: Array.isArray(body.learningPoints) && body.learningPoints.length > 0
        ? body.learningPoints.map((p: unknown) => String(p))
        : ['Saling menghargai sesama teman.', 'Laporkan perundungan kepada Guru BK.'],
      narrationFull: String(body.narrationFull || body.summary || ''),
      characters: Array.isArray(body.characters) && body.characters.length > 0
        ? body.characters
        : [{ name: 'Dinda', role: 'Siswi', gender: 'female' }, { name: 'Raka', role: 'Siswa', gender: 'male' }],
      scenes: Array.isArray(body.scenes) && body.scenes.length > 0
        ? body.scenes
        : [
            {
              id: `${id}-sc1`,
              sceneNumber: 1,
              title: 'Pengenalan Situasi',
              backdrop: 'classroom',
              durationSec: 30,
              narration: String(body.summary || body.title),
              speaker: 'Dinda',
              speakerGender: 'female',
              dialogue: 'Mari kita pelajari bersama bagaimana bersikap aman dan empatik dalam situasi ini.',
              subtitle: String(body.summary || body.title),
              mood: 'supportive',
            },
          ],
      quizQuestions: Array.isArray(body.quizQuestions) && body.quizQuestions.length > 0
        ? body.quizQuestions
        : [
            {
              id: `${id}-q1`,
              question: `Apa pesan utama dari cerita "${String(body.title).trim()}"?`,
              options: [
                'Saling menghormati dan berani meminta bantuan Guru BK saat dibutuhkan',
                'Menertawakan teman yang sedang kesulitan',
                'Menyebarkan masalah pribadi teman',
                'Mengabaikan keselamatan diri',
              ],
              correctIndex: 0,
              explanation: 'Empati dan pelaporan aman menciptakan sekolah bebas perundungan.',
              points: 100,
            },
          ],
      updatedAt: new Date().toISOString(),
    };
    db.edustories.push(newStory);
    appendAudit(db, req.user!, 'content', 'Tambah EduStory', newStory.title, `Status: ${newStory.status}`);
    saveDb(db);
    res.status(201).json({ story: newStory });
  });

  app.patch('/api/admin/edustories/:id', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const story = db.edustories.find((s) => s.id === req.params.id);
    if (!story) return res.status(404).json({ error: 'Cerita tidak ditemukan.' });
    const body = req.body || {};
    if (typeof body.title === 'string') story.title = body.title.trim();
    if (typeof body.category === 'string') story.category = body.category.trim();
    if (typeof body.theme === 'string') story.theme = body.theme.trim();
    if (typeof body.summary === 'string') story.summary = body.summary.trim();
    if (typeof body.narrationFull === 'string') story.narrationFull = body.narrationFull.trim();
    if (typeof body.moralMessage === 'string') story.moralMessage = body.moralMessage.trim();
    if (typeof body.durationLabel === 'string') story.durationLabel = body.durationLabel.trim();
    if (typeof body.durationSeconds === 'number') story.durationSeconds = body.durationSeconds;
    if (typeof body.order === 'number') story.order = body.order;
    if (typeof body.mandatory === 'boolean') story.mandatory = body.mandatory;
    if (typeof body.active === 'boolean') story.active = body.active;
    if (body.status === 'draft' || body.status === 'published') story.status = body.status;
    if (Array.isArray(body.learningPoints)) story.learningPoints = body.learningPoints.map((x: unknown) => String(x));
    story.updatedAt = new Date().toISOString();
    appendAudit(db, req.user!, 'content', 'Edit EduStory', story.title, `Status: ${story.status}, Aktif: ${story.active}`);
    saveDb(db);
    res.json({ story });
  });

  app.delete('/api/admin/edustories/:id', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const idx = db.edustories.findIndex((s) => s.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Cerita tidak ditemukan.' });
    const [removed] = db.edustories.splice(idx, 1);
    deleteUploadIfLocal(removed.videoUrl);
    deleteUploadIfLocal(removed.subtitleUrl);
    appendAudit(db, req.user!, 'content', 'Hapus EduStory', removed.title, 'Cerita dan file video terkait dihapus.');
    saveDb(db);
    res.json({ ok: true });
  });

  app.post('/api/admin/edustories/:id/video', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    try {
      const db = loadDb();
      const story = db.edustories.find((s) => s.id === req.params.id);
      if (!story) return res.status(404).json({ error: 'Cerita tidak ditemukan.' });
      const { filename, dataUrl, durationSeconds, durationLabel } = req.body || {};
      if (!filename || !dataUrl) return res.status(400).json({ error: 'File video MP4/WebM tidak ditemukan.' });
      const saved = saveBase64Upload('video', String(filename), String(dataUrl));
      deleteUploadIfLocal(story.videoUrl);
      story.videoUrl = saved.url;
      if (typeof durationSeconds === 'number' && durationSeconds > 0) {
        story.durationSeconds = Math.round(durationSeconds);
      }
      if (typeof durationLabel === 'string' && durationLabel.trim()) {
        story.durationLabel = durationLabel.trim();
      }
      story.updatedAt = new Date().toISOString();
      appendAudit(db, req.user!, 'video', 'Upload Video EduStory', story.title, `File: ${saved.filename}`);
      saveDb(db);
      res.json({ story });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal mengunggah video.' });
    }
  });

  app.delete('/api/admin/edustories/:id/video', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const story = db.edustories.find((s) => s.id === req.params.id);
    if (!story) return res.status(404).json({ error: 'Cerita tidak ditemukan.' });
    deleteUploadIfLocal(story.videoUrl);
    story.videoUrl = undefined;
    story.updatedAt = new Date().toISOString();
    appendAudit(db, req.user!, 'video', 'Hapus Video EduStory', story.title, 'Video MP4 dihapus dari cerita.');
    saveDb(db);
    res.json({ story });
  });

  app.post('/api/admin/edustories/:id/thumbnail', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    try {
      const db = loadDb();
      const story = db.edustories.find((s) => s.id === req.params.id);
      if (!story) return res.status(404).json({ error: 'Cerita tidak ditemukan.' });
      const { filename, dataUrl } = req.body || {};
      const saved = saveBase64Upload('thumbnail', String(filename), String(dataUrl));
      deleteUploadIfLocal(story.thumbnailUrl);
      story.thumbnailUrl = saved.url;
      story.updatedAt = new Date().toISOString();
      appendAudit(db, req.user!, 'video', 'Ganti Thumbnail EduStory', story.title, saved.filename);
      saveDb(db);
      res.json({ story });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal mengunggah thumbnail.' });
    }
  });

  app.post('/api/admin/edustories/:id/subtitle', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    try {
      const db = loadDb();
      const story = db.edustories.find((s) => s.id === req.params.id);
      if (!story) return res.status(404).json({ error: 'Cerita tidak ditemukan.' });
      const { filename, textContent } = req.body || {};
      if (!textContent || typeof textContent !== 'string') {
        return res.status(400).json({ error: 'Isi subtitle tidak boleh kosong.' });
      }
      const vttContent = srtToVtt(textContent);
      const storedName = `subtitle-${crypto.randomUUID()}.vtt`;
      const resolved = path.resolve(UPLOADS_DIR, storedName);
      if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
        return res.status(400).json({ error: 'Lokasi subtitle tidak valid.' });
      }
      fs.writeFileSync(resolved, vttContent, 'utf-8');
      deleteUploadIfLocal(story.subtitleUrl);
      story.subtitleUrl = `/uploads/${storedName}`;
      story.subtitleText = vttContent;
      story.updatedAt = new Date().toISOString();
      appendAudit(db, req.user!, 'video', 'Upload Subtitle EduStory', story.title, String(filename || storedName));
      saveDb(db);
      res.json({ story });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal menyimpan subtitle.' });
    }
  });

  // -------- BYSTANDER SIMULATOR --------
  app.post('/api/simulator/attempts', authenticate, (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const user = req.user!;
    const { scenarioId, firstChoiceId, followUpChoiceId } = req.body || {};
    const scenario = db.simulatorScenarios.find((s) => s.id === scenarioId);
    if (!scenario) return res.status(404).json({ error: 'Skenario tidak ditemukan.' });
    const firstOpt = scenario.options.find((o) => o.id === firstChoiceId);
    if (!firstOpt) return res.status(400).json({ error: 'Pilihan tidak valid.' });
    const followOpt = firstOpt.followUpOptions.find((f) => f.id === followUpChoiceId);
    const totalScore = Math.max(0, Math.min(100, firstOpt.scoreDelta + (followOpt?.scoreDelta || 0)));

    const attempt: SimulatorAttempt = {
      id: `att-${crypto.randomUUID().slice(0, 8)}`,
      scenarioId: scenario.id,
      scenarioTitle: scenario.title,
      level: scenario.level,
      firstChoiceId: firstOpt.id,
      firstChoiceQuality: firstOpt.quality,
      followUpChoiceId: followOpt?.id || '',
      score: totalScore,
      maxScore: 100,
      badgeEarned: totalScore >= 90 ? 'Bystander Teladan' : totalScore >= 70 ? 'Bystander Aman' : undefined,
      completedAt: new Date().toISOString(),
    };
    if (!db.simulatorAttempts[user.id]) db.simulatorAttempts[user.id] = [];
    db.simulatorAttempts[user.id].unshift(attempt);
    appendUserActivity(user, `Menyelesaikan simulasi "${scenario.title}" (skor ${totalScore}/100).`);
    saveDb(db);
    res.json({ attempt, badges: computeBadges(db, user.id) });
  });

  app.post('/api/admin/simulator', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const body = req.body || {};
    if (!body.title || !body.situation) {
      return res.status(400).json({ error: 'Judul dan situasi skenario wajib diisi.' });
    }
    const level = body.level === 2 ? 2 : body.level === 3 ? 3 : 1;
    const scenario: SimulatorScenario = {
      id: `sim-${crypto.randomUUID().slice(0, 8)}`,
      order: db.simulatorScenarios.length + 1,
      level,
      levelLabel: level === 1 ? 'Pemula' : level === 2 ? 'Menengah' : 'Lanjutan',
      title: String(body.title).trim(),
      category: String(body.category || 'Pencegahan Bullying').trim(),
      backdrop: ['classroom', 'courtyard', 'digital', 'counseling'].includes(body.backdrop) ? body.backdrop : 'courtyard',
      characters: [
        { name: String(body.victimName || 'Raka'), role: 'Teman terdampak', gender: body.victimGender === 'female' ? 'female' : 'male' },
        { name: 'Kamu', role: 'Saksi', gender: 'female' },
      ],
      situation: String(body.situation).trim(),
      question: String(body.question || 'Apa tindakan paling aman yang akan kamu pilih?').trim(),
      status: body.status === 'draft' ? 'draft' : 'published',
      options: Array.isArray(body.options) && body.options.length >= 3 ? body.options : db.simulatorScenarios[0].options,
    };
    db.simulatorScenarios.push(scenario);
    appendAudit(db, req.user!, 'content', 'Tambah Skenario Simulator', scenario.title, `Level ${scenario.level}`);
    saveDb(db);
    res.status(201).json({ scenario });
  });

  app.patch('/api/admin/simulator/:id', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const sc = db.simulatorScenarios.find((s) => s.id === req.params.id);
    if (!sc) return res.status(404).json({ error: 'Skenario tidak ditemukan.' });
    const body = req.body || {};
    if (typeof body.title === 'string') sc.title = body.title.trim();
    if (typeof body.category === 'string') sc.category = body.category.trim();
    if (typeof body.situation === 'string') sc.situation = body.situation.trim();
    if (typeof body.question === 'string') sc.question = body.question.trim();
    if (body.level === 1 || body.level === 2 || body.level === 3) {
      sc.level = body.level;
      sc.levelLabel = body.level === 1 ? 'Pemula' : body.level === 2 ? 'Menengah' : 'Lanjutan';
    }
    if (body.status === 'draft' || body.status === 'published') sc.status = body.status;
    if (Array.isArray(body.options) && body.options.length >= 3) sc.options = body.options;
    appendAudit(db, req.user!, 'content', 'Edit Skenario Simulator', sc.title, `Level ${sc.level}, Status: ${sc.status}`);
    saveDb(db);
    res.json({ scenario: sc });
  });

  app.delete('/api/admin/simulator/:id', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const idx = db.simulatorScenarios.findIndex((s) => s.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Skenario tidak ditemukan.' });
    const [removed] = db.simulatorScenarios.splice(idx, 1);
    appendAudit(db, req.user!, 'content', 'Hapus Skenario Simulator', removed.title, 'Skenario dihapus.');
    saveDb(db);
    res.json({ ok: true });
  });

  // -------- MATERIALS --------
  app.post('/api/materials/:id/toggle-complete', authenticate, (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const user = req.user!;
    if (!db.completedMaterials[user.id]) db.completedMaterials[user.id] = [];
    const list = db.completedMaterials[user.id];
    const id = String(req.params.id);
    const exists = list.includes(id);
    db.completedMaterials[user.id] = exists ? list.filter((x) => x !== id) : [...list, id];
    if (!exists) {
      const m = db.materials.find((mat) => mat.id === id);
      if (m) appendUserActivity(user, `Menyelesaikan materi: "${m.title}".`);
    }
    saveDb(db);
    res.json({ completedMaterials: db.completedMaterials[user.id] });
  });

  app.post('/api/admin/materials', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    try {
      const db = loadDb();
      const body = req.body || {};
      if (!body.title) return res.status(400).json({ error: 'Judul materi wajib diisi.' });
      let fileUrl: string | undefined;
      let fileName: string | undefined;
      if (body.pdfBase64 && body.pdfName) {
        const saved = saveBase64Upload('pdf', String(body.pdfName), String(body.pdfBase64));
        fileUrl = saved.url;
        fileName = String(body.pdfName);
      }
      let imageUrl: string | undefined;
      if (body.imageBase64 && body.imageName) {
        const saved = saveBase64Upload('thumbnail', String(body.imageName), String(body.imageBase64));
        imageUrl = saved.url;
      }
      const mat: LearningMaterial = {
        id: `mat-${crypto.randomUUID().slice(0, 8)}`,
        order: Number(body.order || db.materials.length + 1),
        title: String(body.title).trim(),
        category: String(body.category || 'Umum').trim(),
        description: String(body.description || '').trim(),
        content: String(body.content || '').trim(),
        mandatory: Boolean(body.mandatory),
        audience: Array.isArray(body.audience) && body.audience.length > 0 ? body.audience : ['siswa', 'calon_agen', 'agen', 'guru_bk', 'admin'],
        fileUrl,
        fileName,
        imageUrl,
        status: body.status === 'draft' ? 'draft' : 'published',
        createdAt: new Date().toISOString(),
      };
      db.materials.push(mat);
      appendAudit(db, req.user!, 'content', 'Tambah Materi', mat.title, `Status: ${mat.status}`);
      saveDb(db);
      res.status(201).json({ material: mat });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal menambah materi.' });
    }
  });

  app.patch('/api/admin/materials/:id', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const mat = db.materials.find((m) => m.id === req.params.id);
    if (!mat) return res.status(404).json({ error: 'Materi tidak ditemukan.' });
    const body = req.body || {};
    if (typeof body.title === 'string') mat.title = body.title.trim();
    if (typeof body.category === 'string') mat.category = body.category.trim();
    if (typeof body.description === 'string') mat.description = body.description.trim();
    if (typeof body.content === 'string') mat.content = body.content.trim();
    if (typeof body.mandatory === 'boolean') mat.mandatory = body.mandatory;
    if (typeof body.order === 'number') mat.order = body.order;
    if (body.status === 'draft' || body.status === 'published') mat.status = body.status;
    appendAudit(db, req.user!, 'content', 'Edit Materi', mat.title, `Status: ${mat.status}`);
    saveDb(db);
    res.json({ material: mat });
  });

  app.delete('/api/admin/materials/:id', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const idx = db.materials.findIndex((m) => m.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Materi tidak ditemukan.' });
    const [removed] = db.materials.splice(idx, 1);
    deleteUploadIfLocal(removed.fileUrl);
    deleteUploadIfLocal(removed.imageUrl);
    appendAudit(db, req.user!, 'content', 'Hapus Materi', removed.title, 'Materi dihapus.');
    saveDb(db);
    res.json({ ok: true });
  });

  // -------- QUIZZES --------
  app.post('/api/quizzes/:id/submit', authenticate, (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const user = req.user!;
    const quiz = db.quizzes.find((q) => q.id === req.params.id);
    if (!quiz) return res.status(404).json({ error: 'Kuis tidak ditemukan.' });
    const answers = Array.isArray(req.body?.answers) ? req.body.answers : [];
    let score = 0;
    let maxScore = 0;
    const feedback = quiz.questions.map((q, idx) => {
      maxScore += q.points;
      const correct = Number(answers[idx]) === q.correctIndex;
      if (correct) score += q.points;
      return { questionId: q.id, correct, correctIndex: q.correctIndex, explanation: q.explanation };
    });
    const pct = maxScore > 0 ? Math.round((score / maxScore) * 100) : 100;
    const passed = pct >= quiz.passingScore;
    if (!db.quizResults[user.id]) db.quizResults[user.id] = {};
    db.quizResults[user.id][quiz.id] = { score: pct, maxScore: 100, passed, completedAt: new Date().toISOString() };
    appendUserActivity(user, `Mengerjakan kuis "${quiz.title}" dengan skor ${pct}/100.`);
    saveDb(db);
    res.json({ score: pct, passed, feedback });
  });

  app.post('/api/admin/quizzes', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const body = req.body || {};
    if (!body.title) return res.status(400).json({ error: 'Judul kuis wajib diisi.' });
    const quiz: QuizItem = {
      id: `quiz-${crypto.randomUUID().slice(0, 8)}`,
      title: String(body.title).trim(),
      category: String(body.category || 'Umum').trim(),
      description: String(body.description || '').trim(),
      timeLimitMin: Number(body.timeLimitMin || 10),
      passingScore: Number(body.passingScore || 70),
      status: body.status === 'draft' ? 'draft' : 'published',
      questions: Array.isArray(body.questions) ? body.questions : [],
    };
    db.quizzes.push(quiz);
    appendAudit(db, req.user!, 'content', 'Tambah Kuis', quiz.title, `${quiz.questions.length} soal`);
    saveDb(db);
    res.status(201).json({ quiz });
  });

  app.patch('/api/admin/quizzes/:id', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const quiz = db.quizzes.find((q) => q.id === req.params.id);
    if (!quiz) return res.status(404).json({ error: 'Kuis tidak ditemukan.' });
    const body = req.body || {};
    if (typeof body.title === 'string') quiz.title = body.title.trim();
    if (typeof body.category === 'string') quiz.category = body.category.trim();
    if (typeof body.description === 'string') quiz.description = body.description.trim();
    if (typeof body.timeLimitMin === 'number') quiz.timeLimitMin = body.timeLimitMin;
    if (typeof body.passingScore === 'number') quiz.passingScore = body.passingScore;
    if (body.status === 'draft' || body.status === 'published') quiz.status = body.status;
    if (Array.isArray(body.questions)) quiz.questions = body.questions;
    appendAudit(db, req.user!, 'content', 'Edit Kuis', quiz.title, `${quiz.questions.length} soal, Status: ${quiz.status}`);
    saveDb(db);
    res.json({ quiz });
  });

  app.delete('/api/admin/quizzes/:id', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const idx = db.quizzes.findIndex((q) => q.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Kuis tidak ditemukan.' });
    const [removed] = db.quizzes.splice(idx, 1);
    appendAudit(db, req.user!, 'content', 'Hapus Kuis', removed.title, 'Kuis dihapus.');
    saveDb(db);
    res.json({ ok: true });
  });

  // -------- PEER CONNECT --------
  app.post('/api/peer-connect', authenticate, (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const user = req.user!;
    const { agentId, topic, message, urgency } = req.body || {};
    if (!topic || !message) {
      return res.status(400).json({ error: 'Topik dan pesan wajib diisi.' });
    }
    const agent = db.users.find((u) => u.id === agentId && u.role === 'agen');
    const pc = {
      id: `pc-${crypto.randomUUID().slice(0, 8)}`,
      studentId: user.id,
      studentName: user.fullName,
      studentClass: user.classOrPosition,
      agentId: agent?.id,
      agentName: agent?.fullName || 'Agen Tersedia',
      topic: String(topic).trim().slice(0, 120),
      message: String(message).trim().slice(0, 1000),
      urgency: (['rendah', 'sedang', 'tinggi'].includes(urgency) ? urgency : 'sedang') as 'rendah' | 'sedang' | 'tinggi',
      status: 'pending' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.peerConnectRequests.unshift(pc);
    appendUserActivity(user, `Mengirim permintaan Peer Connect: "${pc.topic}".`);
    saveDb(db);
    res.status(201).json({ request: pc });
  });

  app.patch('/api/peer-connect/:id', authenticate, requireRoles('agen', 'guru_bk', 'admin'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const item = db.peerConnectRequests.find((r) => r.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'Permintaan tidak ditemukan.' });
    const { status, agentReply } = req.body || {};
    if (['pending', 'accepted', 'completed', 'escalated_bk'].includes(status)) item.status = status;
    if (typeof agentReply === 'string') item.agentReply = agentReply.trim().slice(0, 1000);
    if (!item.agentId && req.user!.role === 'agen') {
      item.agentId = req.user!.id;
      item.agentName = req.user!.fullName;
    }
    item.updatedAt = new Date().toISOString();
    appendUserActivity(req.user!, `Memperbarui Peer Connect (${item.status}) untuk "${item.topic}".`);
    if (status === 'escalated_bk') {
      db.notifications.unshift({
        id: `notif-${crypto.randomUUID().slice(0, 8)}`,
        title: 'Eskalasi Kasus dari Agen Peer Support',
        body: `Permintaan "${item.topic}" memerlukan peninjauan Guru BK.`,
        targetRoles: ['guru_bk', 'admin'],
        createdAt: new Date().toISOString(),
        readBy: [],
      });
    }
    saveDb(db);
    res.json({ request: item });
  });

  // -------- REPORTING CENTER & BK RESPONSE --------
  app.post('/api/reports', authenticate, (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const user = req.user!;
    const { category, location, incidentDate, description, urgency, isAnonymous } = req.body || {};
    if (!category || !description) {
      return res.status(400).json({ error: 'Kategori dan kronologi kejadian wajib diisi.' });
    }
    const seq = String(db.reports.length + 1).padStart(3, '0');
    const report: BullyingReport = {
      id: `rep-${crypto.randomUUID().slice(0, 8)}`,
      code: `PSL-2026-${seq}`,
      reporterId: user.id,
      reporterName: isAnonymous ? 'Pelapor Anonim' : user.fullName,
      isAnonymous: Boolean(isAnonymous),
      category: String(category).trim(),
      location: String(location || 'Area Sekolah').trim(),
      incidentDate: String(incidentDate || new Date().toISOString().slice(0, 10)),
      description: String(description).trim().slice(0, 2000),
      urgency: (['rendah', 'sedang', 'tinggi', 'darurat'].includes(urgency) ? urgency : 'sedang') as BullyingReport['urgency'],
      status: 'baru',
      bkNotes: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.reports.unshift(report);
    appendUserActivity(user, `Mengirim laporan aman (${report.code}).`);
    db.notifications.unshift({
      id: `notif-${crypto.randomUUID().slice(0, 8)}`,
      title: `Laporan Baru ${report.code}`,
      body: `Kategori: ${report.category} · Prioritas: ${report.urgency}.`,
      targetRoles: ['guru_bk', 'admin'],
      createdAt: new Date().toISOString(),
      readBy: [],
    });
    saveDb(db);
    res.status(201).json({ report });
  });

  app.get('/api/reports/sensitive', authenticate, requireRoles('guru_bk', 'admin'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    appendAudit(db, req.user!, 'report', 'Akses Data Laporan Sensitif', 'Reporting Center', 'Meninjau daftar laporan siswa sesuai kewenangan.');
    saveDb(db);
    res.json({ reports: db.reports });
  });

  app.patch('/api/reports/:id', authenticate, requireRoles('guru_bk', 'admin'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const report = db.reports.find((r) => r.id === req.params.id);
    if (!report) return res.status(404).json({ error: 'Laporan tidak ditemukan.' });
    const { status, note } = req.body || {};
    if (['baru', 'ditinjau', 'pendampingan', 'selesai'].includes(status)) report.status = status;
    report.assignedBkId = req.user!.id;
    report.assignedBkName = req.user!.fullName;
    if (typeof note === 'string' && note.trim()) {
      report.bkNotes.push({
        id: `note-${crypto.randomUUID().slice(0, 8)}`,
        authorName: req.user!.fullName,
        note: note.trim().slice(0, 1000),
        createdAt: new Date().toISOString(),
      });
    }
    report.updatedAt = new Date().toISOString();
    appendAudit(db, req.user!, 'report', 'Tindak Lanjut Laporan', report.code, `Status diperbarui ke "${report.status}".`);
    saveDb(db);
    res.json({ report });
  });

  // -------- WHATSAPP CONTACTS (ADMIN) --------
  app.post('/api/admin/whatsapp-contacts', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const body = req.body || {};
    const phone = sanitizePhone(body.phone);
    if (!body.name || !phone) {
      return res.status(400).json({ error: 'Nama dan nomor WhatsApp wajib diisi.' });
    }
    const roleType: 'guru_bk' | 'agen' = body.roleType === 'agen' ? 'agen' : 'guru_bk';
    if (body.isPrimary) {
      for (const c of db.whatsappContacts) {
        if (c.roleType === roleType) c.isPrimary = false;
      }
    }
    const contact: WhatsAppContact = {
      id: `wa-${crypto.randomUUID().slice(0, 8)}`,
      roleType,
      userId: body.userId ? String(body.userId) : undefined,
      name: String(body.name).trim(),
      titleOrClass: String(body.titleOrClass || (roleType === 'guru_bk' ? 'Guru BK' : 'Agen Peer Support')).trim(),
      phone,
      defaultMessage: String(
        body.defaultMessage ||
          (roleType === 'guru_bk'
            ? 'Halo, Bapak/Ibu Guru BK. Saya ingin meminta bantuan atau berkonsultasi mengenai suatu permasalahan di sekolah. Apakah saya bisa berbicara dengan Bapak/Ibu?'
            : 'Halo, saya ingin meminta dukungan teman sebaya. Apakah kamu tersedia untuk berbicara?'),
      ).trim(),
      isPrimary: Boolean(body.isPrimary),
      active: body.active !== false,
      available: body.available !== false,
      genderAvatar: body.genderAvatar === 'male' ? 'male' : 'female',
      officeHours: body.officeHours ? String(body.officeHours).trim() : undefined,
    };
    db.whatsappContacts.push(contact);
    appendAudit(db, req.user!, 'whatsapp', 'Tambah Kontak WhatsApp', contact.name, `${roleType} · ${phone}`);
    saveDb(db);
    res.status(201).json({ contact });
  });

  app.patch('/api/admin/whatsapp-contacts/:id', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const contact = db.whatsappContacts.find((c) => c.id === req.params.id);
    if (!contact) return res.status(404).json({ error: 'Kontak tidak ditemukan.' });
    const body = req.body || {};
    if (typeof body.name === 'string') contact.name = body.name.trim();
    if (typeof body.titleOrClass === 'string') contact.titleOrClass = body.titleOrClass.trim();
    if (typeof body.phone === 'string') {
      const normalized = sanitizePhone(body.phone);
      if (!normalized) return res.status(400).json({ error: 'Nomor WhatsApp tidak valid.' });
      contact.phone = normalized;
    }
    if (typeof body.defaultMessage === 'string') contact.defaultMessage = body.defaultMessage.trim();
    if (typeof body.officeHours === 'string') contact.officeHours = body.officeHours.trim();
    if (typeof body.active === 'boolean') contact.active = body.active;
    if (typeof body.available === 'boolean') contact.available = body.available;
    if (body.genderAvatar === 'male' || body.genderAvatar === 'female') contact.genderAvatar = body.genderAvatar;
    if (body.isPrimary === true) {
      for (const c of db.whatsappContacts) {
        if (c.roleType === contact.roleType) c.isPrimary = false;
      }
      contact.isPrimary = true;
    } else if (body.isPrimary === false) {
      contact.isPrimary = false;
    }
    appendAudit(db, req.user!, 'whatsapp', 'Edit Kontak WhatsApp', contact.name, `Aktif: ${contact.active}, Utama: ${contact.isPrimary}`);
    saveDb(db);
    res.json({ contact });
  });

  app.delete('/api/admin/whatsapp-contacts/:id', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const idx = db.whatsappContacts.findIndex((c) => c.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Kontak tidak ditemukan.' });
    const [removed] = db.whatsappContacts.splice(idx, 1);
    appendAudit(db, req.user!, 'whatsapp', 'Hapus Kontak WhatsApp', removed.name, removed.phone);
    saveDb(db);
    res.json({ ok: true });
  });

  // -------- NOTIFICATIONS --------
  app.post('/api/notifications/:id/read', authenticate, (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const notif = db.notifications.find((n) => n.id === req.params.id);
    if (notif && !notif.readBy.includes(req.user!.id)) {
      notif.readBy.push(req.user!.id);
      saveDb(db);
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/notifications', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const { title, body, targetRoles } = req.body || {};
    if (!title || !body) return res.status(400).json({ error: 'Judul dan isi notifikasi wajib diisi.' });
    const notif = {
      id: `notif-${crypto.randomUUID().slice(0, 8)}`,
      title: String(title).trim(),
      body: String(body).trim(),
      targetRoles: Array.isArray(targetRoles) && targetRoles.length > 0 ? targetRoles : ['siswa', 'calon_agen', 'agen', 'guru_bk', 'admin'],
      createdAt: new Date().toISOString(),
      readBy: [],
    };
    db.notifications.unshift(notif);
    appendAudit(db, req.user!, 'settings', 'Kirim Notifikasi', notif.title, `Target: ${notif.targetRoles.join(', ')}`);
    saveDb(db);
    res.status(201).json({ notification: notif });
  });

  // -------- ADMIN OVERVIEW, USERS, CSV IMPORT, ROLES, AUDIT, SETTINGS --------
  app.get('/api/admin/overview', authenticate, requireRoles('admin', 'guru_bk'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const isAdmin = req.user!.role === 'admin';
    const roleCounts = db.users.reduce<Record<string, number>>((acc, u) => {
      acc[u.role] = (acc[u.role] || 0) + 1;
      return acc;
    }, {});

    const allAttempts = Object.values(db.simulatorAttempts).flat();
    const avgSimScore = allAttempts.length
      ? Math.round(allAttempts.reduce((s, a) => s + a.score, 0) / allAttempts.length)
      : 0;

    const totalViews = db.edustories.reduce((s, e) => s + e.views, 0);
    const reportsByStatus = db.reports.reduce<Record<string, number>>((acc, r) => {
      acc[r.status] = (acc[r.status] || 0) + 1;
      return acc;
    }, {});
    const reportsByCategory = db.reports.reduce<Record<string, number>>((acc, r) => {
      acc[r.category] = (acc[r.category] || 0) + 1;
      return acc;
    }, {});

    const studentStoryProgress = db.users
      .filter((u) => u.role === 'siswa' || u.role === 'calon_agen' || u.role === 'agen')
      .map((u) => {
        const prog = db.storyProgress[u.id] || {};
        const completed = Object.values(prog).filter((p) => p.completed).length;
        const attempts = db.simulatorAttempts[u.id] || [];
        return {
          userId: u.id,
          fullName: u.fullName,
          role: u.role,
          classOrPosition: u.classOrPosition,
          completedStories: completed,
          totalStories: db.edustories.filter((s) => s.status === 'published' && s.active).length,
          simulatorCount: attempts.length,
          avgScore: attempts.length ? Math.round(attempts.reduce((a, b) => a + b.score, 0) / attempts.length) : 0,
        };
      });

    res.json({
      stats: {
        totalUsers: db.users.length,
        activeUsers: db.users.filter((u) => u.status === 'active').length,
        roleCounts,
        totalStories: db.edustories.length,
        storiesWithVideo: db.edustories.filter((s) => Boolean(s.videoUrl)).length,
        totalViews,
        totalScenarios: db.simulatorScenarios.length,
        totalAttempts: allAttempts.length,
        avgSimScore,
        totalReports: db.reports.length,
        reportsByStatus,
        reportsByCategory,
        pendingPeerConnect: db.peerConnectRequests.filter((p) => p.status === 'pending').length,
        pendingResets: db.passwordResetRequests.filter((r) => r.status === 'pending').length,
      },
      studentStoryProgress,
      users: isAdmin ? db.users.map(toPublicUser) : undefined,
      roleMatrix: db.roleMatrix,
      auditLogs: isAdmin ? db.auditLogs.slice(0, 120) : [],
      resetRequests: isAdmin ? db.passwordResetRequests : [],
      settings: db.settings,
    });
  });

  app.post('/api/admin/users', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const body = req.body || {};
    const fullName = String(body.fullName || '').trim();
    const nisNip = String(body.nisNip || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const username = String(body.username || '').trim().toLowerCase();
    const password = String(body.password || '');
    const role = String(body.role || 'siswa');
    const classOrPosition = String(body.classOrPosition || '').trim();
    const whatsapp = sanitizePhone(body.whatsapp || '');
    const status = body.status === 'inactive' ? 'inactive' : 'active';
    const genderAvatar = isValidGender(body.genderAvatar) ? body.genderAvatar : 'female';

    if (!fullName || !username || !isValidRole(role)) {
      return res.status(400).json({ error: 'Nama lengkap, username, dan peran wajib valid.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password awal minimal 6 karakter.' });
    }
    if (db.users.some((u) => u.username.toLowerCase() === username || (email && u.email.toLowerCase() === email))) {
      return res.status(409).json({ error: 'Username atau email sudah terdaftar.' });
    }

    const { salt, hash } = hashPassword(password);
    const newUser: StoredUser = {
      id: `u-${crypto.randomUUID().slice(0, 8)}`,
      fullName,
      displayName: fullName.split(' ')[0] || fullName,
      nisNip: nisNip || `ID-${Date.now().toString().slice(-5)}`,
      email: email || `${username}@pesuling.sch.id`,
      username,
      role,
      classOrPosition: classOrPosition || (role === 'guru_bk' ? 'Guru BK' : role === 'admin' ? 'Administrator' : 'Kelas'),
      whatsapp: whatsapp || undefined,
      status,
      genderAvatar,
      agentAvailable: role === 'agen' ? true : undefined,
      passwordHash: hash,
      passwordSalt: salt,
      hasPassword: true,
      createdAt: new Date().toISOString(),
      activityLog: [{ id: `act-${crypto.randomUUID().slice(0, 6)}`, text: 'Akun dibuat oleh Administrator.', timestamp: new Date().toISOString() }],
    };
    db.users.unshift(newUser);
    appendAudit(db, req.user!, 'user', 'Tambah Pengguna', `${fullName} (${username})`, `Peran: ${role}`);
    saveDb(db);
    res.status(201).json({ user: toPublicUser(newUser) });
  });

  app.post('/api/admin/users/import-csv', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const rows = Array.isArray(req.body?.rows) ? req.body.rows : [];
    if (rows.length === 0) {
      return res.status(400).json({ error: 'Tidak ada baris CSV untuk diimpor.' });
    }
    let created = 0;
    const skipped: string[] = [];
    for (const raw of rows.slice(0, 200)) {
      const fullName = String(raw.fullName || '').trim();
      const username = String(raw.username || '').trim().toLowerCase();
      const email = String(raw.email || `${username}@pesuling.sch.id`).trim().toLowerCase();
      const password = String(raw.password || '').trim();
      const role = isValidRole(String(raw.role || 'siswa').trim().toLowerCase())
        ? (String(raw.role).trim().toLowerCase() as UserRole)
        : 'siswa';
      if (!fullName || !username || password.length < 6) {
        skipped.push(username || fullName || 'Baris tidak lengkap');
        continue;
      }
      if (db.users.some((u) => u.username.toLowerCase() === username || u.email.toLowerCase() === email)) {
        skipped.push(`${username} (duplikat)`);
        continue;
      }
      const { salt, hash } = hashPassword(password);
      db.users.unshift({
        id: `u-${crypto.randomUUID().slice(0, 8)}`,
        fullName,
        displayName: fullName.split(' ')[0] || fullName,
        nisNip: String(raw.nisNip || `ID-${crypto.randomUUID().slice(0, 5)}`).trim(),
        email,
        username,
        role,
        classOrPosition: String(raw.classOrPosition || 'Kelas').trim(),
        whatsapp: sanitizePhone(raw.whatsapp || '') || undefined,
        status: String(raw.status || 'active').trim().toLowerCase() === 'inactive' ? 'inactive' : 'active',
        genderAvatar: String(raw.genderAvatar || 'female').toLowerCase() === 'male' ? 'male' : 'female',
        agentAvailable: role === 'agen' ? true : undefined,
        passwordHash: hash,
        passwordSalt: salt,
        hasPassword: true,
        createdAt: new Date().toISOString(),
        activityLog: [{ id: `act-${crypto.randomUUID().slice(0, 6)}`, text: 'Diimpor massal melalui CSV oleh Admin.', timestamp: new Date().toISOString() }],
      });
      created += 1;
    }
    appendAudit(db, req.user!, 'user', 'Impor CSV Pengguna', `${created} akun`, `Dilewati: ${skipped.length}`);
    saveDb(db);
    res.json({ created, skipped });
  });

  app.patch('/api/admin/users/:id', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const target = db.users.find((u) => u.id === req.params.id);
    if (!target) return res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
    const body = req.body || {};

    if (typeof body.fullName === 'string' && body.fullName.trim()) target.fullName = body.fullName.trim();
    if (typeof body.displayName === 'string' && body.displayName.trim()) target.displayName = body.displayName.trim();
    if (typeof body.nisNip === 'string') target.nisNip = body.nisNip.trim();
    if (typeof body.email === 'string' && body.email.trim()) target.email = body.email.trim().toLowerCase();
    if (typeof body.username === 'string' && body.username.trim()) {
      const nextU = body.username.trim().toLowerCase();
      if (db.users.some((u) => u.id !== target.id && u.username.toLowerCase() === nextU)) {
        return res.status(409).json({ error: 'Username sudah dipakai akun lain.' });
      }
      target.username = nextU;
    }
    if (typeof body.classOrPosition === 'string') target.classOrPosition = body.classOrPosition.trim();
    if (typeof body.whatsapp === 'string') target.whatsapp = sanitizePhone(body.whatsapp) || undefined;
    if (body.role && isValidRole(body.role)) target.role = body.role;
    if (body.genderAvatar && isValidGender(body.genderAvatar)) target.genderAvatar = body.genderAvatar;
    if (typeof body.agentAvailable === 'boolean') target.agentAvailable = body.agentAvailable;
    if (typeof body.specialty === 'string') target.specialty = body.specialty.trim();
    if (typeof body.officeHours === 'string') target.officeHours = body.officeHours.trim();
    if (body.status === 'active' || body.status === 'inactive') {
      if (target.id === req.user!.id && body.status === 'inactive') {
        return res.status(400).json({ error: 'Anda tidak dapat menonaktifkan akun Anda sendiri.' });
      }
      target.status = body.status;
      if (body.status === 'inactive') {
        db.sessions = db.sessions.filter((s) => s.userId !== target.id);
      }
    }
    appendAudit(db, req.user!, 'user', 'Edit Pengguna', `${target.fullName} (${target.username})`, `Peran: ${target.role}, Status: ${target.status}`);
    saveDb(db);
    res.json({ user: toPublicUser(target) });
  });

  app.post('/api/admin/users/:id/reset-password', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const target = db.users.find((u) => u.id === req.params.id);
    if (!target) return res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
    const newPassword = String(req.body?.newPassword || '');
    if (newPassword.length < 6) return res.status(400).json({ error: 'Password baru minimal 6 karakter.' });
    const { salt, hash } = hashPassword(newPassword);
    target.passwordSalt = salt;
    target.passwordHash = hash;
    target.hasPassword = true;
    db.sessions = db.sessions.filter((s) => s.userId !== target.id);
    appendUserActivity(target, 'Password direset oleh Administrator.');
    appendAudit(db, req.user!, 'user', 'Reset Password', `${target.fullName} (${target.username})`, 'Password baru dihash dan sesi lama dihentikan.');
    saveDb(db);
    res.json({ ok: true });
  });

  app.delete('/api/admin/users/:id', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const idx = db.users.findIndex((u) => u.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
    if (db.users[idx].id === req.user!.id) {
      return res.status(400).json({ error: 'Tidak dapat menghapus akun yang sedang digunakan.' });
    }
    const [removed] = db.users.splice(idx, 1);
    db.sessions = db.sessions.filter((s) => s.userId !== removed.id);
    deleteUploadIfLocal(removed.photoUrl);
    appendAudit(db, req.user!, 'user', 'Hapus Pengguna', `${removed.fullName} (${removed.username})`, `Peran terakhir: ${removed.role}`);
    saveDb(db);
    res.json({ ok: true });
  });

  app.patch('/api/admin/reset-requests/:id', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const item = db.passwordResetRequests.find((r) => r.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'Permintaan tidak ditemukan.' });
    item.status = 'resolved';
    appendAudit(db, req.user!, 'user', 'Tandai Reset Selesai', item.identifier, 'Permintaan reset password telah ditangani.');
    saveDb(db);
    res.json({ request: item });
  });

  app.patch('/api/admin/settings', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    const db = loadDb();
    const body = req.body || {};
    const fields: (keyof typeof db.settings)[] = [
      'appName',
      'schoolName',
      'tagline',
      'welcomeMessage',
      'safetyDisclaimer',
      'whatsappBkBannerTitle',
      'whatsappBkBannerBody',
      'whatsappAgentBannerTitle',
      'whatsappAgentBannerBody',
      'mascotFemaleName',
      'mascotMaleName',
      'homeAnimationLabel',
    ];
    for (const f of fields) {
      if (typeof body[f] === 'string') {
        (db.settings[f] as string) = body[f].trim().slice(0, f.includes('Name') ? 40 : 600);
      }
    }
    if (typeof body.enablePublicResetRequest === 'boolean') {
      db.settings.enablePublicResetRequest = body.enablePublicResetRequest;
    }
    appendAudit(db, req.user!, 'settings', 'Perbarui Pengaturan Website', db.settings.schoolName, 'Konfigurasi utama website diperbarui.');
    saveDb(db);
    res.json({ settings: db.settings });
  });

  // Upload custom mascot / site icon photo (Admin only)
  app.post('/api/admin/settings/mascot', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    try {
      const target = String(req.body?.target || '').trim();
      const filename = String(req.body?.filename || '').trim();
      const dataUrl = String(req.body?.dataUrl || '');
      if (!['female', 'male', 'icon'].includes(target)) {
        return res.status(400).json({ error: 'Target gambar tidak valid.' });
      }
      if (!filename || !dataUrl) {
        return res.status(400).json({ error: 'File gambar wajib dipilih.' });
      }
      const { url } = saveBase64Upload('photo', filename, dataUrl);
      const db = loadDb();
      if (target === 'female') db.settings.mascotFemaleUrl = url;
      else if (target === 'male') db.settings.mascotMaleUrl = url;
      else db.settings.siteIconUrl = url;

      const labelMap: Record<string, string> = {
        female: 'Maskot Perempuan',
        male: 'Maskot Laki-laki',
        icon: 'Ikon / Logo Utama Website',
      };
      appendAudit(db, req.user!, 'settings', 'Ganti Foto Maskot/Ikon', labelMap[target], `Foto ${labelMap[target]} diperbarui oleh admin.`);
      saveDb(db);
      res.json({ settings: db.settings, url });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal mengunggah gambar.' });
    }
  });

  // Reset custom mascot / site icon photo back to default (Admin only)
  app.delete('/api/admin/settings/mascot/:target', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    const target = String(req.params.target || '').trim();
    if (!['female', 'male', 'icon'].includes(target)) {
      return res.status(400).json({ error: 'Target gambar tidak valid.' });
    }
    const db = loadDb();
    if (target === 'female') delete db.settings.mascotFemaleUrl;
    else if (target === 'male') delete db.settings.mascotMaleUrl;
    else delete db.settings.siteIconUrl;

    const labelMap: Record<string, string> = {
      female: 'Maskot Perempuan',
      male: 'Maskot Laki-laki',
      icon: 'Ikon / Logo Utama Website',
    };
    appendAudit(db, req.user!, 'settings', 'Reset Foto Maskot/Ikon', labelMap[target], `Foto ${labelMap[target]} dikembalikan ke bawaan.`);
    saveDb(db);
    res.json({ settings: db.settings });
  });

  // Upload global animated character for Beranda (Admin only)
  app.post('/api/admin/settings/home-animation', authenticate, requireRoles('admin'), (req: AuthRequest, res: Response) => {
    try {
      const filename = String(req.body?.filename || '').trim();
      const dataUrl = String(req.body?.dataUrl || '');
      const label = typeof req.body?.label === 'string' ? req.body.label.trim().slice(0, 60) : '';
      if (!filename || !dataUrl) {
        return res.status(400).json({ error: 'File animasi wajib dipilih.' });
      }
      const { url } = saveBase64Upload('homeAnimation', filename, dataUrl);
      const ext = path.extname(filename).toLowerCase();
      const kind: 'image' | 'video' = ext === '.mp4' || ext === '.webm' ? 'video' : 'image';
      const db = loadDb();
      db.settings.homeAnimationUrl = url;
      db.settings.homeAnimationType = kind;
      if (label) db.settings.homeAnimationLabel = label;
      appendAudit(db, req.user!, 'settings', 'Ganti Animasi Beranda', filename, 'Animasi karakter bawaan Beranda diperbarui oleh admin.');
      saveDb(db);
      res.json({ settings: db.settings, url, type: kind });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal mengunggah animasi.' });
    }
  });

  app.delete('/api/admin/settings/home-animation', authenticate, requireRoles('admin'), (_req: AuthRequest, res: Response) => {
    const db = loadDb();
    delete db.settings.homeAnimationUrl;
    delete db.settings.homeAnimationType;
    delete db.settings.homeAnimationLabel;
    saveDb(db);
    res.json({ settings: db.settings });
  });

  // -------- VITE DEV MIDDLEWARE / PRODUCTION STATIC --------
  app.use((req, res, next) => {
    const p = (req.path || '').toLowerCase();
    if (p === '/pesuling-vscode.zip' || p === '/pesuling-standalone.html') {
      return res.status(403).json({ error: 'Akses khusus Administrator.' });
    }
    next();
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PESULING server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
