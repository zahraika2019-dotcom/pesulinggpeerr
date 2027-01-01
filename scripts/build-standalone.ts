/**
 * Generator: Satu File HTML Mandiri PESULING (public/pesuling-standalone.html)
 * --------------------------------------------------------------------------
 * Menyatukan seluruh tampilan 3D cerah, suara tombol, animasi film EduStory,
 * cek suasana hati, kustomisasi maskot/nama/animasi, serta 12 EduStory,
 * 15 Skenario Simulator, Materi, Kuis, Peer Connect, Reporting Center, dan
 * Pengaturan Admin ke dalam SATU file HTML yang rapi dan mudah diedit di VS Code.
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  SEED_EDUSTORIES,
  SEED_MATERIALS,
  SEED_NOTIFICATIONS,
  SEED_QUIZZES,
  SEED_SCENARIOS,
  SEED_SETTINGS,
  SEED_WHATSAPP_CONTACTS,
} from '../server/seedData.ts';

const ROOT = process.cwd();
const IMG_DIR = path.join(ROOT, 'src', 'assets', 'images');

function toBase64DataUrl(prefix: string): string {
  const files = fs.readdirSync(IMG_DIR);
  const found = files.find((f) => f.startsWith(prefix) && /\.(jpg|jpeg|png|webp)$/i.test(f));
  if (!found) {
    throw new Error(`Gambar tidak ditemukan dengan awalan: ${prefix}`);
  }
  const buf = fs.readFileSync(path.join(IMG_DIR, found));
  return `data:image/jpeg;base64,${buf.toString('base64')}`;
}

const IMAGES = {
  female: toBase64DataUrl('char_female_3d_'),
  male: toBase64DataUrl('char_male_3d_'),
  classroom: toBase64DataUrl('edustory_classroom_'),
  counseling: toBase64DataUrl('edustory_counseling_room_'),
  digital: toBase64DataUrl('edustory_digital_safety_'),
  courtyard: toBase64DataUrl('hero_school_courtyard_'),
};

const VOICES = [
  { id: 'kak_ceria', label: 'Kak Ceria', role: 'Ceria & Lucu', pitch: 1.24, rate: 1.0, gender: 'female' },
  { id: 'kak_bima', label: 'Kak Bima', role: 'Seru & Jenaka', pitch: 0.96, rate: 1.05, gender: 'male' },
  { id: 'kak_rara', label: 'Kak Rara', role: 'Lembut & Hangat', pitch: 1.12, rate: 0.94, gender: 'female' },
  { id: 'kak_nando', label: 'Kak Nando', role: 'Aktif & Semangat', pitch: 1.02, rate: 1.08, gender: 'male' },
  { id: 'kak_sasa', label: 'Kak Sasa', role: 'Imut & Santai', pitch: 1.32, rate: 0.98, gender: 'female' },
  { id: 'pak_bijak', label: 'Pak Bijak', role: 'Tenang & Bijak', pitch: 0.84, rate: 0.9, gender: 'male' },
];

const APP_DATA = {
  settings: {
    ...SEED_SETTINGS,
    mascotFemaleName: SEED_SETTINGS.mascotFemaleName || 'Dinda',
    mascotMaleName: SEED_SETTINGS.mascotMaleName || 'Raka',
    homeAnimationLabel: SEED_SETTINGS.homeAnimationLabel || 'Teman Animasi Harian',
  },
  edustories: SEED_EDUSTORIES,
  scenarios: SEED_SCENARIOS,
  materials: SEED_MATERIALS,
  quizzes: SEED_QUIZZES,
  whatsappContacts: SEED_WHATSAPP_CONTACTS,
  notifications: SEED_NOTIFICATIONS,
  voices: VOICES,
};

// Escape "</script>" safely inside inline JSON
const safeJson = (v: unknown) => JSON.stringify(v).replace(/<\//g, '<\\/');

const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PESULING — Satu File HTML Mandiri (Mudah Diedit di VS Code)</title>
  <!--
    ==========================================================================
    PETUNJUK EDIT CEPAT DI VS CODE
    --------------------------------------------------------------------------
    1. Ganti WARNA & EFEK 3D  -> Cari bagian:  /* [1] TEMA WARNA & GAYA 3D */
    2. Ganti ANIMASI LUCU     -> Cari bagian:  /* [2] ANIMASI KARAKTER & FILM */
    3. Ganti GAMBAR / MASKOT  -> Cari bagian:  const DEFAULT_IMAGES = {
    4. Ganti CERITA / KUIS    -> Cari bagian:  const INITIAL_DATA = {
    5. Ganti EFEK SUARA KLIK  -> Cari bagian:  /* [3] MESIN SUARA 3D (Web Audio) */
    6. Ganti LOGIKA HALAMAN   -> Cari bagian:  /* [4] TAMPILAN & LOGIKA APLIKASI */

    File ini bisa langsung dibuka di browser (klik 2x) tanpa server & tanpa npm!
    Semua perubahan suasana hati, nama/foto maskot, animasi, progress, laporan,
    dan permintaan Peer Connect tersimpan otomatis di localStorage browser.
    ==========================================================================
  -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet" />

  <style>
    /* =====================================================================
       [1] TEMA WARNA & GAYA 3D (Ubah kode warna di bawah ini sesuka hati!)
       ===================================================================== */
    :root {
      --bg-base: #f4f7ff;
      --ink: #182230;
      --muted: #475569;
      --line: #e2e8f0;
      --pink: #e11d48;
      --blue: #0284c7;
      --violet: #7c3aed;
      --amber: #d97706;
      --teal: #0d9488;
      --radius: 22px;
      --font-display: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
      --font-body: "DM Sans", system-ui, -apple-system, sans-serif;
    }

    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; font-family: var(--font-body); color: var(--ink); min-height: 100vh; }
    h1, h2, h3, h4 { font-family: var(--font-display); margin: 0; line-height: 1.25; }
    p { margin: 0; }
    button, input, select, textarea { font-family: inherit; }
    img { display: block; max-width: 100%; }

    /* Latar belakang gradasi multi-warna bergerak lembut */
    body.pesuling-canvas {
      background-color: var(--bg-base);
      background-image:
        radial-gradient(at 4% 6%, rgba(56, 189, 248, 0.36) 0px, transparent 38%),
        radial-gradient(at 96% 8%, rgba(244, 63, 94, 0.28) 0px, transparent 36%),
        radial-gradient(at 88% 88%, rgba(139, 92, 246, 0.3) 0px, transparent 40%),
        radial-gradient(at 10% 90%, rgba(251, 191, 36, 0.32) 0px, transparent 38%),
        radial-gradient(at 52% 45%, rgba(45, 212, 191, 0.22) 0px, transparent 46%);
      background-size: 160% 160%;
      animation: auroraShift 18s ease-in-out infinite;
    }

    /* Tombol 3D Timbul (Bisa membal & turun saat ditekan!) */
    .btn-3d {
      border: none;
      border-radius: 16px;
      padding: 11px 18px;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      text-decoration: none;
      transition: transform 140ms cubic-bezier(.22,1,.36,1), box-shadow 140ms ease, filter 140ms ease;
      box-shadow: 0 5px 0 rgba(15,23,42,.15), inset 0 2px 0 rgba(255,255,255,.4);
    }
    .btn-3d:hover:not(:disabled) { transform: translateY(-2px) scale(1.015); filter: brightness(1.04); }
    .btn-3d:active:not(:disabled) { transform: translateY(3px) scale(.985); box-shadow: 0 2px 0 rgba(15,23,42,.15); }
    .btn-3d:disabled { opacity: .55; cursor: not-allowed; }

    .btn-pink   { background: linear-gradient(135deg,#ff3d81,#fb7185 55%,#f59e0b); color:#fff; box-shadow:0 5px 0 #be123c,0 10px 22px -8px rgba(244,63,94,.55),inset 0 2px 0 rgba(255,255,255,.42); }
    .btn-blue   { background: linear-gradient(135deg,#0284c7,#0ea5e9 55%,#06b6d4); color:#fff; box-shadow:0 5px 0 #075985,0 10px 22px -8px rgba(14,165,233,.55),inset 0 2px 0 rgba(255,255,255,.45); }
    .btn-violet { background: linear-gradient(135deg,#7c3aed,#8b5cf6 55%,#ec4899); color:#fff; box-shadow:0 5px 0 #5b21b6,0 10px 22px -8px rgba(139,92,246,.55),inset 0 2px 0 rgba(255,255,255,.45); }
    .btn-amber  { background: linear-gradient(135deg,#f59e0b,#fbbf24 55%,#fb7185); color:#451a03; box-shadow:0 5px 0 #b45309,0 10px 22px -8px rgba(245,158,11,.5),inset 0 2px 0 rgba(255,255,255,.6); }
    .btn-teal   { background: linear-gradient(135deg,#0d9488,#14b8a6 55%,#06b6d4); color:#fff; box-shadow:0 5px 0 #115e59,0 10px 22px -8px rgba(20,184,166,.5),inset 0 2px 0 rgba(255,255,255,.42); }
    .btn-rainbow{ background: linear-gradient(110deg,#0ea5e9,#8b5cf6 38%,#ec4899 72%,#f59e0b); color:#fff; box-shadow:0 6px 0 #6d28d9,0 14px 26px -10px rgba(236,72,153,.55),inset 0 2px 0 rgba(255,255,255,.45); }
    .btn-soft   { background: #fff; color: #334155; border: 2px solid #e2e8f0; box-shadow: 0 4px 0 rgba(100,116,139,.2); }

    /* Kartu 3D Mengambang */
    .card-3d {
      background: #fff;
      border-radius: var(--radius);
      border: 2px solid #fff;
      padding: 20px;
      transition: transform 220ms cubic-bezier(.22,1,.36,1), box-shadow 220ms ease;
      box-shadow: 0 7px 0 rgba(148,163,184,.24), 0 18px 34px -20px rgba(30,41,59,.22), inset 0 2px 0 rgba(255,255,255,.9);
    }
    .card-3d:hover { transform: perspective(900px) translateY(-3px) rotateX(1deg); }
    .c-sky    { border-color: #7dd3fc; box-shadow: 0 7px 0 #7dd3fc, 0 18px 32px -18px rgba(14,165,233,.36); }
    .c-pink   { border-color: #fda4af; box-shadow: 0 7px 0 #fda4af, 0 18px 32px -18px rgba(244,63,94,.36); }
    .c-violet { border-color: #c4b5fd; box-shadow: 0 7px 0 #c4b5fd, 0 18px 32px -18px rgba(124,58,237,.36); }
    .c-amber  { border-color: #fcd34d; box-shadow: 0 7px 0 #fcd34d, 0 18px 32px -18px rgba(245,158,11,.36); }
    .c-mint   { border-color: #5eead4; box-shadow: 0 7px 0 #5eead4, 0 18px 32px -18px rgba(20,184,166,.36); }

    /* Tata letak responsif */
    .shell { display: flex; min-height: 100vh; }
    .sidebar {
      width: 256px; flex-shrink: 0; background: rgba(255,255,255,.95);
      border-right: 2px solid #e0e7ff; display: flex; flex-direction: column;
      position: sticky; top: 0; height: 100vh; overflow-y: auto; z-index: 30;
    }
    .main-wrap { flex: 1; min-width: 0; display: flex; flex-direction: column; }
    .topbar {
      position: sticky; top: 0; z-index: 20; background: rgba(255,255,255,.9);
      backdrop-filter: blur(10px); border-bottom: 2px solid #e0e7ff;
      padding: 12px 24px; display: flex; align-items: center; justify-content: space-between; gap: 12px;
      box-shadow: 0 6px 22px -16px rgba(124,58,237,.35);
    }
    .content { width: 100%; max-width: 1240px; margin: 0 auto; padding: 24px; display: grid; gap: 22px; }
    .grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
    .grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
    .grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
    .grid-12 { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 18px; }
    .col-7 { grid-column: span 7; }
    .col-5 { grid-column: span 5; }
    .col-6 { grid-column: span 6; }

    @media (max-width: 960px) {
      .sidebar { position: fixed; left: -270px; transition: left .2s ease; box-shadow: 8px 0 30px rgba(15,23,42,.2); }
      .sidebar.open { left: 0; }
      .grid-2, .grid-3, .grid-4 { grid-template-columns: 1fr; }
      .col-7, .col-5, .col-6 { grid-column: span 12; }
    }

    .nav-btn {
      width: 100%; border: none; background: transparent; padding: 11px 14px;
      border-radius: 14px; font-weight: 700; font-size: 13px; color: #475569;
      display: flex; align-items: center; gap: 10px; cursor: pointer; text-align: left;
      transition: transform .15s ease, background .15s ease;
    }
    .nav-btn:hover { background: linear-gradient(90deg,#f0f9ff,#fff1f2); transform: translateX(4px); color: #182230; }

    .field {
      width: 100%; padding: 10px 14px; border-radius: 14px; border: 2px solid #cbd5e1;
      background: #fff; font-size: 13px; color: var(--ink);
    }
    .field:focus { outline: none; border-color: var(--violet); box-shadow: 0 0 0 3px rgba(124,58,237,.16); }

    .sticker-3d {
      position: absolute; width: 38px; height: 38px; border-radius: 999px; border: none;
      background: rgba(255,255,255,.95); font-size: 18px; cursor: pointer;
      display: grid; place-items: center;
      box-shadow: 0 5px 0 rgba(124,58,237,.18), 0 10px 18px -6px rgba(15,23,42,.22), inset 0 2px 3px #fff;
      transition: transform .15s ease;
    }
    .sticker-3d:hover { transform: scale(1.26) rotate(-8deg); }

    .mascot-ring {
      border-radius: 999px; padding: 6px; display: inline-block; cursor: pointer; border: none;
      transition: transform .18s ease;
    }
    .mascot-ring.female {
      background: linear-gradient(145deg,#fb7185,#f472b6,#fbbf24);
      box-shadow: 0 8px 0 #be123c, 0 16px 26px -10px rgba(225,29,72,.55);
    }
    .mascot-ring.male {
      background: linear-gradient(145deg,#38bdf8,#60a5fa,#34d399);
      box-shadow: 0 8px 0 #0369a1, 0 16px 26px -10px rgba(2,132,199,.55);
    }
    .mascot-ring img { border-radius: 999px; border: 4px solid #fff; object-fit: cover; object-position: top; }

    /* Mood Emoji Grid */
    .mood-grid { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 8px; position: relative; }
    @media (max-width: 700px) { .mood-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
    .mood-btn {
      padding: 10px 6px; border-radius: 16px; border: 2px solid #e2e8f0; background: #fff;
      display: flex; flex-direction: column; align-items: center; gap: 4px; cursor: pointer;
      font-size: 11px; font-weight: 700; color: #475569;
      box-shadow: 0 4px 0 rgba(100,116,139,.18);
      transition: transform .15s ease, box-shadow .15s ease;
    }
    .mood-btn .em { font-size: 24px; line-height: 1; }
    .mood-btn.active { border-color: #f59e0b; background: #fef3c7; color: #92400e; transform: scale(1.06); }

    /* =====================================================================
       [2] ANIMASI KARAKTER & FILM PENDEK EDUSTORY
       ===================================================================== */
    @keyframes auroraShift { 0%,100%{background-position:0% 50%} 50%{background-position:100% 50%} }
    @keyframes bouncyHop { 0%,100%{transform:translateY(0) rotate(0)} 35%{transform:translateY(-8px) rotate(-3deg)} 65%{transform:translateY(-2px) rotate(2deg)} }
    @keyframes floatCloud { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-9px) translateX(4px)} }
    @keyframes squish3D { 0%{transform:scale(1,1)} 25%{transform:scale(1.16,.84) rotate(-5deg)} 50%{transform:scale(.9,1.16) rotate(4deg)} 75%{transform:scale(1.05,.96)} 100%{transform:scale(1,1)} }
    @keyframes filmDrift { 0%{transform:scale(1.04) translate(0,0)} 50%{transform:scale(1.11) translate(-1.8%,-1.2%)} 100%{transform:scale(1.04) translate(0,0)} }
    @keyframes walkLeft { 0%{opacity:0;transform:translateX(-58px) translateY(14px) rotate(-6deg)} 60%{opacity:1;transform:translateX(8px) translateY(-6px)} 100%{opacity:1;transform:translateX(0) translateY(0)} }
    @keyframes walkRight { 0%{opacity:0;transform:translateX(58px) translateY(14px) rotate(6deg)} 60%{opacity:1;transform:translateX(-8px) translateY(-6px)} 100%{opacity:1;transform:translateX(0) translateY(0)} }
    @keyframes filmTalk { 0%,100%{transform:translateY(0) scale(1)} 25%{transform:translateY(-7px) scale(1.04)} 50%{transform:translateY(-2px) rotate(2deg)} 75%{transform:translateY(-9px) scale(1.04)} }
    @keyframes eqBar { 0%,100%{transform:scaleY(.3)} 50%{transform:scaleY(1)} }
    @keyframes speechRipple { 0%{transform:scale(.96);opacity:.75} 100%{transform:scale(1.4);opacity:0} }
    @keyframes moodFloat { 0%{opacity:0;transform:translateY(10px) scale(.8)} 30%{opacity:1;transform:translateY(-8px) scale(1.12)} 100%{opacity:0;transform:translateY(-40px) scale(.85)} }
    @keyframes confettiPop { 0%{opacity:1;transform:translate(0,0) scale(1)} 100%{opacity:0;transform:translate(var(--tx),var(--ty)) scale(.45) rotate(220deg)} }

    .anim-hop { animation: bouncyHop 2.8s ease-in-out infinite; }
    .anim-cloud { animation: floatCloud 4.4s ease-in-out infinite; }
    .anim-squish { animation: squish3D .55s cubic-bezier(.22,1,.36,1); }
    .anim-paused { animation-play-state: paused !important; }

    /* Panggung Theater EduStory */
    .stage {
      position: relative; width: 100%; aspect-ratio: 16 / 9; background: #182230;
      border-radius: 22px 22px 0 0; overflow: hidden;
    }
    .stage-bg { width: 100%; height: 100%; object-fit: cover; animation: filmDrift 16s ease-in-out infinite; }
    .stage-scrim { position: absolute; inset: 0; background: linear-gradient(to top, rgba(24,34,48,.88), rgba(24,34,48,.22) 55%, rgba(24,34,48,.16)); }
    .stage-chars {
      position: absolute; inset-inline: 24px; bottom: 112px;
      display: flex; align-items: flex-end; justify-content: center; gap: 48px; pointer-events: none;
    }
    .stage-actor { position: relative; display: flex; flex-direction: column; align-items: center; }
    .stage-actor.left { animation: walkLeft .75s cubic-bezier(.22,1,.36,1) both; }
    .stage-actor.right { animation: walkRight .75s cubic-bezier(.22,1,.36,1) both; }
    .stage-avatar {
      width: 118px; height: 118px; border-radius: 999px; border: 4px solid #fff;
      overflow: hidden; box-shadow: 0 14px 30px rgba(0,0,0,.35); background: #f1f5f9;
    }
    .stage-actor.left .stage-avatar { animation: filmTalk 1.55s ease-in-out infinite; }
    .stage-actor.right .stage-avatar { width: 96px; height: 96px; animation: floatCloud 3.2s ease-in-out infinite; }
    .stage-ripple {
      position: absolute; inset: 0; border-radius: 999px; border: 4px solid #fde68a;
      animation: speechRipple 1.6s ease-out infinite;
    }
    .stage-mood {
      position: absolute; top: -30px; right: 2px; font-size: 24px;
      filter: drop-shadow(0 4px 8px rgba(0,0,0,.35));
      animation: moodFloat 2.4s ease-in-out infinite;
    }
    .stage-sub {
      position: absolute; inset-inline: 20px; bottom: 16px; display: grid; gap: 8px;
      max-width: 780px; margin: 0 auto;
    }
    .eq { display: inline-flex; align-items: flex-end; gap: 2px; height: 12px; }
    .eq span { width: 3px; height: 100%; border-radius: 99px; transform-origin: bottom; animation: eqBar .7s ease-in-out infinite; }
    .eq span:nth-child(2) { animation-delay: .2s; }
    .eq span:nth-child(3) { animation-delay: .4s; }

    .confetti { position: absolute; width: 10px; height: 10px; border-radius: 999px; pointer-events: none; animation: confettiPop .85s ease-out forwards; }

    .grad-text {
      background: linear-gradient(90deg, #0284c7, #7c3aed, #ec4899);
      -webkit-background-clip: text; background-clip: text; color: transparent;
    }
    .badge-txt { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 999px; background: #fff; box-shadow: 0 2px 6px rgba(15,23,42,.08); }
    .progress-bar { width: 100%; height: 10px; background: #e2e8f0; border-radius: 999px; overflow: hidden; }
    .progress-bar > div { height: 100%; border-radius: 999px; transition: width .3s ease; }
    .toast {
      position: fixed; bottom: 22px; right: 22px; z-index: 90; max-width: 340px;
      background: #182230; color: #fff; padding: 12px 16px; border-radius: 16px;
      font-size: 13px; font-weight: 600; box-shadow: 0 14px 30px rgba(15,23,42,.35);
    }
    .hidden { display: none !important; }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation: none !important; transition: none !important; }
    }
  </style>
</head>
<body class="pesuling-canvas">
  <div id="app"></div>
  <div id="toast" class="toast hidden"></div>

  <script>
    /* =====================================================================
       DATA GAMBAR 3D & KONTEN AWAL (Otomatis tertanam — offline 100%!)
       ===================================================================== */
    const DEFAULT_IMAGES = ${safeJson(IMAGES)};
    const INITIAL_DATA = ${safeJson(APP_DATA)};

    const MOODS = [
      { key: 'happy',    emoji: '😄', label: 'Senang',     reply: 'Ikut senang mendengarnya! Bagikan energi baikmu ke teman-teman hari ini ya.' },
      { key: 'excited',  emoji: '🤩', label: 'Semangat',   reply: 'Wah, semangatmu keren banget! Yuk coba EduStory atau Simulator hari ini.' },
      { key: 'calm',     emoji: '😌', label: 'Tenang',     reply: 'Hati yang tenang bikin belajar lebih nyaman. Pertahankan suasana positif ini!' },
      { key: 'okay',     emoji: '🙂', label: 'Biasa Saja', reply: 'Hari yang santai juga berharga. Semoga harimu makin cerah sebentar lagi!' },
      { key: 'sad',      emoji: '😢', label: 'Sedih',      reply: 'Tidak apa-apa kalau terasa berat. Kamu nggak sendirian — mau cerita ke Guru BK atau Agen?', support: true },
      { key: 'angry',    emoji: '😠', label: 'Kesal',      reply: 'Tarik napas pelan yuk. Kalau ada yang mengganggu di sekolah, kamu boleh menceritakannya.', support: true },
      { key: 'anxious',  emoji: '😰', label: 'Cemas',      reply: 'Pelan-pelan saja ya, kamu sudah berusaha baik. Jangan ragu mencari teman cerita aman.', support: true },
      { key: 'confused', emoji: '🤔', label: 'Bingung',    reply: 'Lagi banyak dipikirkan ya? Kamu bisa ngobrol bareng Agen Peer Support untuk mencari solusi.' },
    ];

    const STICKERS = [
      { id: 'plane',   emoji: '✈️', pos: 'top:12px;left:12px;',     cheer: 'Melesat terus, semangat belajar!' },
      { id: 'cloud',   emoji: '☁️', pos: 'top:12px;right:48px;',    cheer: 'Hari ini langitmu cerah!' },
      { id: 'star',    emoji: '⭐', pos: 'bottom:16px;left:16px;',  cheer: 'Kamu bintang kebaikan di kelas!' },
      { id: 'heart',   emoji: '💖', pos: 'bottom:14px;right:14px;', cheer: 'Saling peduli bikin sekolah hangat!' },
      { id: 'rainbow', emoji: '🌈', pos: 'top:54px;left:50%;transform:translateX(-50%);', cheer: 'Kamu berharga apa adanya!' },
    ];

    const CHEERS = [
      'Hai! Senang banget ketemu kamu hari ini!',
      'Satu kebaikan kecil bisa bikin hari temanmu cerah.',
      'Kalau lagi capek, istirahat sebentar itu nggak apa-apa kok.',
      'Kamu hebat sudah berani belajar dan peduli sesama!',
    ];

    /* =====================================================================
       [3] MESIN SUARA 3D (Web Audio API — tanpa file MP3 luar!)
       ===================================================================== */
    const STORE_KEY = 'pesuling_single_html_v2';
    let audioCtx = null;

    function getAudioCtx() {
      if (!state.sfxOn) return null;
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      if (!audioCtx) audioCtx = new Ctor();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      return audioCtx;
    }

    function tone(freq, opts = {}) {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime + (opts.delay || 0);
      const dur = opts.dur || 0.16;
      const osc = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = opts.type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      if (opts.endFreq) osc.frequency.exponentialRampToValueAtTime(opts.endFreq, now + dur);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(2800, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(opts.gain || 0.1, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(flt); flt.connect(g); g.connect(ctx.destination);
      osc.start(now); osc.stop(now + dur + 0.02);
    }

    const SFX = {
      pop(shift = 1) { tone(360 * shift, { endFreq: 700 * shift, dur: 0.095, gain: 0.09 }); },
      boing(gender = 'female') {
        const b = gender === 'female' ? 392 : 294;
        tone(b * 0.72, { endFreq: b * 1.48, dur: 0.15, gain: 0.11 });
        tone(b * 1.48, { endFreq: b * 1.15, type: 'triangle', delay: 0.1, dur: 0.14, gain: 0.065 });
      },
      chime() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, { type: 'triangle', delay: i * 0.055, dur: 0.28, gain: 0.075 })); },
      nav(i = 0) { const s = [392, 440, 493.88, 523.25, 587.33, 659.25, 783.99]; tone(s[i % s.length], { dur: 0.13, gain: 0.085 }); },
      mood(k) {
        if (k === 'excited') return SFX.chime();
        if (k === 'happy') { tone(523.25, { type: 'triangle' }); tone(659.25, { type: 'triangle', delay: 0.08 }); tone(783.99, { delay: 0.16 }); return; }
        if (k === 'sad') { tone(440, { dur: 0.28, gain: 0.07 }); tone(349.23, { delay: 0.16, dur: 0.34, gain: 0.07 }); return; }
        if (k === 'angry') { tone(260, { endFreq: 190, type: 'triangle', dur: 0.18 }); return; }
        SFX.pop(k === 'calm' ? 0.85 : 1.12);
      },
      sticker(id) {
        if (id === 'star') return SFX.chime();
        if (id === 'plane') return tone(340, { endFreq: 980, dur: 0.22 });
        if (id === 'heart') { tone(523.25, { dur: 0.12 }); tone(659.25, { delay: 0.09, dur: 0.2 }); return; }
        SFX.pop(1.22);
      }
    };

    /* =====================================================================
       STATE LOKAL (Otomatis disimpan ke localStorage)
       ===================================================================== */
    function loadSaved() {
      try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch { return {}; }
    }
    const saved = loadSaved();

    const state = {
      user: saved.user || null, // null = halaman login
      tab: saved.tab || 'dashboard',
      sfxOn: saved.sfxOn !== undefined ? saved.sfxOn : true,
      settings: { ...INITIAL_DATA.settings, ...(saved.settings || {}) },
      mascots: {
        femaleUrl: saved.mascots?.femaleUrl || DEFAULT_IMAGES.female,
        maleUrl: saved.mascots?.maleUrl || DEFAULT_IMAGES.male,
        iconUrl: saved.mascots?.iconUrl || '',
        femaleName: saved.mascots?.femaleName || INITIAL_DATA.settings.mascotFemaleName || 'Dinda',
        maleName: saved.mascots?.maleName || INITIAL_DATA.settings.mascotMaleName || 'Raka',
        homeAnimUrl: saved.mascots?.homeAnimUrl || '',
        homeAnimType: saved.mascots?.homeAnimType || '',
      },
      personalAnimUrl: saved.personalAnimUrl || '',
      personalAnimType: saved.personalAnimType || '',
      moodLogs: saved.moodLogs || [],
      selectedMood: null,
      completedStories: saved.completedStories || {},
      completedMaterials: saved.completedMaterials || [],
      quizScores: saved.quizScores || {},
      simScores: saved.simScores || {},
      peerRequests: saved.peerRequests || [],
      reports: saved.reports || [],
      // Runtime UI state
      drawerOpen: false,
      mascotBubble: '',
      stickerCheer: '',
      loginGender: 'female',
      storyFilter: 'Semua',
      openStoryId: null,
      player: { playing: false, sceneIdx: 0, volume: 0.85, muted: false, showSub: true, voiceId: 'kak_ceria' },
      simLevel: 'all',
      openSimId: null,
      simChoice: null,
      openMatId: INITIAL_DATA.materials[0]?.id || '',
      openQuizId: null,
      quizAnswers: [],
      quizResult: null,
    };

    function persist() {
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify({
          user: state.user,
          tab: state.tab,
          sfxOn: state.sfxOn,
          settings: state.settings,
          mascots: state.mascots,
          personalAnimUrl: state.personalAnimUrl,
          personalAnimType: state.personalAnimType,
          moodLogs: state.moodLogs,
          completedStories: state.completedStories,
          completedMaterials: state.completedMaterials,
          quizScores: state.quizScores,
          simScores: state.simScores,
          peerRequests: state.peerRequests,
          reports: state.reports,
        }));
      } catch (err) {
        toast('Penyimpanan lokal penuh. Coba gunakan gambar/animasi yang lebih kecil.');
      }
    }

    function esc(s) {
      return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    }

    let toastTimer = null;
    function toast(msg) {
      const el = document.getElementById('toast');
      el.textContent = msg;
      el.classList.remove('hidden');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.add('hidden'), 2800);
    }

    function getBackdrop(name) {
      if (name === 'classroom') return DEFAULT_IMAGES.classroom;
      if (name === 'counseling') return DEFAULT_IMAGES.counseling;
      if (name === 'digital') return DEFAULT_IMAGES.digital;
      return DEFAULT_IMAGES.courtyard;
    }
    function getMascotImg(gender) {
      return gender === 'male' ? state.mascots.maleUrl : state.mascots.femaleUrl;
    }
    function buildWaUrl(phone, text) {
      const clean = String(phone || '').replace(/\\D/g, '');
      return 'https://wa.me/' + clean + '?text=' + encodeURIComponent(text || 'Halo, saya ingin berkonsultasi.');
    }

    /* Pemutaran 1 Narasi Utuh (berhenti seketika saat Jeda / Bisukan!) */
    let storyTimer = null;
    function stopNarration() {
      state.player.playing = false;
      clearInterval(storyTimer);
      storyTimer = null;
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    }

    function startNarration(story) {
      stopNarration();
      state.player.playing = true;
      const scenes = story.scenes || [];
      const voiceMeta = INITIAL_DATA.voices.find(v => v.id === state.player.voiceId) || INITIAL_DATA.voices[0];
      const fullText = [
        story.title + '.',
        story.narrationFull || '',
        ...scenes.map(sc => (sc.speaker ? sc.speaker + ' berkata: ' + sc.dialogue : sc.dialogue || '')),
        story.moralMessage ? 'Pesan moralnya adalah: ' + story.moralMessage : ''
      ].join(' ');

      if ('speechSynthesis' in window) {
        const u = new SpeechSynthesisUtterance(fullText);
        u.lang = 'id-ID';
        u.pitch = voiceMeta.pitch;
        u.rate = voiceMeta.rate;
        u.volume = state.player.muted ? 0 : state.player.volume;
        const idVoice = window.speechSynthesis.getVoices().find(v => (v.lang || '').toLowerCase().startsWith('id'));
        if (idVoice) u.voice = idVoice;
        u.onend = () => {
          state.player.playing = false;
          state.completedStories[story.id] = true;
          clearInterval(storyTimer);
          persist();
          render();
        };
        window.speechSynthesis.speak(u);
      }

      storyTimer = setInterval(() => {
        if (!state.player.playing) return clearInterval(storyTimer);
        if (scenes.length > 1) {
          state.player.sceneIdx = (state.player.sceneIdx + 1) % scenes.length;
          render();
        }
      }, 6500);
      render();
    }

    function toggleStoryPlay(story) {
      if (state.player.playing) {
        stopNarration();
        render();
      } else {
        startNarration(story);
      }
    }

    function readUpload(file, maxMb, cb) {
      if (!file) return;
      if (file.size > maxMb * 1024 * 1024) return toast('Ukuran file maksimal ' + maxMb + ' MB.');
      const reader = new FileReader();
      reader.onload = () => cb(String(reader.result || ''), file.type.startsWith('video/') ? 'video' : 'image');
      reader.readAsDataURL(file);
    }

    /* =====================================================================
       [4] TAMPILAN & LOGIKA APLIKASI
       ===================================================================== */
    function render() {
      const root = document.getElementById('app');
      if (!state.user) {
        root.innerHTML = viewLogin();
        return;
      }

      const isAdmin = state.user.role === 'admin';
      const navItems = [
        { id: 'dashboard', label: 'Beranda', cls: 'btn-blue', icon: '🏠' },
        { id: 'edustory', label: 'EduStory', cls: 'btn-pink', icon: '🎬' },
        { id: 'simulator', label: 'Simulator', cls: 'btn-violet', icon: '🧭' },
        { id: 'materials', label: 'Materi', cls: 'btn-amber', icon: '📚' },
        { id: 'quizzes', label: 'Kuis', cls: 'btn-teal', icon: '✅' },
        { id: 'peer', label: 'Peer Connect', cls: 'btn-blue', icon: '💬' },
        { id: 'report', label: 'Reporting Center', cls: 'btn-pink', icon: '🛡️' },
        ...(isAdmin ? [{ id: 'settings', label: 'Pengaturan Admin', cls: 'btn-violet', icon: '⚙️' }] : []),
      ];

      let bodyHtml = '';
      if (state.tab === 'dashboard') bodyHtml = viewDashboard();
      else if (state.tab === 'edustory') bodyHtml = state.openStoryId ? viewStoryPlayer() : viewStoryList();
      else if (state.tab === 'simulator') bodyHtml = state.openSimId ? viewSimPlayer() : viewSimList();
      else if (state.tab === 'materials') bodyHtml = viewMaterials();
      else if (state.tab === 'quizzes') bodyHtml = state.openQuizId ? viewQuizRun() : viewQuizList();
      else if (state.tab === 'peer') bodyHtml = viewPeer();
      else if (state.tab === 'report') bodyHtml = viewReport();
      else if (state.tab === 'settings' && isAdmin) bodyHtml = viewAdminSettings();

      root.innerHTML = \`
        <div class="shell">
          <aside class="sidebar \${state.drawerOpen ? 'open' : ''}">
            <div style="padding:16px;border-bottom:2px solid #f1f5f9;background:linear-gradient(90deg,#fff1f2,#fef3c7,#e0f2fe);display:flex;align-items:center;gap:10px;cursor:pointer;" onclick="SFX.boing('female');goTab('dashboard')">
              \${brandLogoHtml(32)}
              <div style="min-width:0;">
                <div class="grad-text" style="font-family:var(--font-display);font-weight:800;font-size:16px;">\${esc(state.settings.appName)}</div>
                <div style="font-size:11px;color:#475569;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">\${esc(state.settings.schoolName)}</div>
              </div>
            </div>
            <nav style="padding:12px;display:grid;gap:6px;flex:1;">
              \${navItems.map((it, i) => \`
                <button class="\${state.tab === it.id ? 'btn-3d ' + it.cls : 'nav-btn'}" style="\${state.tab === it.id ? 'width:100%;justify-content:flex-start;' : ''}" onclick="SFX.nav(\${i});goTab('\${it.id}')">
                  <span>\${it.icon}</span><span>\${it.label}</span>
                </button>
              \`).join('')}
            </nav>
            <div style="padding:14px;border-top:2px solid #f1f5f9;display:grid;gap:8px;">
              <div style="display:flex;align-items:center;gap:10px;">
                <img src="\${getMascotImg(state.user.gender)}" style="width:36px;height:36px;border-radius:999px;object-fit:cover;object-position:top;border:2px solid #fff;box-shadow:0 3px 8px rgba(0,0,0,.12)" />
                <div style="min-width:0;">
                  <div style="font-size:12px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">\${esc(state.user.name)}</div>
                  <div style="font-size:11px;color:#64748b;">\${esc(state.user.roleLabel)}</div>
                </div>
              </div>
              <button class="btn-3d btn-soft" style="width:100%;" onclick="logout()">Keluar</button>
            </div>
          </aside>

          <div class="main-wrap">
            <header class="topbar">
              <div style="display:flex;align-items:center;gap:10px;">
                <button class="btn-3d btn-soft" style="padding:6px 10px;" onclick="state.drawerOpen=!state.drawerOpen;render()">☰</button>
                <span class="grad-text" style="font-family:var(--font-display);font-weight:800;font-size:16px;">\${esc((navItems.find(x=>x.id===state.tab)||{}).label || 'PESULING')}</span>
              </div>
              <div style="display:flex;align-items:center;gap:10px;">
                <button class="btn-3d \${state.sfxOn ? 'btn-teal' : 'btn-soft'}" style="padding:7px 12px;font-size:12px;" onclick="toggleSfx()">
                  \${state.sfxOn ? '🔊 Suara Aktif' : '🔇 Senyap'}
                </button>
              </div>
            </header>
            <main class="content">\${bodyHtml}</main>
          </div>
        </div>
      \`;
    }

    function brandLogoHtml(sz) {
      if (state.mascots.iconUrl) {
        return \`<img src="\${state.mascots.iconUrl}" style="width:\${sz+6}px;height:\${sz+6}px;border-radius:12px;object-fit:cover;border:2px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,.15)" />\`;
      }
      return \`<span style="display:inline-flex;align-items:center;flex-shrink:0;">
        <img src="\${state.mascots.femaleUrl}" style="width:\${sz}px;height:\${sz}px;border-radius:999px;object-fit:cover;object-position:top;border:2px solid #fff;" />
        <img src="\${state.mascots.maleUrl}" style="width:\${sz}px;height:\${sz}px;border-radius:999px;object-fit:cover;object-position:top;border:2px solid #fff;margin-left:-10px;" />
      </span>\`;
    }

    function viewLogin() {
      return \`
        <div style="min-height:100vh;display:flex;flex-direction:column;padding:20px;max-width:1160px;margin:0 auto;justify-content:center;gap:20px;">
          <header style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
            <div style="display:flex;align-items:center;gap:10px;cursor:pointer;" onclick="SFX.boing('female')">
              \${brandLogoHtml(38)}
              <span class="grad-text" style="font-family:var(--font-display);font-weight:800;font-size:22px;">\${esc(state.settings.appName)}</span>
            </div>
            <span class="badge-txt" style="padding:7px 14px;color:#334155;">\${esc(state.settings.schoolName)}</span>
          </header>

          <div class="grid-12" style="align-items:stretch;">
            <section class="col-6 card-3d c-violet" style="position:relative;overflow:hidden;background:linear-gradient(145deg,#fff1f2,#fef3c7,#e0f2fe);padding:32px;display:flex;flex-direction:column;justify-content:space-between;gap:20px;">
              \${STICKERS.map((s,i)=>\`<button class="sticker-3d anim-cloud" style="\${s.pos};animation-delay:\${i*.4}s" onclick="SFX.sticker('\${s.id}');toast('\${s.cheer}')">\${s.emoji}</button>\`).join('')}
              <div style="position:relative;z-index:2;">
                <p style="font-size:12px;font-weight:800;color:#db2777;margin-bottom:8px;">Ruang Aman · Ceria · 3D · Anti-Bullying</p>
                <h1 style="font-size:32px;font-weight:800;">Sekolah lebih hangat saat kita saling mendengar</h1>
                <p style="font-size:14px;color:#334155;margin-top:10px;line-height:1.6;">\${esc(state.settings.tagline)}</p>
              </div>
              <div style="display:flex;justify-content:center;gap:22px;padding:10px 0;position:relative;z-index:2;">
                <button class="mascot-ring female anim-hop" onclick="SFX.boing('female');state.loginGender='female';toast('\${esc(state.mascots.femaleName)}: Hai! Selamat datang!');render()">
                  <img src="\${state.mascots.femaleUrl}" style="width:118px;height:118px;" />
                </button>
                <button class="mascot-ring male anim-hop" style="animation-delay:.5s" onclick="SFX.boing('male');state.loginGender='male';toast('\${esc(state.mascots.maleName)}: Halo! Aku siap menemani!');render()">
                  <img src="\${state.mascots.maleUrl}" style="width:118px;height:118px;" />
                </button>
              </div>
              <div style="display:flex;justify-content:center;gap:14px;font-size:12px;font-weight:800;">
                <span class="badge-txt" style="color:#be123c;">\${esc(state.mascots.femaleName)} · Perempuan</span>
                <span class="badge-txt" style="color:#0369a1;">\${esc(state.mascots.maleName)} · Laki-laki</span>
              </div>
            </section>

            <section class="col-6 card-3d c-sky" style="padding:32px;display:flex;flex-direction:column;justify-content:center;gap:18px;">
              <div>
                <h2 style="font-size:26px;font-weight:800;">Masuk ke PESULING</h2>
                <p style="font-size:13px;color:#475569;margin-top:6px;">Mode 1-File HTML Mandiri untuk diedit langsung di VS Code. Pilih peran untuk masuk:</p>
              </div>
              <div style="display:grid;gap:10px;">
                <button class="btn-3d btn-pink" onclick="loginAs('siswa','Raka Pratama','Siswa','male')">🎒 Masuk sebagai Siswa</button>
                <button class="btn-3d btn-blue" onclick="loginAs('agen','Nisa Rahmawati','Agen Peer Support','female')">🤝 Masuk sebagai Agen Peer Support</button>
                <button class="btn-3d btn-teal" onclick="loginAs('guru_bk','Budi Santoso, S.Pd','Guru BK','male')">🎓 Masuk sebagai Guru BK</button>
                <button class="btn-3d btn-violet" onclick="loginAs('admin','Administrator','Admin Sekolah','female')">⚙️ Masuk sebagai Admin (Atur Maskot & Nama)</button>
              </div>
              <p style="font-size:12px;color:#64748b;line-height:1.5;">
                Tips VS Code: Buka file HTML ini, gunakan <strong>Ctrl+F</strong> lalu cari kata <code>[1] TEMA WARNA</code>, <code>[2] ANIMASI</code>, atau <code>[3] MESIN SUARA</code> untuk memodifikasi dengan mudah.
              </p>
            </section>
          </div>
        </div>
      \`;
    }

    function viewDashboard() {
      const doneStories = Object.keys(state.completedStories).length;
      const doneSim = Object.keys(state.simScores).length;
      const activeAnimUrl = state.personalAnimUrl || state.mascots.homeAnimUrl;
      const activeAnimType = state.personalAnimUrl ? state.personalAnimType : state.mascots.homeAnimType;
      const primaryBk = state.settings.whatsappBk || INITIAL_DATA.whatsappContacts.find(c => c.roleType === 'guru_bk') || { phone: '6281234567890', defaultMessage: 'Halo Guru BK, saya ingin berkonsultasi.' };
      const moodMeta = MOODS.find(m => m.key === state.selectedMood);

      return \`
        <!-- Hero 3D + Stiker Lucu -->
        <section class="grid-12 card-3d c-pink" style="padding:0;overflow:hidden;">
          <div class="col-7" style="padding:28px;background:linear-gradient(135deg,#fff,#fff1f2 60%,#e0f2fe);display:flex;flex-direction:column;justify-content:center;gap:14px;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span style="font-size:12px;font-weight:800;color:#0284c7;">\${esc(state.settings.schoolName)}</span>
              <span class="badge-txt" style="background:#fef3c7;color:#b45309;">✨ Ruang Ceria 3D</span>
            </div>
            <h1 style="font-size:28px;font-weight:800;">Halo, \${esc(state.user.name)}! Mari ciptakan sekolah yang ceria & aman.</h1>
            <p style="font-size:14px;color:#475569;line-height:1.6;">\${esc(state.settings.welcomeMessage)}</p>
            <div style="display:flex;flex-wrap:wrap;gap:10px;">
              <button class="btn-3d btn-pink" onclick="SFX.pop();goTab('edustory')">▶ Tonton EduStory</button>
              <button class="btn-3d btn-violet" onclick="SFX.pop();goTab('simulator')">🧭 Bystander Simulator</button>
            </div>
            \${state.stickerCheer ? \`<div class="badge-txt anim-squish" style="background:#fffbeb;border:2px solid #fde68a;color:#92400e;width:fit-content;padding:7px 14px;">💖 \${esc(state.stickerCheer)}</div>\` : ''}
          </div>
          <div class="col-5" style="position:relative;padding:28px;min-height:240px;background:linear-gradient(135deg,#fda4af,#fde68a,#7dd3fc);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;">
            \${STICKERS.map((s,i)=>\`<button class="sticker-3d anim-cloud" style="\${s.pos};animation-delay:\${i*.45}s" onclick="SFX.sticker('\${s.id}');state.stickerCheer='\${s.cheer}';render()">\${s.emoji}</button>\`).join('')}
            \${state.mascotBubble ? \`<div class="badge-txt anim-squish" style="padding:8px 14px;text-align:center;max-width:260px;position:relative;z-index:2;">\${esc(state.mascotBubble)}</div>\` : ''}
            <div style="display:flex;gap:18px;position:relative;z-index:2;">
              <button class="mascot-ring female anim-hop" onclick="cheerMascot('female')"><img src="\${state.mascots.femaleUrl}" style="width:92px;height:92px;" /></button>
              <button class="mascot-ring male anim-hop" style="animation-delay:.55s" onclick="cheerMascot('male')"><img src="\${state.mascots.maleUrl}" style="width:92px;height:92px;" /></button>
            </div>
            <div style="display:flex;gap:8px;position:relative;z-index:2;">
              <span class="badge-txt" style="color:#be123c;">\${esc(state.mascots.femaleName)}</span>
              <span class="badge-txt" style="color:#0369a1;">\${esc(state.mascots.maleName)}</span>
            </div>
          </div>
        </section>

        <!-- Suasana Hati (8 Emoji) & Teman Animasi Kustom -->
        <section class="grid-12">
          <div class="col-7 card-3d c-amber" style="background:linear-gradient(145deg,#fff,#fef3c7 55%,#ffe4e6);display:grid;gap:14px;">
            <div>
              <h2 style="font-size:18px;font-weight:800;">😊 Bagaimana Suasana Hatimu Hari Ini?</h2>
              <p style="font-size:12px;color:#475569;margin-top:4px;">Tekan salah satu emoji untuk mendengar suaranya & menyimpan mood harianmu.</p>
            </div>
            <div class="mood-grid" id="moodGrid">
              \${MOODS.map(m => \`
                <button class="mood-btn \${state.selectedMood===m.key?'active anim-squish':''}" onclick="pickMood('\${m.key}')">
                  <span class="em">\${m.emoji}</span><span>\${m.label}</span>
                </button>
              \`).join('')}
            </div>
            \${moodMeta ? \`
              <div style="padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.92);border:2px solid #fde68a;font-size:12px;font-weight:700;display:grid;gap:8px;">
                <div>\${moodMeta.emoji} \${esc(state.mascots.femaleName)} & \${esc(state.mascots.maleName)}: \${esc(moodMeta.reply)}</div>
                \${moodMeta.support ? \`<div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <button class="btn-3d btn-violet" style="padding:6px 12px;font-size:11px;" onclick="goTab('peer')">Ngobrol dengan Agen</button>
                  <button class="btn-3d btn-pink" style="padding:6px 12px;font-size:11px;" onclick="goTab('report')">Lapor Aman ke Guru BK</button>
                </div>\` : ''}
              </div>
            \` : ''}
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <input id="moodNote" class="field" style="flex:1;min-width:180px;" placeholder="Catatan singkat (opsional)..." />
              <button class="btn-3d btn-pink" onclick="saveMood()">Simpan Suasana Hati</button>
            </div>
            \${state.moodLogs.length ? \`<div style="display:flex;gap:6px;flex-wrap:wrap;">
              \${state.moodLogs.slice(0,6).map(l => {
                const mm = MOODS.find(x=>x.key===l.mood) || MOODS[0];
                return \`<span class="badge-txt">\${mm.emoji} \${mm.label}</span>\`;
              }).join('')}
            </div>\` : ''}
          </div>

          <div class="col-5 card-3d c-violet" style="background:linear-gradient(145deg,#ede9fe,#fff,#e0f2fe);display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
            <div>
              <h2 style="font-size:16px;font-weight:800;color:#5b21b6;">✨ \${esc(state.settings.homeAnimationLabel)}</h2>
              <p style="font-size:12px;color:#475569;">Unggah GIF, WebP, PNG, JPG, MP4, atau WebM milikmu sendiri!</p>
            </div>
            <div style="height:170px;border-radius:18px;border:2px dashed #a78bfa;background:linear-gradient(135deg,#ffe4e6,#fef3c7,#e0f2fe);overflow:hidden;display:grid;place-items:center;">
              \${activeAnimUrl
                ? (activeAnimType==='video'
                    ? \`<video src="\${activeAnimUrl}" autoplay loop muted playsinline style="width:100%;height:100%;object-fit:cover"></video>\`
                    : \`<img src="\${activeAnimUrl}" style="width:100%;height:100%;object-fit:cover" />\`)
                : \`<div style="display:flex;align-items:center;gap:12px;">
                    <img class="anim-hop" src="\${state.mascots.femaleUrl}" style="width:68px;height:68px;border-radius:999px;object-fit:cover;object-position:top;border:3px solid #fff;box-shadow:0 6px 14px rgba(0,0,0,.15)" />
                    <span style="font-size:22px;">✨</span>
                    <img class="anim-hop" style="width:68px;height:68px;border-radius:999px;object-fit:cover;object-position:top;border:3px solid #fff;box-shadow:0 6px 14px rgba(0,0,0,.15);animation-delay:.4s" src="\${state.mascots.maleUrl}" />
                  </div>\`}
            </div>
            <div style="display:flex;gap:8px;">
              <label class="btn-3d btn-violet" style="flex:1;font-size:12px;">
                📤 Ganti Animasi Sendiri
                <input type="file" accept="image/gif,image/webp,image/png,image/jpeg,video/mp4,video/webm" hidden onchange="uploadPersonalAnim(this.files[0])" />
              </label>
              \${state.personalAnimUrl ? \`<button class="btn-3d btn-soft" style="font-size:12px;" onclick="state.personalAnimUrl='';persist();render()">Reset</button>\` : ''}
            </div>
          </div>
        </section>

        <!-- Ringkasan 3D -->
        <section class="grid-4">
          <div class="card-3d c-pink" style="cursor:pointer" onclick="goTab('edustory')">
            <div style="font-size:12px;font-weight:800;color:#be123c;">Progress EduStory</div>
            <div style="font-size:28px;font-weight:800;margin:6px 0;">\${doneStories}/\${INITIAL_DATA.edustories.length}</div>
            <div class="progress-bar"><div style="width:\${Math.round(doneStories/Math.max(1,INITIAL_DATA.edustories.length)*100)}%;background:linear-gradient(90deg,#e11d48,#fb7185)"></div></div>
          </div>
          <div class="card-3d c-sky" style="cursor:pointer" onclick="goTab('simulator')">
            <div style="font-size:12px;font-weight:800;color:#0369a1;">Bystander Simulator</div>
            <div style="font-size:28px;font-weight:800;margin:6px 0;">\${doneSim}/\${INITIAL_DATA.scenarios.length}</div>
            <div class="progress-bar"><div style="width:\${Math.round(doneSim/Math.max(1,INITIAL_DATA.scenarios.length)*100)}%;background:linear-gradient(90deg,#0284c7,#38bdf8)"></div></div>
          </div>
          <div class="card-3d c-violet" style="cursor:pointer" onclick="goTab('materials')">
            <div style="font-size:12px;font-weight:800;color:#6d28d9;">Materi Selesai</div>
            <div style="font-size:28px;font-weight:800;margin:6px 0;">\${state.completedMaterials.length}/\${INITIAL_DATA.materials.length}</div>
            <div style="font-size:11px;color:#6d28d9;font-weight:700;">Peer Support Academy</div>
          </div>
          <div class="card-3d c-amber" style="cursor:pointer" onclick="goTab('quizzes')">
            <div style="font-size:12px;font-weight:800;color:#b45309;">Kuis Selesai</div>
            <div style="font-size:28px;font-weight:800;margin:6px 0;">\${Object.keys(state.quizScores).length}/\${INITIAL_DATA.quizzes.length}</div>
            <div style="font-size:11px;color:#92400e;font-weight:700;">Uji pemahaman empati</div>
          </div>
        </section>

        <!-- Hubungi Guru BK & Agen -->
        <section class="grid-2">
          <div class="card-3d c-sky" style="background:linear-gradient(145deg,#e0f2fe,#f0fdfa,#fff);display:grid;gap:12px;">
            <h2 style="font-size:18px;font-weight:800;color:#0c4a6e;">\${esc(state.settings.whatsappBkBannerTitle)}</h2>
            <p style="font-size:13px;color:#334155;">\${esc(state.settings.whatsappBkBannerBody)}</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <a class="btn-3d btn-blue" target="_blank" rel="noopener noreferrer" href="\${buildWaUrl(primaryBk.phone || '6281234567890', primaryBk.defaultMessage)}">💬 WhatsApp Guru BK</a>
              <button class="btn-3d btn-pink" onclick="goTab('report')">🛡️ Reporting Center</button>
            </div>
          </div>
          <div class="card-3d c-violet" style="background:linear-gradient(145deg,#ede9fe,#fff,#ffe4e6);display:grid;gap:12px;">
            <h2 style="font-size:18px;font-weight:800;color:#5b21b6;">\${esc(state.settings.whatsappAgentBannerTitle)}</h2>
            <p style="font-size:13px;color:#334155;">\${esc(state.settings.whatsappAgentBannerBody)}</p>
            <button class="btn-3d btn-violet" style="width:fit-content" onclick="goTab('peer')">🤝 Buka Peer Connect</button>
          </div>
        </section>
      \`;
    }

    function viewStoryList() {
      const cats = ['Semua', ...Array.from(new Set(INITIAL_DATA.edustories.map(s => s.category)))];
      const list = INITIAL_DATA.edustories.filter(s => state.storyFilter === 'Semua' || s.category === state.storyFilter);
      const colors = ['c-sky','c-pink','c-violet','c-amber','c-mint'];
      return \`
        <div class="card-3d c-sky" style="background:linear-gradient(90deg,#bae6fd,#fecdd3,#fde68a);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;">
          <div>
            <h1 style="font-size:26px;font-weight:800;">EduStory — Cerita Animasi Anti-Bullying</h1>
            <p style="font-size:13px;color:#334155;margin-top:4px;">12 cerita lengkap dengan karakter bergerak seperti film, 1 narasi utuh, pilihan suara, dan pesan moral.</p>
          </div>
          <span class="badge-txt" style="padding:8px 14px;font-size:13px;">Selesai: \${Object.keys(state.completedStories).length}/\${INITIAL_DATA.edustories.length}</span>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          \${cats.slice(0,6).map((c,i)=>\`<button class="btn-3d \${state.storyFilter===c ? ['btn-blue','btn-pink','btn-violet','btn-amber','btn-teal'][i%5] : 'btn-soft'}" style="padding:8px 14px;font-size:12px;" onclick="state.storyFilter='\${esc(c)}';render()">\${esc(c)}</button>\`).join('')}
        </div>
        <div class="grid-3">
          \${list.map((st,i)=>\`
            <article class="card-3d \${colors[i%5]}" style="padding:0;overflow:hidden;cursor:pointer;display:flex;flex-direction:column;" onclick="openStory('\${st.id}')">
              <div style="aspect-ratio:16/9;position:relative;overflow:hidden;background:#1e293b;">
                <img src="\${getBackdrop(st.scenes?.[0]?.backdrop)}" style="width:100%;height:100%;object-fit:cover;" />
                <div style="position:absolute;inset:0;background:linear-gradient(to top,rgba(15,23,42,.72),transparent);display:flex;align-items:flex-end;justify-content:space-between;padding:12px;color:#fff;font-size:12px;font-weight:700;">
                  <span>🎬 1 Narasi Utuh</span><span>\${esc(st.durationLabel)}</span>
                </div>
              </div>
              <div style="padding:16px;display:grid;gap:6px;flex:1;">
                <div style="font-size:11px;font-weight:800;color:#7c3aed;">\${esc(st.category)}</div>
                <h2 style="font-size:16px;font-weight:800;">\${String(st.order).padStart(2,'0')}. \${esc(st.title)}</h2>
                <p style="font-size:12px;color:#475569;line-height:1.5;">\${esc(st.summary)}</p>
                <div style="margin-top:auto;padding-top:8px;font-size:12px;font-weight:800;color:\${state.completedStories[st.id]?'#0d9488':'#0284c7'}">\${state.completedStories[st.id] ? '✅ Selesai Ditonton' : '▶ Tonton Sekarang'}</div>
              </div>
            </article>
          \`).join('')}
        </div>
      \`;
    }

    function viewStoryPlayer() {
      const story = INITIAL_DATA.edustories.find(s => s.id === state.openStoryId);
      if (!story) return viewStoryList();
      const scenes = story.scenes || [];
      const sc = scenes[state.player.sceneIdx] || scenes[0];
      const pauseCls = state.player.playing ? '' : 'anim-paused';
      const voiceMeta = INITIAL_DATA.voices.find(v => v.id === state.player.voiceId) || INITIAL_DATA.voices[0];
      const lower = (sc.title + ' ' + sc.dialogue).toLowerCase();
      const moodEm = lower.includes('bantu') || lower.includes('dukung') ? '💖' : lower.includes('lapor') || lower.includes('bk') ? '🛡️' : lower.includes('sedih') || lower.includes('takut') ? '💧' : '✨';

      return \`
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <button class="btn-3d btn-soft" onclick="stopNarration();state.openStoryId=null;render()">← Kembali ke Daftar EduStory</button>
          <span class="badge-txt">Cerita \${story.order} · \${esc(story.category)}</span>
        </div>

        <section class="card-3d c-pink" style="padding:0;overflow:hidden;">
          <div class="stage">
            <img class="stage-bg \${pauseCls}" src="\${getBackdrop(sc.backdrop)}" />
            <div class="stage-scrim"></div>
            <div style="position:absolute;top:14px;left:16px;right:16px;display:flex;justify-content:space-between;z-index:2;gap:8px;flex-wrap:wrap;">
              <span class="badge-txt" style="background:rgba(24,34,48,.78);color:#fff;">
                <span class="eq"><span class="\${pauseCls}" style="background:#fb7185"></span><span class="\${pauseCls}" style="background:#fbbf24"></span><span class="\${pauseCls}" style="background:#38bdf8"></span></span>
                1 Narasi · \${esc(voiceMeta.label)}
              </span>
              <span class="badge-txt">\${esc(sc.title)}</span>
            </div>
            <div class="stage-chars">
              <div class="stage-actor left \${pauseCls}">
                <span class="stage-mood \${pauseCls}">\${moodEm}</span>
                \${state.player.playing ? '<span class="stage-ripple"></span>' : ''}
                <div class="stage-avatar \${pauseCls}"><img src="\${getMascotImg(sc.speakerGender)}" style="width:100%;height:100%;object-fit:cover;object-position:top" /></div>
                <span class="badge-txt" style="margin-top:8px;">\${esc(sc.speaker)}</span>
              </div>
              \${sc.secondaryCharacter ? \`
                <div class="stage-actor right \${pauseCls}">
                  <span class="stage-mood \${pauseCls}" style="animation-delay:.8s">🌟</span>
                  <div class="stage-avatar \${pauseCls}"><img src="\${getMascotImg(sc.secondaryCharacter.gender)}" style="width:100%;height:100%;object-fit:cover;object-position:top" /></div>
                  <span class="badge-txt" style="margin-top:8px;">\${esc(sc.secondaryCharacter.name)}</span>
                </div>
              \` : ''}
            </div>
            <div class="stage-sub">
              <div style="background:rgba(255,255,255,.95);padding:12px 16px;border-radius:16px;box-shadow:0 8px 20px rgba(0,0,0,.22);">
                <div style="font-size:11px;font-weight:800;color:#0284c7;">\${esc(sc.speaker)}</div>
                <div style="font-size:14px;font-weight:600;color:#182230;">“\${esc(sc.dialogue)}”</div>
              </div>
              \${state.player.showSub ? \`<div style="text-align:center;color:#fff;font-size:12px;background:rgba(24,34,48,.78);padding:6px 12px;border-radius:10px;">\${esc(sc.subtitle)}</div>\` : ''}
            </div>
          </div>

          <div style="padding:18px;background:linear-gradient(90deg,#f0f9ff,#fff,#fff1f2);display:grid;gap:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
              <div style="display:flex;align-items:center;gap:8px;">
                <button class="btn-3d btn-soft" style="padding:8px 12px;" onclick="stopNarration();state.player.sceneIdx=Math.max(0,state.player.sceneIdx-1);render()">⏮</button>
                <button class="btn-3d btn-rainbow" onclick="toggleStoryPlay(INITIAL_DATA.edustories.find(x=>x.id==='\${story.id}'))">
                  \${state.player.playing ? '⏸ Jeda' : '▶ Putar Cerita'}
                </button>
                <button class="btn-3d btn-soft" style="padding:8px 12px;" onclick="stopNarration();state.player.sceneIdx=Math.min(\${scenes.length-1},state.player.sceneIdx+1);render()">⏭</button>
              </div>
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                <button class="btn-3d \${state.player.muted?'btn-pink':'btn-soft'}" style="padding:8px 12px;" onclick="toggleStoryMute()">
                  \${state.player.muted ? '🔇 Bisukan' : '🔊 Suara'}
                </button>
                <input type="range" min="0" max="1" step="0.05" value="\${state.player.muted?0:state.player.volume}" oninput="setStoryVol(Number(this.value))" style="accent-color:#e11d48;" />
                <button class="btn-3d \${state.player.showSub?'btn-blue':'btn-soft'}" style="padding:8px 12px;" onclick="state.player.showSub=!state.player.showSub;render()">CC Subtitle</button>
              </div>
            </div>

            <div>
              <div style="font-size:12px;font-weight:800;margin-bottom:8px;">🎙️ Pilih Suara Pendongeng:</div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                \${INITIAL_DATA.voices.map(v => \`
                  <button class="btn-3d \${state.player.voiceId===v.id?'btn-violet':'btn-soft'}" style="padding:7px 12px;font-size:12px;" onclick="changeVoice('\${v.id}')">
                    \${esc(v.label)} <span style="opacity:.8;font-weight:500;">· \${esc(v.role)}</span>
                  </button>
                \`).join('')}
              </div>
            </div>
          </div>
        </section>

        <section class="grid-2">
          <div class="card-3d c-amber" style="display:grid;gap:8px;">
            <h2 style="font-size:16px;font-weight:800;">💡 Pesan Moral</h2>
            <p style="font-size:13px;line-height:1.6;color:#334155;">\${esc(story.moralMessage)}</p>
          </div>
          <div class="card-3d c-mint" style="display:grid;gap:8px;">
            <h2 style="font-size:16px;font-weight:800;">📝 Rangkuman Pembelajaran</h2>
            <ul style="margin:0;padding-left:18px;font-size:13px;color:#334155;display:grid;gap:4px;">
              \${(story.learningPoints || []).map(p => \`<li>\${esc(p)}</li>\`).join('')}
            </ul>
          </div>
        </section>
      \`;
    }

    function viewSimList() {
      const list = INITIAL_DATA.scenarios.filter(s => state.simLevel === 'all' || String(s.level) === String(state.simLevel));
      return \`
        <div class="card-3d c-violet" style="background:linear-gradient(90deg,#c4b5fd,#bae6fd,#99f6e4);">
          <h1 style="font-size:26px;font-weight:800;">Bystander Simulator</h1>
          <p style="font-size:13px;color:#334155;margin-top:4px;">Latih keputusan aman dan empatik melalui 15 skenario bercabang.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          \${[['all','Semua Level','btn-rainbow'],['1','Level 1 · Pemula','btn-teal'],['2','Level 2 · Menengah','btn-blue'],['3','Level 3 · Lanjutan','btn-violet']].map(([k,l,c]) =>
            \`<button class="btn-3d \${String(state.simLevel)===k ? c : 'btn-soft'}" onclick="state.simLevel='\${k}';render()">\${l}</button>\`
          ).join('')}
        </div>
        <div class="grid-3">
          \${list.map(sc => \`
            <article class="card-3d \${sc.level===1?'c-mint':sc.level===2?'c-sky':'c-violet'}" style="cursor:pointer;display:grid;gap:8px;" onclick="state.openSimId='\${sc.id}';state.simChoice=null;render()">
              <div style="font-size:11px;font-weight:800;color:#6d28d9;">Level \${sc.level} · \${esc(sc.levelLabel)}</div>
              <h2 style="font-size:16px;font-weight:800;">\${esc(sc.title)}</h2>
              <p style="font-size:12px;color:#475569;line-height:1.5;">\${esc(sc.situation)}</p>
              <div style="font-size:12px;font-weight:800;color:#0284c7;">\${state.simScores[sc.id]!==undefined ? '✅ Skor terbaik: ' + state.simScores[sc.id] : 'Mulai Simulasi →'}</div>
            </article>
          \`).join('')}
        </div>
      \`;
    }

    function viewSimPlayer() {
      const sc = INITIAL_DATA.scenarios.find(s => s.id === state.openSimId);
      if (!sc) return viewSimList();
      const chosen = state.simChoice ? sc.options.find(o => o.id === state.simChoice) : null;
      return \`
        <button class="btn-3d btn-soft" style="width:fit-content" onclick="state.openSimId=null;render()">← Kembali ke Daftar Skenario</button>
        <div class="grid-2">
          <div class="card-3d c-violet" style="padding:0;overflow:hidden;">
            <img src="\${getBackdrop(sc.backdrop)}" style="width:100%;aspect-ratio:4/3;object-fit:cover;" />
            <div style="padding:18px;display:grid;gap:6px;">
              <span style="font-size:11px;font-weight:800;color:#7c3aed;">Level \${sc.level} · \${esc(sc.category)}</span>
              <h2 style="font-size:20px;font-weight:800;">\${esc(sc.title)}</h2>
              <p style="font-size:13px;color:#334155;line-height:1.6;">\${esc(sc.situation)}</p>
            </div>
          </div>
          <div class="card-3d c-sky" style="display:grid;gap:12px;align-content:start;">
            <h3 style="font-size:16px;font-weight:800;">Apa yang akan kamu lakukan?</h3>
            \${sc.options.map(op => \`
              <button class="btn-3d \${state.simChoice===op.id?'btn-violet':'btn-soft'}" style="text-align:left;justify-content:flex-start;line-height:1.45;padding:12px 14px;" onclick="chooseSim('\${sc.id}','\${op.id}',\${op.empathyScore || 80})">\${esc(op.label)}</button>
            \`).join('')}
            \${chosen ? \`
              <div style="padding:14px;border-radius:16px;background:#f0fdfa;border:2px solid #5eead4;font-size:13px;line-height:1.55;display:grid;gap:6px;">
                <strong>Umpan Balik (Skor \${chosen.empathyScore || 80}):</strong>
                <span>\${esc(chosen.immediateFeedback || chosen.branchDialogue || 'Pilihan yang penuh pertimbangan!')}</span>
              </div>
            \` : ''}
          </div>
        </div>
      \`;
    }

    function viewMaterials() {
      const open = INITIAL_DATA.materials.find(m => m.id === state.openMatId) || INITIAL_DATA.materials[0];
      return \`
        <div class="card-3d c-amber" style="background:linear-gradient(90deg,#fde68a,#ffedd5,#ffe4e6);">
          <h1 style="font-size:26px;font-weight:800;">Materi Pembelajaran</h1>
          <p style="font-size:13px;color:#334155;margin-top:4px;">Pelajari modul empati, etika digital, dan pendampingan teman sebaya.</p>
        </div>
        <div class="grid-12">
          <div class="col-5" style="display:grid;gap:10px;align-content:start;">
            \${INITIAL_DATA.materials.map(m => \`
              <button class="btn-3d \${open.id===m.id?'btn-amber':'btn-soft'}" style="width:100%;flex-direction:column;align-items:flex-start;text-align:left;" onclick="state.openMatId='\${m.id}';render()">
                <span style="font-size:11px;opacity:.8;">\${esc(m.category)} \${state.completedMaterials.includes(m.id)?'· ✅ Selesai':''}</span>
                <span style="font-size:14px;">\${esc(m.title)}</span>
              </button>
            \`).join('')}
          </div>
          <div class="col-7 card-3d c-sky" style="display:grid;gap:14px;">
            <h2 style="font-size:22px;font-weight:800;">\${esc(open.title)}</h2>
            <p style="font-size:14px;color:#334155;line-height:1.7;white-space:pre-line;">\${esc(open.content || open.description)}</p>
            <button class="btn-3d \${state.completedMaterials.includes(open.id)?'btn-teal':'btn-blue'}" style="width:fit-content;" onclick="toggleMaterial('\${open.id}')">
              \${state.completedMaterials.includes(open.id) ? '✅ Sudah Dibaca (Batal)' : 'Tandai Sudah Dibaca'}
            </button>
          </div>
        </div>
      \`;
    }

    function viewQuizList() {
      return \`
        <div class="card-3d c-mint" style="background:linear-gradient(90deg,#99f6e4,#bae6fd,#ddd6fe);">
          <h1 style="font-size:26px;font-weight:800;">Kuis & Evaluasi</h1>
          <p style="font-size:13px;color:#334155;margin-top:4px;">Uji pemahamanmu mengenai empati dan pencegahan perundungan.</p>
        </div>
        <div class="grid-2">
          \${INITIAL_DATA.quizzes.map((q,i) => \`
            <article class="card-3d \${['c-mint','c-sky','c-violet','c-amber'][i%4]}" style="display:grid;gap:10px;">
              <div style="font-size:11px;font-weight:800;color:#64748b;">\${esc(q.category)} · \${q.questions.length} soal</div>
              <h2 style="font-size:18px;font-weight:800;">\${esc(q.title)}</h2>
              <p style="font-size:13px;color:#475569;">\${esc(q.description)}</p>
              <div style="display:flex;justify-content:space-between;align-items:center;padding-top:8px;">
                <span style="font-size:12px;font-weight:800;color:#0d9488;">\${state.quizScores[q.id]!==undefined ? 'Nilai: ' + state.quizScores[q.id] + '/100' : 'Belum dikerjakan'}</span>
                <button class="btn-3d \${['btn-teal','btn-blue','btn-violet','btn-amber'][i%4]}" onclick="state.openQuizId='\${q.id}';state.quizAnswers=[];state.quizResult=null;render()">Mulai Kuis</button>
              </div>
            </article>
          \`).join('')}
        </div>
      \`;
    }

    function viewQuizRun() {
      const q = INITIAL_DATA.quizzes.find(x => x.id === state.openQuizId);
      if (!q) return viewQuizList();
      return \`
        <button class="btn-3d btn-soft" style="width:fit-content" onclick="state.openQuizId=null;render()">← Kembali</button>
        <div class="card-3d c-mint" style="display:grid;gap:16px;">
          <h1 style="font-size:22px;font-weight:800;">\${esc(q.title)}</h1>
          \${q.questions.map((it, idx) => \`
            <div style="display:grid;gap:8px;padding-top:12px;border-top:1px solid #e2e8f0;">
              <div style="font-weight:700;font-size:14px;">\${idx+1}. \${esc(it.question)}</div>
              \${it.options.map((op, oi) => \`
                <button class="btn-3d \${state.quizAnswers[idx]===oi?'btn-teal':'btn-soft'}" style="justify-content:flex-start;text-align:left;" onclick="state.quizAnswers[\${idx}]=\${oi};render()">\${esc(op)}</button>
              \`).join('')}
              \${state.quizResult ? \`<div style="font-size:12px;padding:8px 12px;border-radius:10px;background:#f0fdfa;color:#0f766e;">\${esc(it.explanation)}</div>\` : ''}
            </div>
          \`).join('')}
          \${state.quizResult
            ? \`<div class="badge-txt" style="padding:12px 16px;font-size:15px;background:#ccfbf1;color:#0f766e;">Nilai Kamu: \${state.quizResult}/100 🎉</div>\`
            : \`<button class="btn-3d btn-teal" onclick="submitQuiz('\${q.id}')">Kumpulkan Jawaban</button>\`}
        </div>
      \`;
    }

    function viewPeer() {
      return \`
        <div class="card-3d c-sky" style="background:linear-gradient(90deg,#bae6fd,#ddd6fe,#ffe4e6);">
          <h1 style="font-size:26px;font-weight:800;">Peer Connect</h1>
          <p style="font-size:13px;color:#334155;">Kirim permintaan bercerita kepada Agen Peer Support terlatih (tersimpan lokal di browser).</p>
        </div>
        <div class="grid-2">
          <form class="card-3d c-violet" style="display:grid;gap:10px;" onsubmit="submitPeer(event)">
            <h2 style="font-size:16px;font-weight:800;">Kirim Permintaan</h2>
            <input id="pcTopic" class="field" required placeholder="Topik singkat..." />
            <textarea id="pcMsg" class="field" rows="3" required placeholder="Ceritakan secukupnya..."></textarea>
            <button type="submit" class="btn-3d btn-violet">📤 Kirim Permintaan</button>
          </form>
          <div class="card-3d c-sky" style="display:grid;gap:10px;align-content:start;">
            <h2 style="font-size:16px;font-weight:800;">Riwayat Permintaan (\${state.peerRequests.length})</h2>
            \${state.peerRequests.length ? state.peerRequests.map(r => \`
              <div style="padding:12px;border-radius:14px;background:#f8fafc;border:1px solid #e2e8f0;font-size:13px;">
                <strong>\${esc(r.topic)}</strong>
                <p style="color:#475569;margin-top:4px;">\${esc(r.msg)}</p>
              </div>
            \`).join('') : '<p style="font-size:13px;color:#64748b;">Belum ada permintaan.</p>'}
          </div>
        </div>
      \`;
    }

    function viewReport() {
      return \`
        <div class="card-3d c-pink" style="background:linear-gradient(90deg,#fecdd3,#fde68a,#bae6fd);">
          <h1 style="font-size:26px;font-weight:800;">Reporting Center</h1>
          <p style="font-size:13px;color:#334155;">Formulir laporan insiden aman (mode demo offline di browser).</p>
        </div>
        <div class="grid-2">
          <form class="card-3d c-pink" style="display:grid;gap:10px;" onsubmit="submitReport(event)">
            <h2 style="font-size:16px;font-weight:800;">Formulir Laporan Aman</h2>
            <select id="repCat" class="field">
              <option>Bullying Verbal & Body Shaming</option>
              <option>Cyberbullying & Grup Chat</option>
              <option>Penyalahgunaan AI / Deepfake</option>
              <option>Pengucilan Sosial</option>
            </select>
            <textarea id="repDesc" class="field" rows="3" required placeholder="Jelaskan kejadian dengan singkat..."></textarea>
            <label style="font-size:12px;display:flex;align-items:center;gap:6px;"><input type="checkbox" id="repAnon" /> Rahasiakan identitas saya (Anonim)</label>
            <button type="submit" class="btn-3d btn-pink">🛡️ Kirim Laporan Aman</button>
          </form>
          <div class="card-3d c-amber" style="display:grid;gap:10px;align-content:start;">
            <h2 style="font-size:16px;font-weight:800;">Daftar Laporan (\${state.reports.length})</h2>
            \${state.reports.length ? state.reports.map(r => \`
              <div style="padding:12px;border-radius:14px;background:#fff;border:1px solid #fde68a;font-size:13px;">
                <strong>\${esc(r.cat)} · \${esc(r.sender)}</strong>
                <p style="color:#475569;margin-top:4px;">\${esc(r.desc)}</p>
              </div>
            \`).join('') : '<p style="font-size:13px;color:#64748b;">Belum ada laporan.</p>'}
          </div>
        </div>
      \`;
    }

    function viewAdminSettings() {
      return \`
        <div class="card-3d c-violet" style="background:linear-gradient(90deg,#ddd6fe,#fbcfe8,#bae6fd);">
          <h1 style="font-size:26px;font-weight:800;">Pengaturan Website (Khusus Admin)</h1>
          <p style="font-size:13px;color:#334155;">Ganti foto & nama maskot, ikon website, animasi beranda default, dan nama sekolah.</p>
        </div>

        <div class="grid-3">
          <div class="card-3d c-pink" style="display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;">
            <img src="\${state.mascots.femaleUrl}" style="width:92px;height:92px;border-radius:999px;object-fit:cover;object-position:top;border:4px solid #fff;box-shadow:0 6px 14px rgba(0,0,0,.14)" />
            <div style="font-weight:800;color:#be123c;">Maskot Perempuan (\${esc(state.mascots.femaleName)})</div>
            <label class="btn-3d btn-pink" style="width:100%;">Ganti Foto<input type="file" accept="image/*" hidden onchange="uploadMascot('femaleUrl',this.files[0])" /></label>
          </div>
          <div class="card-3d c-sky" style="display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;">
            <img src="\${state.mascots.maleUrl}" style="width:92px;height:92px;border-radius:999px;object-fit:cover;object-position:top;border:4px solid #fff;box-shadow:0 6px 14px rgba(0,0,0,.14)" />
            <div style="font-weight:800;color:#0369a1;">Maskot Laki-laki (\${esc(state.mascots.maleName)})</div>
            <label class="btn-3d btn-blue" style="width:100%;">Ganti Foto<input type="file" accept="image/*" hidden onchange="uploadMascot('maleUrl',this.files[0])" /></label>
          </div>
          <div class="card-3d c-violet" style="display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;">
            \${brandLogoHtml(54)}
            <div style="font-weight:800;color:#6d28d9;">Ikon / Logo Utama</div>
            <label class="btn-3d btn-violet" style="width:100%;">Ganti Ikon<input type="file" accept="image/*" hidden onchange="uploadMascot('iconUrl',this.files[0])" /></label>
          </div>
        </div>

        <form class="card-3d c-amber" style="display:grid;gap:12px;" onsubmit="saveAdminSettings(event)">
          <div class="grid-2">
            <label style="display:grid;gap:4px;font-size:12px;font-weight:700;">Nama Sekolah<input id="setSchool" class="field" value="\${esc(state.settings.schoolName)}" /></label>
            <label style="display:grid;gap:4px;font-size:12px;font-weight:700;">Judul Animasi Beranda<input id="setAnimLabel" class="field" value="\${esc(state.settings.homeAnimationLabel)}" /></label>
            <label style="display:grid;gap:4px;font-size:12px;font-weight:700;color:#be123c;">Nama Maskot Perempuan<input id="setFName" class="field" value="\${esc(state.mascots.femaleName)}" /></label>
            <label style="display:grid;gap:4px;font-size:12px;font-weight:700;color:#0369a1;">Nama Maskot Laki-laki<input id="setMName" class="field" value="\${esc(state.mascots.maleName)}" /></label>
          </div>
          <label style="display:grid;gap:4px;font-size:12px;font-weight:700;">Pesan Selamat Datang<textarea id="setWelcome" class="field" rows="2">\${esc(state.settings.welcomeMessage)}</textarea></label>
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
            <button type="submit" class="btn-3d btn-teal">💾 Simpan Pengaturan</button>
            <label class="btn-3d btn-amber">🎞️ Unggah Animasi Beranda Default<input type="file" accept="image/gif,image/webp,image/png,image/jpeg,video/mp4,video/webm" hidden onchange="uploadDefaultAnim(this.files[0])" /></label>
            <button type="button" class="btn-3d btn-soft" onclick="resetDemo()">♻️ Reset Semua Data</button>
          </div>
        </form>
      \`;
    }

    /* ================= AKSI INTERAKTIF ================= */
    function goTab(id) { stopNarration(); state.tab = id; state.drawerOpen = false; persist(); render(); }
    function toggleSfx() { state.sfxOn = !state.sfxOn; if (state.sfxOn) SFX.chime(); persist(); render(); }
    function loginAs(role, name, roleLabel, gender) { SFX.chime(); state.user = { role, name, roleLabel, gender }; state.tab = 'dashboard'; persist(); render(); }
    function logout() { stopNarration(); state.user = null; persist(); render(); }
    function openStory(id) { stopNarration(); state.openStoryId = id; state.player.sceneIdx = 0; render(); }
    function toggleStoryMute() {
      state.player.muted = !state.player.muted;
      if (state.player.muted && 'speechSynthesis' in window) window.speechSynthesis.cancel();
      render();
    }
    function setStoryVol(v) { state.player.volume = v; state.player.muted = v === 0; render(); }
    function changeVoice(id) { const was = state.player.playing; stopNarration(); state.player.voiceId = id; if (was) startNarration(INITIAL_DATA.edustories.find(s=>s.id===state.openStoryId)); else render(); }
    function cheerMascot(who) {
      SFX.boing(who);
      const n = who === 'female' ? state.mascots.femaleName : state.mascots.maleName;
      state.mascotBubble = n + ': "' + CHEERS[Math.floor(Math.random() * CHEERS.length)] + '"';
      render();
    }
    function pickMood(key) {
      SFX.mood(key);
      state.selectedMood = key;
      render();
      const grid = document.getElementById('moodGrid');
      if (grid) {
        const colors = ['#fb7185','#38bdf8','#fbbf24','#a78bfa','#2dd4bf','#f97316'];
        colors.forEach((col, i) => {
          const d = document.createElement('span');
          d.className = 'confetti';
          d.style.background = col;
          d.style.left = '50%'; d.style.top = '50%';
          const ang = (Math.PI * 2 * i) / colors.length;
          d.style.setProperty('--tx', Math.round(Math.cos(ang)*55) + 'px');
          d.style.setProperty('--ty', Math.round(Math.sin(ang)*48 - 10) + 'px');
          grid.appendChild(d);
          setTimeout(() => d.remove(), 900);
        });
      }
    }
    function saveMood() {
      if (!state.selectedMood) return toast('Pilih emoji suasana hati dulu ya.');
      const note = (document.getElementById('moodNote')?.value || '').trim();
      state.moodLogs.unshift({ mood: state.selectedMood, note, at: new Date().toISOString() });
      SFX.chime(); persist(); toast('Suasana hatimu berhasil disimpan!'); render();
    }
    function uploadPersonalAnim(file) { readUpload(file, 4, (url, type) => { state.personalAnimUrl = url; state.personalAnimType = type; SFX.chime(); persist(); render(); }); }
    function uploadDefaultAnim(file) { readUpload(file, 4, (url, type) => { state.mascots.homeAnimUrl = url; state.mascots.homeAnimType = type; SFX.chime(); persist(); toast('Animasi default beranda diperbarui.'); render(); }); }
    function uploadMascot(key, file) { readUpload(file, 3, (url) => { state.mascots[key] = url; SFX.chime(); persist(); toast('Foto berhasil diperbarui!'); render(); }); }
    function saveAdminSettings(e) {
      e.preventDefault();
      state.settings.schoolName = document.getElementById('setSchool').value.trim() || state.settings.schoolName;
      state.settings.homeAnimationLabel = document.getElementById('setAnimLabel').value.trim() || 'Teman Animasi Harian';
      state.settings.welcomeMessage = document.getElementById('setWelcome').value.trim();
      state.mascots.femaleName = document.getElementById('setFName').value.trim() || 'Dinda';
      state.mascots.maleName = document.getElementById('setMName').value.trim() || 'Raka';
      SFX.chime(); persist(); toast('Pengaturan & nama maskot berhasil disimpan!'); render();
    }
    function chooseSim(scId, opId, score) {
      state.simChoice = opId;
      state.simScores[scId] = Math.max(state.simScores[scId] || 0, score);
      SFX.chime(); persist(); render();
    }
    function toggleMaterial(id) {
      if (state.completedMaterials.includes(id)) state.completedMaterials = state.completedMaterials.filter(x => x !== id);
      else state.completedMaterials.push(id);
      SFX.pop(1.1); persist(); render();
    }
    function submitQuiz(id) {
      const q = INITIAL_DATA.quizzes.find(x => x.id === id);
      if (!q) return;
      let ok = 0;
      q.questions.forEach((it, i) => { if (state.quizAnswers[i] === it.correctIndex) ok++; });
      const score = Math.round((ok / Math.max(1, q.questions.length)) * 100);
      state.quizResult = score;
      state.quizScores[id] = Math.max(state.quizScores[id] || 0, score);
      SFX.chime(); persist(); render();
    }
    function submitPeer(e) {
      e.preventDefault();
      const topic = document.getElementById('pcTopic').value.trim();
      const msg = document.getElementById('pcMsg').value.trim();
      state.peerRequests.unshift({ topic, msg, at: new Date().toISOString() });
      SFX.chime(); persist(); toast('Permintaan Peer Connect tersimpan!'); render();
    }
    function submitReport(e) {
      e.preventDefault();
      const cat = document.getElementById('repCat').value;
      const desc = document.getElementById('repDesc').value.trim();
      const anon = document.getElementById('repAnon').checked;
      state.reports.unshift({ cat, desc, sender: anon ? 'Anonim' : state.user.name, at: new Date().toISOString() });
      SFX.chime(); persist(); toast('Laporan aman tersimpan.'); render();
    }
    function resetDemo() { localStorage.removeItem(STORE_KEY); location.reload(); }

    render();
  </script>
</body>
</html>
`;

const outPath = path.join(ROOT, 'public', 'pesuling-standalone.html');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, html, 'utf8');
console.log(`Sukses membuat ${outPath} (${(fs.statSync(outPath).size / 1024 / 1024).toFixed(2)} MB)`);
