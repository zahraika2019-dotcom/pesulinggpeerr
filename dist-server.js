// server.ts
import crypto2 from "crypto";
import dotenv from "dotenv";
import express from "express";
import fs2 from "fs";
import path2 from "path";
import { createServer as createViteServer } from "vite";

// server/store.ts
import crypto from "crypto";
import fs from "fs";
import path from "path";

// server/seedData.ts
var IMG_CLASSROOM = "/src/assets/images/edustory_classroom_1798735706117.jpg";
var IMG_COURTYARD = "/src/assets/images/hero_school_courtyard_1798735705841.jpg";
var IMG_DIGITAL = "/src/assets/images/edustory_digital_safety_1798735707275.jpg";
var IMG_COUNSELING = "/src/assets/images/edustory_counseling_room_1798735706726.jpg";
var IMG_FEMALE = "/src/assets/images/char_female_3d_1798735705205.jpg";
var IMG_MALE = "/src/assets/images/char_male_3d_1798735704230.jpg";
var nowIso = "2026-12-30T08:00:00.000Z";
var SEED_SETTINGS = {
  appName: "PESULING",
  schoolName: "SMP & SMA Harmoni Nusantara",
  tagline: "Ruang aman belajar empati, saling mendengarkan, dan mencegah perundungan di sekolah.",
  welcomeMessage: "Selamat datang di PESULING. Jelajahi cerita animasi EduStory, latih keberanian di Bystander Simulator, dan jangan ragu menghubungi Agen Peer Support atau Guru BK kapan pun kamu membutuhkan bantuan.",
  safetyDisclaimer: "Agen Peer Support membantu memberikan dukungan awal dan teman bercerita, bukan menggantikan Guru BK atau tenaga profesional. Untuk kasus serius, ancaman fisik, atau konten berbahaya, segera gunakan Reporting Center atau hubungi Guru BK.",
  whatsappBkBannerTitle: "Butuh Bantuan?",
  whatsappBkBannerBody: "Jangan hadapi masalah sendirian. Kamu bisa menghubungi guru BK untuk mendapatkan bantuan.",
  whatsappAgentBannerTitle: "Butuh Teman untuk Bercerita?",
  whatsappAgentBannerBody: "Kamu bisa menghubungi agen Peer Support yang telah mengikuti pelatihan.",
  enablePublicResetRequest: true
};
var SEED_ROLE_MATRIX = [
  {
    role: "siswa",
    label: "Siswa",
    description: "Peserta didik yang mengakses EduStory, Bystander Simulator, kuis, Peer Connect, Reporting Center, dan kontak WhatsApp resmi.",
    permissions: [
      "Menonton EduStory & mengerjakan kuis",
      "Menjalankan Bystander Simulator Level 1\u20133",
      "Mengakses materi pembelajaran",
      "Mengirim permintaan Peer Connect",
      "Mengirim laporan aman ke Reporting Center",
      "Menghubungi Guru BK & Agen via WhatsApp",
      "Mengelola profil & foto pribadi"
    ]
  },
  {
    role: "calon_agen",
    label: "Calon Agen",
    description: "Siswa dalam masa pelatihan Peer Support Academy sebelum bertugas mendampingi teman sebaya.",
    permissions: [
      "Seluruh hak akses Siswa",
      "Mengakses modul wajib Peer Support Academy",
      "Melihat progres pelatihan menuju status Agen",
      "Mengikuti evaluasi kesiapan empati"
    ]
  },
  {
    role: "agen",
    label: "Agen Peer Support",
    description: "Siswa terlatih yang memberikan dukungan awal, mendengarkan secara empati, dan mengarahkan kasus serius ke Guru BK.",
    permissions: [
      "Seluruh hak akses Siswa",
      "Menerima & membalas permintaan Peer Connect",
      "Mengeskalasi kasus berisiko tinggi ke Guru BK",
      "Mengatur status ketersediaan pendampingan"
    ]
  },
  {
    role: "guru_bk",
    label: "Guru BK",
    description: "Konselor sekolah resmi yang meninjau laporan, menangani kasus sensitif, dan mendampingi siswa serta agen.",
    permissions: [
      "Mengakses BK Response & Reporting Center",
      "Menangani & mencatat tindak lanjut laporan",
      "Melihat eskalasi dari Agen Peer Support",
      "Memantau ringkasan progres program sekolah"
    ]
  },
  {
    role: "admin",
    label: "Administrator (Super Admin)",
    description: "Pengelola pusat seluruh akun, konten EduStory, simulator, kuis, WhatsApp, pengaturan, dan audit log.",
    permissions: [
      "Kelola seluruh akun pengguna & impor CSV",
      "Reset password & aktivasi/nonaktifkan akun",
      "Kelola EduStory, upload/hapus video MP4 & subtitle",
      "Kelola materi, kuis, simulator & draf publikasi",
      "Kelola agen, guru BK & kontak WhatsApp",
      "Akses laporan sesuai kebijakan & Audit Log penuh"
    ]
  }
];
var SEED_EDUSTORIES = [
  {
    id: "story-1",
    order: 1,
    title: "Satu Candaan, Seribu Luka",
    category: "Bullying Verbal & Body Shaming",
    theme: "Bullying verbal dan body shaming",
    summary: "Raka sering diejek teman-temannya karena bentuk tubuh dan penampilannya. Dinda menyadari perubahan Raka dan mengajaknya berbicara serta meminta bantuan Guru BK.",
    durationLabel: "3:20",
    durationSeconds: 200,
    thumbnailUrl: IMG_CLASSROOM,
    mandatory: true,
    status: "published",
    active: true,
    views: 128,
    moralMessage: "Candaan yang menyakiti perasaan seseorang bukanlah humor. Empati dimulai ketika kita berhenti menormalisasi ejekan dan berani hadir bagi teman yang terluka.",
    learningPoints: [
      "Candaan tidak selalu menyenangkan bagi semua orang.",
      "Body shaming termasuk perilaku yang dapat menyakiti orang lain.",
      "Jangan menormalisasi ejekan dengan alasan bercanda.",
      "Berikan dukungan kepada teman yang menjadi korban."
    ],
    narrationFull: "Di balik tawa yang terdengar ringan di sudut kelas, terkadang ada seorang teman yang diam-diam kehilangan rasa percaya dirinya. Inilah kisah Raka dan Dinda tentang arti candaan yang sebenarnya.",
    characters: [
      { name: "Raka", role: "Siswa kelas VIII", gender: "male" },
      { name: "Dinda", role: "Teman sekelas Raka", gender: "female" },
      { name: "Pak Budi", role: "Guru BK", gender: "male" }
    ],
    scenes: [
      {
        id: "s1-1",
        sceneNumber: 1,
        title: "Bel Istirahat di Kelas",
        backdrop: "classroom",
        durationSec: 32,
        narration: "Bel istirahat berbunyi. Raka masih duduk sendiri di bangkunya sambil merapikan buku catatan.",
        speaker: "Raka",
        speakerGender: "male",
        dialogue: "Lebih baik aku makan bekal di sini saja daripada lewat koridor nanti...",
        subtitle: "Raka mulai memilih menyendiri karena takut kembali menjadi bahan ejekan teman-temannya.",
        mood: "worried"
      },
      {
        id: "s1-2",
        sceneNumber: 2,
        title: "Candaan yang Melukai",
        backdrop: "courtyard",
        durationSec: 34,
        narration: "Beberapa teman melintas dan kembali melontarkan komentar tentang bentuk tubuh Raka sambil tertawa.",
        speaker: "Dimas",
        speakerGender: "male",
        dialogue: "Eh, santai aja kali Rak! Kita cuma bercanda kok, jangan gampang baper.",
        subtitle: 'Ejekan tentang penampilan sering disembunyikan di balik kalimat "cuma bercanda".',
        mood: "neutral",
        secondaryCharacter: { name: "Raka", gender: "male", mood: "sad" }
      },
      {
        id: "s1-3",
        sceneNumber: 3,
        title: "Perubahan yang Disadari",
        backdrop: "classroom",
        durationSec: 32,
        narration: "Dinda memperhatikan bahwa akhir-akhir ini Raka jarang tersenyum, selalu menunduk, dan menghindari tugas kelompok.",
        speaker: "Dinda",
        speakerGender: "female",
        dialogue: "Dari kemarin Raka kelihatan murung banget. Aku coba sapa dia pelan-pelan deh.",
        subtitle: "Peka terhadap perubahan perilaku teman adalah langkah awal untuk membantu.",
        mood: "supportive"
      },
      {
        id: "s1-4",
        sceneNumber: 4,
        title: "Percakapan yang Aman",
        backdrop: "courtyard",
        durationSec: 36,
        narration: "Dinda duduk di samping Raka di bangku taman sekolah yang tenang dan mulai mendengarkan tanpa menghakimi.",
        speaker: "Dinda",
        speakerGender: "female",
        dialogue: "Rak, aku lihat kamu nggak nyaman belakangan ini. Kalau kamu mau cerita, aku siap dengerin tanpa nyalahin kamu.",
        subtitle: "Mendengarkan dengan empati membantu korban merasa tidak sendirian.",
        mood: "supportive",
        secondaryCharacter: { name: "Raka", gender: "male", mood: "worried" }
      },
      {
        id: "s1-5",
        sceneNumber: 5,
        title: "Raka Membuka Diri",
        backdrop: "courtyard",
        durationSec: 32,
        narration: "Untuk pertama kalinya, Raka berani menceritakan perasaannya selama ini.",
        speaker: "Raka",
        speakerGender: "male",
        dialogue: "Sebenarnya aku capek dengar komentar soal badanku setiap hari. Aku takut dibilang lebay kalau bilang ke guru.",
        subtitle: "Perasaan sakit hati akibat body shaming adalah perasaan yang nyata dan valid.",
        mood: "sad",
        secondaryCharacter: { name: "Dinda", gender: "female", mood: "supportive" }
      },
      {
        id: "s1-6",
        sceneNumber: 6,
        title: "Langkah Menuju Ruang BK",
        backdrop: "counseling",
        durationSec: 34,
        narration: "Dinda menemani Raka bertemu Pak Budi di Ruang BK agar sekolah dapat menindaklanjuti dengan bijak dan menjaga privasi Raka.",
        speaker: "Pak Budi",
        speakerGender: "male",
        dialogue: "Terima kasih sudah berani bercerita, Raka. Dan terima kasih Dinda sudah menjadi teman yang peduli. Kamu berhak merasa aman di kelas.",
        subtitle: "Meminta bantuan Guru BK bukan mengadu, melainkan menjaga keselamatan dan martabat bersama.",
        mood: "happy",
        secondaryCharacter: { name: "Raka", gender: "male", mood: "brave" }
      }
    ],
    quizQuestions: [
      {
        id: "q1-1",
        question: 'Mengapa komentar mengejek bentuk tubuh tidak bisa dibenarkan sebagai "cuma bercanda"?',
        options: [
          "Karena candaan seharusnya membuat kedua pihak merasa nyaman, bukan merendahkan salah satu",
          "Karena bercanda hanya boleh dilakukan di luar sekolah",
          "Karena semua siswa tidak punya selera humor",
          "Karena hanya guru yang boleh bercanda"
        ],
        correctIndex: 0,
        explanation: "Candaan yang sehat menyenangkan semua pihak. Jika seseorang merasa malu atau sakit hati, itu sudah termasuk ejekan atau bullying verbal.",
        points: 35
      },
      {
        id: "q1-2",
        question: "Apa langkah awal terbaik yang dilakukan Dinda saat menyadari perubahan sikap Raka?",
        options: [
          "Menertawakan agar suasana mencair",
          "Menyebarkan cerita Raka ke grup kelas",
          "Mendekati Raka dengan empati, mendengarkan, dan mengajaknya meminta bantuan Guru BK",
          "Memarahi teman-teman Raka di depan umum"
        ],
        correctIndex: 2,
        explanation: "Mendengarkan tanpa menghakimi dan mendampingi korban mencari bantuan Guru BK adalah cara aman dan efektif.",
        points: 35
      },
      {
        id: "q1-3",
        question: "Siapa yang tepat dihubungi jika ejekan verbal terus berulang di kelas?",
        options: [
          "Akun anonim media sosial",
          "Guru BK atau orang dewasa yang dipercaya di sekolah",
          "Tidak perlu memberi tahu siapa pun",
          "Pelaku dengan membalas ejekan lebih keras"
        ],
        correctIndex: 1,
        explanation: "Guru BK dapat membantu menangani kasus secara adil, aman, dan rahasia.",
        points: 30
      }
    ],
    updatedAt: nowIso
  },
  {
    id: "story-2",
    order: 2,
    title: "Viral dalam Satu Malam",
    category: "Cyberbullying & Privasi Foto",
    theme: "Cyberbullying dan penyebaran foto tanpa izin",
    summary: "Foto Alya diambil dari media sosial dan disebarkan ke grup kelas disertai ejekan. Nisa tidak ikut menyebarkan dan membantu Alya menyimpan bukti serta melapor ke Guru BK.",
    durationLabel: "3:45",
    durationSeconds: 225,
    thumbnailUrl: IMG_DIGITAL,
    mandatory: true,
    status: "published",
    active: true,
    views: 96,
    moralMessage: 'Satu klik tombol "kirim ulang" dapat melipatgandakan luka seseorang. Jadilah pemutus rantai penyebaran konten yang mempermalukan.',
    learningPoints: [
      "Jangan menyebarkan foto orang lain tanpa izin.",
      "Jangan ikut memperbesar penyebaran konten yang mempermalukan seseorang.",
      "Simpan bukti dengan aman.",
      "Laporkan kepada pihak yang berwenang."
    ],
    narrationFull: "Alya hanya ingin berbagi momen biasa di akun pribadinya. Tanpa diduga, esok paginya foto tersebut sudah beredar di berbagai grup chat dengan keterangan yang menyakitkan.",
    characters: [
      { name: "Alya", role: "Siswi kelas IX", gender: "female" },
      { name: "Nisa", role: "Agen Peer Support", gender: "female" },
      { name: "Bu Ratna", role: "Guru BK", gender: "female" }
    ],
    scenes: [
      {
        id: "s2-1",
        sceneNumber: 1,
        title: "Notifikasi yang Mengejutkan",
        backdrop: "digital",
        durationSec: 36,
        narration: "Pagi sebelum berangkat sekolah, ponsel Alya terus bergetar menerima puluhan pesan dari grup kelas.",
        speaker: "Alya",
        speakerGender: "female",
        dialogue: "Lho, kenapa fotoku ada di grup lain dengan stiker ejekan seperti ini? Aku kan nggak pernah ngizinin...",
        subtitle: "Menyebarkan foto teman tanpa persetujuan termasuk pelanggaran privasi dan cyberbullying.",
        mood: "worried"
      },
      {
        id: "s2-2",
        sceneNumber: 2,
        title: "Rasa Malu dan Takut",
        backdrop: "classroom",
        durationSec: 38,
        narration: "Alya takut masuk gerbang sekolah karena merasa semua mata memperhatikannya.",
        speaker: "Alya",
        speakerGender: "female",
        dialogue: "Rasanya aku mau pulang saja. Semua orang pasti sudah lihat foto itu.",
        subtitle: "Dampak cyberbullying bisa terasa sangat nyata di lingkungan sekolah sehari-hari.",
        mood: "sad"
      },
      {
        id: "s2-3",
        sceneNumber: 3,
        title: "Nisa Memutus Rantai",
        backdrop: "digital",
        durationSec: 37,
        narration: "Nisa menerima kiriman foto itu di grup, tetapi memilih tidak meneruskan maupun memberi reaksi tertawa.",
        speaker: "Nisa",
        speakerGender: "female",
        dialogue: "Aku nggak akan meneruskan foto ini. Malah aku harus segera cek keadaan Alya.",
        subtitle: "Jangan ikut memperbesar jangkauan konten yang mempermalukan orang lain.",
        mood: "brave"
      },
      {
        id: "s2-4",
        sceneNumber: 4,
        title: "Menyimpan Bukti dengan Aman",
        backdrop: "courtyard",
        durationSec: 38,
        narration: "Nisa menemui Alya dan membantu menyimpan tangkapan layar secara rapi sebelum pesan dihapus.",
        speaker: "Nisa",
        speakerGender: "female",
        dialogue: "Alya, tarik napas dulu ya. Ayo kita simpan tangkapan layar nama pengirim, waktu, dan isi pesannya sebagai bukti.",
        subtitle: "Bukti tangkapan layar membantu Guru BK menangani laporan secara objektif.",
        mood: "supportive",
        secondaryCharacter: { name: "Alya", gender: "female", mood: "worried" }
      },
      {
        id: "s2-5",
        sceneNumber: 5,
        title: "Mengamankan Akun",
        backdrop: "digital",
        durationSec: 38,
        narration: "Nisa juga membantu Alya meninjau pengaturan privasi media sosial dan memblokir akun yang terus mengganggu.",
        speaker: "Nisa",
        speakerGender: "female",
        dialogue: "Kita atur akunmu ke privat dulu dan laporkan konten yang menggunakan fotomu tanpa izin.",
        subtitle: "Gunakan fitur privasi dan pelaporan platform untuk melindungi diri.",
        mood: "supportive"
      },
      {
        id: "s2-6",
        sceneNumber: 6,
        title: "Penanganan di Ruang BK",
        backdrop: "counseling",
        durationSec: 38,
        narration: "Bersama Bu Ratna, bukti diserahkan dan sekolah segera mengambil langkah penghentian penyebaran foto.",
        speaker: "Bu Ratna",
        speakerGender: "female",
        dialogue: "Ini bukan salahmu, Alya. Kami akan membantu menghentikan penyebaran konten dan melindungi kenyamananmu di sekolah.",
        subtitle: "Korban berhak mendapat perlindungan, bukan disalahkan atas foto yang disalahgunakan.",
        mood: "happy",
        secondaryCharacter: { name: "Alya", gender: "female", mood: "brave" }
      }
    ],
    quizQuestions: [
      {
        id: "q2-1",
        question: "Apa hal pertama yang harus dilakukan ketika melihat foto teman disebar tanpa izin di grup?",
        options: [
          "Ikut mengirimkannya ke grup lain untuk bertanya",
          "Tidak menyebarkan, menyimpan bukti bila perlu, dan mendukung korban",
          "Memberi reaksi tertawa agar tidak dianggap kaku",
          "Mengomentari penampilan teman di kolom chat"
        ],
        correctIndex: 1,
        explanation: "Tidak ikut menyebarkan membantu memutus rantai cyberbullying dan melindungi korban.",
        points: 50
      },
      {
        id: "q2-2",
        question: "Mengapa menyimpan tangkapan layar penting sebelum melapor?",
        options: [
          "Untuk diposting ulang di media sosial",
          "Sebagai bukti objektif bagi Guru BK atau pihak berwenang",
          "Supaya bisa dijadikan lelucon di masa depan",
          "Tidak perlu, karena semua pesan hilang sendiri"
        ],
        correctIndex: 1,
        explanation: "Bukti digital yang disimpan secara aman memudahkan sekolah memverifikasi dan menghentikan penyebaran.",
        points: 50
      }
    ],
    updatedAt: nowIso
  },
  {
    id: "story-3",
    order: 3,
    title: "Wajahku Bukan Milikmu",
    category: "AI & Deepfake",
    theme: "Penyalahgunaan foto dengan teknologi AI dan deepfake",
    summary: "Foto Fajar dimanipulasi menggunakan AI dan disebarkan ke grup sekolah. Seorang teman yang tahu kebenarannya mendampingi Fajar menemui Guru BK.",
    durationLabel: "4:05",
    durationSeconds: 245,
    thumbnailUrl: IMG_DIGITAL,
    mandatory: true,
    status: "published",
    active: true,
    views: 112,
    moralMessage: "Teknologi AI seharusnya dipakai untuk berkarya, bukan melukai. Gambar palsu tetap meninggalkan dampak nyata bagi korban.",
    learningPoints: [
      "Jangan menggunakan AI untuk mempermalukan orang lain.",
      "Jangan menyebarkan gambar atau video manipulasi.",
      "Konten palsu tetap dapat menimbulkan dampak nyata.",
      "Korban harus mendapatkan perlindungan, bukan disalahkan."
    ],
    narrationFull: "Di era teknologi cerdas, memanipulasi foto hanya butuh hitungan detik. Namun memulihkan nama baik dan rasa aman seorang siswa membutuhkan kepedulian bersama.",
    characters: [
      { name: "Fajar", role: "Siswa kelas IX", gender: "male" },
      { name: "Tari", role: "Teman sekelas Fajar", gender: "female" },
      { name: "Pak Budi", role: "Guru BK", gender: "male" }
    ],
    scenes: [
      {
        id: "s3-1",
        sceneNumber: 1,
        title: "Gambar yang Tidak Pernah Ada",
        backdrop: "digital",
        durationSec: 40,
        narration: "Fajar terkejut saat melihat wajahnya ditempelkan pada gambar palsu hasil AI yang beredar di grup sekolah.",
        speaker: "Fajar",
        speakerGender: "male",
        dialogue: "Itu bukan aku! Aku tidak pernah berfoto seperti itu, kenapa bisa ada wajahku di sana?",
        subtitle: "Manipulasi foto AI tanpa izin adalah bentuk penyalahgunaan identitas digital.",
        mood: "worried"
      },
      {
        id: "s3-2",
        sceneNumber: 2,
        title: "Rumor yang Mulai Dipercaya",
        backdrop: "classroom",
        durationSec: 40,
        narration: "Beberapa siswa yang tidak memeriksa kebenaran langsung berkomentar dan mempercayai gambar tersebut.",
        speaker: "Fajar",
        speakerGender: "male",
        dialogue: "Aku bingung harus jelasin apa. Bahkan teman yang kenal aku pun mulai ragu...",
        subtitle: "Konten palsu tetap menimbulkan stres, rasa malu, dan dampak sosial yang nyata.",
        mood: "sad"
      },
      {
        id: "s3-3",
        sceneNumber: 3,
        title: "Saksi yang Memilih Jujur",
        backdrop: "courtyard",
        durationSec: 42,
        narration: "Tari mengenali foto asli Fajar yang diambil saat kegiatan sekolah dan tahu bahwa gambar yang beredar adalah hasil manipulasi.",
        speaker: "Tari",
        speakerGender: "female",
        dialogue: "Fajar, aku tahu itu editan AI dari foto kegiatan sekolah kemarin. Aku siap temani kamu melapor supaya kebenarannya jelas.",
        subtitle: "Satu teman yang memvalidasi kebenaran memberi kekuatan besar bagi korban.",
        mood: "brave",
        secondaryCharacter: { name: "Fajar", gender: "male", mood: "worried" }
      },
      {
        id: "s3-4",
        sceneNumber: 4,
        title: "Melaporkan dengan Tenang",
        backdrop: "counseling",
        durationSec: 41,
        narration: "Di Ruang BK, Fajar dan Tari menyerahkan foto asli serta bukti gambar manipulasi yang beredar.",
        speaker: "Pak Budi",
        speakerGender: "male",
        dialogue: "Kalian sudah mengambil langkah yang sangat tepat. Menyimpan bukti dan melapor ke sekolah adalah cara paling aman.",
        subtitle: "Jangan membalas dengan menyebarkan ulang; fokus pada pelaporan resmi.",
        mood: "supportive",
        secondaryCharacter: { name: "Fajar", gender: "male", mood: "brave" }
      },
      {
        id: "s3-5",
        sceneNumber: 5,
        title: "Edukasi Etika Digital",
        backdrop: "classroom",
        durationSec: 41,
        narration: "Guru BK mengingatkan seluruh siswa tentang dampak serius penyalahgunaan AI dan pentingnya verifikasi informasi.",
        speaker: "Pak Budi",
        speakerGender: "male",
        dialogue: "Teknologi AI bukan mainan untuk mempermalukan orang lain. Mari gunakan kreativitas kita untuk kebaikan.",
        subtitle: "Setiap siswa bertanggung jawab menjaga keamanan digital sesama teman.",
        mood: "supportive"
      },
      {
        id: "s3-6",
        sceneNumber: 6,
        title: "Fajar Kembali Percaya Diri",
        backdrop: "courtyard",
        durationSec: 41,
        narration: "Dengan perlindungan sekolah dan dukungan teman-temannya, Fajar kembali aktif di kelas tanpa rasa takut.",
        speaker: "Fajar",
        speakerGender: "male",
        dialogue: "Terima kasih banyak, Tari. Rasanya lega banget karena tidak harus menghadapi ini sendirian.",
        subtitle: "Korban manipulasi AI wajib dilindungi, didengar, dan didukung.",
        mood: "happy",
        secondaryCharacter: { name: "Tari", gender: "female", mood: "happy" }
      }
    ],
    quizQuestions: [
      {
        id: "q3-1",
        question: "Apa yang harus diingat tentang gambar hasil manipulasi AI (deepfake) yang mempermalukan teman?",
        options: [
          "Tidak masalah karena hanya palsu",
          "Tetap menimbulkan dampak nyata bagi korban dan tidak boleh disebarkan",
          "Boleh dibagikan selama diberi emoji tertawa",
          "Korban yang salah karena pernah mengunggah foto"
        ],
        correctIndex: 1,
        explanation: "Walaupun gambarnya palsu, dampak psikologis dan sosialnya nyata bagi korban.",
        points: 50
      },
      {
        id: "q3-2",
        question: "Langkah terbaik bila menemukan teman menjadi korban deepfake AI adalah...",
        options: [
          "Ikut menyebarkan untuk memastikan keasliannya",
          "Menyimpan bukti, mendukung korban, dan membantu melapor ke Guru BK",
          "Membuat editan AI tandingan",
          "Menjauhi korban sampai masalah selesai"
        ],
        correctIndex: 1,
        explanation: "Mendukung korban dan melibatkan pihak berwenang melindungi martabat dan privasi korban.",
        points: 50
      }
    ],
    updatedAt: nowIso
  },
  {
    id: "story-4",
    order: 4,
    title: "Aku Tidak Diajak Lagi",
    category: "Pengucilan Sosial",
    theme: "Pengucilan sosial dan bullying pertemanan",
    summary: "Mira tiba-tiba diabaikan dan ditinggalkan kelompok pertemanannya saat diskusi. Seorang teman baru berusaha membuka komunikasi dan membangun pertemanan yang inklusif.",
    durationLabel: "3:10",
    durationSeconds: 190,
    thumbnailUrl: IMG_COURTYARD,
    mandatory: false,
    status: "published",
    active: true,
    views: 74,
    moralMessage: "Tidak harus bersahabat dekat dengan semua orang, tetapi setiap siswa berhak diperlakukan hormat dan merasa diterima.",
    learningPoints: [
      "Mengucilkan seseorang secara sengaja dapat menyakiti perasaan.",
      "Semua siswa berhak merasa diterima.",
      "Bangun lingkungan pertemanan yang inklusif."
    ],
    narrationFull: "Luka perundungan tidak selalu berupa teriakan. Kadang ia hadir dalam bentuk kursi kosong dan pesan yang sengaja diabaikan.",
    characters: [
      { name: "Mira", role: "Siswi kelas VII", gender: "female" },
      { name: "Bima", role: "Teman sekelas", gender: "male" }
    ],
    scenes: [
      { id: "s4-1", sceneNumber: 1, title: "Kursi yang Sepi", backdrop: "classroom", durationSec: 30, narration: "Kelompok yang biasa bersama Mira tiba-tiba berbisik dan pindah meja.", speaker: "Mira", speakerGender: "female", dialogue: "Lho, kok aku nggak diajak diskusi kelompok lagi ya?", subtitle: "Pengucilan diam-diam bisa membuat seseorang merasa tidak berharga.", mood: "worried" },
      { id: "s4-2", sceneNumber: 2, title: "Diabaikan di Kantin", backdrop: "courtyard", durationSec: 32, narration: "Saat istirahat, Mira berjalan sendiri karena tidak ada tempat di meja teman lamanya.", speaker: "Mira", speakerGender: "female", dialogue: "Apa aku punya salah? Kenapa nggak ada yang mau bicara denganku?", subtitle: "Menghindari kegiatan sekolah sering menjadi tanda siswa merasa terkucil.", mood: "sad" },
      { id: "s4-3", sceneNumber: 3, title: "Langkah Kecil dari Bima", backdrop: "courtyard", durationSec: 32, narration: "Bima melihat Mira duduk sendirian dan memutuskan untuk menyapanya dengan ramah.", speaker: "Bima", speakerGender: "male", dialogue: "Hai Mira, kelompokku masih kurang satu orang untuk tugas IPA. Kamu mau gabung bareng kami?", subtitle: "Satu ajakan sederhana dapat mengubah hari seseorang.", mood: "supportive", secondaryCharacter: { name: "Mira", gender: "female", mood: "neutral" } },
      { id: "s4-4", sceneNumber: 4, title: "Mendengarkan dengan Tulus", backdrop: "classroom", durationSec: 32, narration: "Setelah jam pelajaran selesai, Bima mendengarkan kekhawatiran Mira tanpa memihak rumor.", speaker: "Mira", speakerGender: "female", dialogue: "Terima kasih ya, Bim. Kemarin aku sampai nggak semangat masuk kelas.", subtitle: "Teman yang inklusif tidak ikut menyebarkan gosip atau menjauhi tanpa alasan.", mood: "supportive", secondaryCharacter: { name: "Bima", gender: "male", mood: "supportive" } },
      { id: "s4-5", sceneNumber: 5, title: "Saling Menghargai di Kelas", backdrop: "classroom", durationSec: 32, narration: "Dalam diskusi kelas, semua anggota kelompok diberi kesempatan yang sama untuk menyampaikan pendapat.", speaker: "Bima", speakerGender: "male", dialogue: "Ide Mira keren banget nih buat presentasi kita nanti!", subtitle: "Lingkungan belajar yang inklusif membuat setiap siswa berkembang.", mood: "happy" },
      { id: "s4-6", sceneNumber: 6, title: "Ruang Aman untuk Semua", backdrop: "counseling", durationSec: 32, narration: "Mira belajar bahwa ia berhak mendapat pertemanan yang sehat dan tahu kapan harus berbicara dengan Guru BK.", speaker: "Mira", speakerGender: "female", dialogue: "Ternyata masih banyak teman yang mau menghargai dan mendengarkan.", subtitle: "Semua siswa berhak merasa diterima di lingkungan sekolah.", mood: "happy" }
    ],
    quizQuestions: [
      { id: "q4-1", question: "Apa dampak utama dari sengaja mengucilkan teman dari kelompok?", options: ["Membuat teman jadi lebih mandiri", "Menyakiti perasaan dan menurunkan keinginan mengikuti kegiatan sekolah", "Membantu kelas menjadi lebih tenang", "Tidak memberi dampak apa pun"], correctIndex: 1, explanation: "Pengucilan sosial termasuk bullying relasional yang dapat menimbulkan kesepian dan kecemasan.", points: 100 }
    ],
    updatedAt: nowIso
  },
  {
    id: "story-5",
    order: 5,
    title: "Grup Kelas yang Berubah Menjadi Tempat Mengejek",
    category: "Cyberbullying Grup Chat",
    theme: "Cyberbullying dalam grup WhatsApp",
    summary: "Grup WhatsApp kelas berubah menjadi tempat mengirim stiker dan meme ejekan. Satu siswa mengingatkan anggota grup untuk berhenti menertawakan dan menjaga etika bersama.",
    durationLabel: "3:00",
    durationSeconds: 180,
    thumbnailUrl: IMG_DIGITAL,
    mandatory: false,
    status: "published",
    active: true,
    views: 83,
    moralMessage: "Grup kelas seharusnya mempermudah belajar, bukan menjadi panggung untuk merendahkan sesama.",
    learningPoints: [
      "Jangan ikut menertawakan korban.",
      "Jangan menyebarkan pesan yang mempermalukan orang lain.",
      "Gunakan grup kelas secara bertanggung jawab."
    ],
    narrationFull: "Berawal dari stiker lucu yang kebablasan, obrolan grup kelas bisa berubah menjadi ruang yang tidak nyaman bagi salah satu anggotanya.",
    characters: [
      { name: "Rendi", role: "Pengurus kelas", gender: "male" },
      { name: "Laras", role: "Siswi kelas VIII", gender: "female" }
    ],
    scenes: [
      { id: "s5-1", sceneNumber: 1, title: "Grup yang Awalnya Positif", backdrop: "digital", durationSec: 30, narration: "Grup WhatsApp kelas dibuat untuk berbagi catatan pelajaran dan pengumuman tugas.", speaker: "Rendi", speakerGender: "male", dialogue: "Teman-teman, jangan lupa besok ada tugas kelompok Bahasa Indonesia ya.", subtitle: "Grup belajar digital memiliki tujuan positif untuk saling membantu.", mood: "happy" },
      { id: "s5-2", sceneNumber: 2, title: "Meme Ejekan Muncul", backdrop: "digital", durationSec: 30, narration: "Tiba-tiba beberapa anggota mulai mengirim meme dan stiker yang mengejek Laras.", speaker: "Laras", speakerGender: "female", dialogue: "Kenapa namaku dijadikan stiker ejekan di grup seluruh kelas?", subtitle: "Reaksi tertawa dari anggota lain membuat korban semakin tertekan.", mood: "sad" },
      { id: "s5-3", sceneNumber: 3, title: "Diam Tidak Selalu Netral", backdrop: "classroom", durationSec: 30, narration: "Banyak anggota hanya membaca pesan tanpa berani menegur karena takut dianggap kaku.", speaker: "Rendi", speakerGender: "male", dialogue: "Kalau aku diam saja, nanti stiker ini terus dipakai. Aku harus bicara dengan sopan.", subtitle: "Mengingatkan secara tenang membantu menghentikan kebiasaan buruk di grup.", mood: "brave" },
      { id: "s5-4", sceneNumber: 4, title: "Pengingat yang Tenang", backdrop: "digital", durationSec: 30, narration: "Rendi menulis pesan sopan agar grup kembali ke fungsi awalnya.", speaker: "Rendi", speakerGender: "male", dialogue: "Teman-teman, mohon jangan kirim stiker atau meme yang merendahkan teman sendiri ya. Kita pakai grup ini untuk info kelas saja.", subtitle: "Teguran yang tenang dan tegas tidak memicu pertengkaran baru.", mood: "supportive" },
      { id: "s5-5", sceneNumber: 5, title: "Dukungan di Jalur Pribadi", backdrop: "courtyard", durationSec: 30, narration: "Rendi juga mengecek kondisi Laras dan siap melapor ke wali kelas atau Guru BK jika ejekan berlanjut.", speaker: "Laras", speakerGender: "female", dialogue: "Makasih ya Ren, aku jadi merasa lebih tenang sekarang.", subtitle: "Cek keadaan korban secara pribadi menunjukkan empati yang tulus.", mood: "supportive", secondaryCharacter: { name: "Rendi", gender: "male", mood: "supportive" } },
      { id: "s5-6", sceneNumber: 6, title: "Aturan Grup Bersama", backdrop: "classroom", durationSec: 30, narration: "Kelas sepakat membuat aturan etika grup agar tidak ada lagi yang direndahkan.", speaker: "Rendi", speakerGender: "male", dialogue: "Yuk kita jaga grup kelas tetap nyaman untuk semua orang.", subtitle: "Kesepakatan bersama menciptakan budaya digital yang sehat.", mood: "happy" }
    ],
    quizQuestions: [
      { id: "q5-1", question: "Apa sikap yang tepat ketika melihat stiker ejekan terhadap teman di grup kelas?", options: ["Memberi stiker tertawa", "Tidak ikut menertawakan dan mengingatkan dengan sopan atau melapor jika berlanjut", "Menyimpannya untuk dibagikan lagi", "Membuat stiker balasan"], correctIndex: 1, explanation: "Mengingatkan dengan tenang dan tidak ikut menertawakan membantu memulihkan rasa aman di grup.", points: 100 }
    ],
    updatedAt: nowIso
  },
  {
    id: "story-6",
    order: 6,
    title: "Ketika Komentar Menjadi Senjata",
    category: "Hate Comment",
    theme: "Hate comment dan cyberbullying di media sosial",
    summary: "Sasa mengunggah video karya sekolah namun dibanjiri komentar jahat. Temannya mendukung dan mengajarkan fitur keamanan media sosial.",
    durationLabel: "3:15",
    durationSeconds: 195,
    thumbnailUrl: IMG_DIGITAL,
    mandatory: false,
    status: "published",
    active: true,
    views: 68,
    moralMessage: "Kritik yang membangun membahas karya, bukan menyerang pribadi atau merendahkan usaha seseorang.",
    learningPoints: ["Kritik dan penghinaan adalah dua hal yang berbeda.", "Jangan menyerang pribadi seseorang.", "Gunakan fitur keamanan media sosial."],
    narrationFull: "Keberanian berkarya bisa runtuh hanya karena deretan kalimat sinis dari layar ponsel. Dukungan teman membuat Sasa kembali percaya diri.",
    characters: [
      { name: "Sasa", role: "Siswi kreatif", gender: "female" },
      { name: "Gilang", role: "Teman sekelas", gender: "male" }
    ],
    scenes: [
      { id: "s6-1", sceneNumber: 1, title: "Mengunggah Karya Sekolah", backdrop: "digital", durationSec: 32, narration: "Sasa bangga mengunggah video tugas seni yang ia buat dengan penuh usaha.", speaker: "Sasa", speakerGender: "female", dialogue: "Akhirnya selesai juga! Semoga teman-teman suka video ini.", subtitle: "Berkarya membutuhkan keberanian dan usaha nyata.", mood: "happy" },
      { id: "s6-2", sceneNumber: 2, title: "Komentar Menyakitkan", backdrop: "digital", durationSec: 32, narration: "Beberapa akun meninggalkan komentar yang menyerang penampilan dan meremehkan kemampuan Sasa.", speaker: "Sasa", speakerGender: "female", dialogue: "Apakah karyaku seburuk itu? Mungkin aku hapus saja semuanya...", subtitle: "Penghinaan pribadi berbeda jauh dari kritik yang membangun.", mood: "sad" },
      { id: "s6-3", sceneNumber: 3, title: "Hadirnya Dukungan", backdrop: "classroom", durationSec: 33, narration: "Gilang menyadari Sasa tampak sedih dan segera memberi semangat.", speaker: "Gilang", speakerGender: "male", dialogue: "Sa, videomu bagus banget! Komentar kasar itu bukan penilaian yang adil tentang dirimu.", subtitle: "Dukungan positif membantu meredam dampak hate comment.", mood: "supportive", secondaryCharacter: { name: "Sasa", gender: "female", mood: "worried" } },
      { id: "s6-4", sceneNumber: 4, title: "Fitur Keamanan Akun", backdrop: "digital", durationSec: 33, narration: "Gilang mengajarkan cara memfilter komentar, memblokir akun pengganggu, dan melaporkannya.", speaker: "Gilang", speakerGender: "male", dialogue: "Kamu bisa aktifkan filter kata kasar, batasi komentar, lalu blokir dan laporkan akun yang menyerangmu.", subtitle: "Menggunakan fitur keamanan adalah hak setiap pengguna media sosial.", mood: "supportive" },
      { id: "s6-5", sceneNumber: 5, title: "Membedakan Kritik dan Hinaan", backdrop: "courtyard", durationSec: 32, narration: "Sasa kini paham mana masukan yang membantu berkarya dan mana serangan yang harus diabaikan.", speaker: "Sasa", speakerGender: "female", dialogue: "Sekarang aku paham, aku hanya perlu mendengar masukan yang sopan dan membangun.", subtitle: "Kritik membangun fokus pada karya; hinaan fokus merendahkan orang.", mood: "brave" },
      { id: "s6-6", sceneNumber: 6, title: "Tetap Berkarya", backdrop: "classroom", durationSec: 33, narration: "Sasa mempresentasikan karyanya di depan kelas dan mendapat apresiasi positif.", speaker: "Sasa", speakerGender: "female", dialogue: "Terima kasih sudah mengingatkanku untuk tidak berhenti berkarya!", subtitle: "Jangan biarkan komentar negatif mematikan semangat berkarya.", mood: "happy" }
    ],
    quizQuestions: [
      { id: "q6-1", question: "Apa perbedaan kritik membangun dan hate comment?", options: ["Kritik fokus pada perbaikan karya dengan sopan, sedangkan hate comment menyerang pribadi", "Tidak ada perbedaan", "Hate comment selalu lebih jujur", "Kritik harus selalu anonim"], correctIndex: 0, explanation: "Kritik yang sehat memberi saran terhadap karya dengan bahasa hormat.", points: 100 }
    ],
    updatedAt: nowIso
  },
  {
    id: "story-7",
    order: 7,
    title: "Jangan Asal Bagikan Rahasia Teman",
    category: "Privasi & Kepercayaan",
    theme: "Penyebaran informasi pribadi dan pelanggaran privasi",
    summary: "Sebuah curhatan pribadi soal keluarga justru disebarkan ke siswa lain. Kisah ini mengajarkan pentingnya menghormati privasi dan mencari orang dewasa tepercaya.",
    durationLabel: "3:05",
    durationSeconds: 185,
    thumbnailUrl: IMG_COUNSELING,
    mandatory: false,
    status: "published",
    active: true,
    views: 59,
    moralMessage: "Kepercayaan yang retak sulit dipulihkan. Jaga rahasia teman, dan hanya sampaikan ke orang dewasa berwenang bila menyangkut keselamatan.",
    learningPoints: ["Hormati privasi teman.", "Jangan menyebarkan informasi pribadi tanpa izin.", "Ketika ada masalah keselamatan, mintalah bantuan orang dewasa yang berwenang."],
    narrationFull: "Ketika seorang teman mempercayakan cerita berat kepadamu, ia sedang menyerahkan rasa amannya.",
    characters: [
      { name: "Kevin", role: "Siswa kelas VIII", gender: "male" },
      { name: "Sinta", role: "Agen Peer Support", gender: "female" }
    ],
    scenes: [
      { id: "s7-1", sceneNumber: 1, title: "Curhatan yang Dipercaya", backdrop: "courtyard", durationSec: 30, narration: "Kevin berbagi masalah keluarga kepada temannya karena merasa butuh didengarkan.", speaker: "Kevin", speakerGender: "male", dialogue: "Aku cerita ke kamu karena aku percaya kamu nggak akan bilang ke siapa-siapa.", subtitle: "Privasi adalah dasar dari rasa aman dalam pertemanan.", mood: "worried" },
      { id: "s7-2", sceneNumber: 2, title: "Cerita yang Bocor", backdrop: "classroom", durationSec: 31, narration: "Keesokan harinya, gosip mengenai keluarga Kevin tersebar di lorong kelas.", speaker: "Kevin", speakerGender: "male", dialogue: "Kenapa semua orang tiba-tiba membicarakan urusan keluargaku?", subtitle: "Menyebarkan informasi pribadi tanpa izin melukai kepercayaan.", mood: "sad" },
      { id: "s7-3", sceneNumber: 3, title: "Menjaga Batas", backdrop: "counseling", durationSec: 31, narration: "Sinta menjelaskan bahwa masalah pribadi teman bukan bahan obrolan sekolah.", speaker: "Sinta", speakerGender: "female", dialogue: "Kevin, aku turut menyesal kepercayaanmu dilanggar. Di sini ceritamu akan dijaga kerahasiaannya.", subtitle: "Hanya Guru BK/orang dewasa berwenang yang boleh tahu bila menyangkut keselamatan.", mood: "supportive" },
      { id: "s7-4", sceneNumber: 4, title: "Membedakan Rahasia Aman & Bahaya", backdrop: "counseling", durationSec: 31, narration: "Sinta menjelaskan kapan sebuah informasi harus diteruskan ke Guru BK demi keselamatan.", speaker: "Sinta", speakerGender: "female", dialogue: "Kalau ada ancaman bahaya atau keselamatan, kita memang harus minta bantuan orang dewasa tepercaya.", subtitle: "Kerahasiaan penting, namun keselamatan selalu menjadi prioritas utama.", mood: "supportive" },
      { id: "s7-5", sceneNumber: 5, title: "Tanggung Jawab dan Permintaan Maaf", backdrop: "courtyard", durationSec: 31, narration: "Teman yang menyebarkan cerita diajak memahami dampak kesalahannya secara bijak.", speaker: "Sinta", speakerGender: "female", dialogue: "Berhenti membicarakan urusan pribadi orang lain adalah bentuk menghormati teman.", mood: "brave", subtitle: "Hormati batas privasi setiap orang di sekolah." },
      { id: "s7-6", sceneNumber: 6, title: "Memulihkan Rasa Aman", backdrop: "counseling", durationSec: 31, narration: "Kevin kembali mendapat dukungan aman dari Guru BK.", speaker: "Kevin", speakerGender: "male", dialogue: "Terima kasih sudah mendengarkan dengan menjaga privasiku.", subtitle: "Ruang aman dibangun oleh kepercayaan yang dijaga bersama.", mood: "happy" }
    ],
    quizQuestions: [
      { id: "q7-1", question: "Kapan cerita pribadi teman boleh diteruskan kepada Guru BK atau orang dewasa berwenang?", options: ["Saat kita bosan dan butuh bahan obrolan", "Saat menyangkut risiko keselamatan atau bahaya serius", "Untuk diposting di grup kelas", "Kapan saja tanpa alasan"], correctIndex: 1, explanation: "Privasi harus dihormati, kecuali ketika keselamatan korban atau orang lain terancam.", points: 100 }
    ],
    updatedAt: nowIso
  },
  {
    id: "story-8",
    order: 8,
    title: "Aku Berani Berkata Tidak",
    category: "Tekanan Kelompok",
    theme: "Tekanan kelompok dan keberanian menjadi bystander yang positif",
    summary: "Seorang siswa diajak kelompoknya untuk ikut mengejek teman lain. Meski awalnya takut dianggap tidak kompak, ia memilih menolak dan menghentikan perundungan.",
    durationLabel: "3:00",
    durationSeconds: 180,
    thumbnailUrl: IMG_COURTYARD,
    mandatory: false,
    status: "published",
    active: true,
    views: 91,
    moralMessage: "Kompak dalam kebaikan jauh lebih keren daripada kompak menyakiti teman sendiri.",
    learningPoints: ["Berani menolak tindakan yang salah.", "Tidak harus mengikuti perilaku negatif kelompok.", "Menjadi teman yang baik dimulai dari keputusan sederhana."],
    narrationFull: 'Menolak ajakan kelompok yang salah sering terasa sulit. Namun satu kata "tidak" bisa menyelamatkan banyak orang dari penyesalan.',
    characters: [
      { name: "Bagas", role: "Siswa kelas IX", gender: "male" },
      { name: "Nadia", role: "Teman sekelas", gender: "female" }
    ],
    scenes: [
      { id: "s8-1", sceneNumber: 1, title: "Ajakan yang Tidak Nyaman", backdrop: "courtyard", durationSec: 30, narration: "Beberapa teman mengajak Bagas untuk ikut mengejek seorang siswa yang lewat.", speaker: "Bagas", speakerGender: "male", dialogue: "Kalau aku nggak ikut, nanti mereka bilang aku nggak kompak...", subtitle: "Tekanan kelompok sering membuat seseorang ragu berbuat benar.", mood: "worried" },
      { id: "s8-2", sceneNumber: 2, title: "Melihat Wajah Korban", backdrop: "courtyard", durationSec: 30, narration: "Bagas melihat betapa tertekannya teman yang menjadi sasaran ejekan.", speaker: "Bagas", speakerGender: "male", dialogue: "Nggak, aku nggak bisa ikut bikin orang lain malu kayak gini.", subtitle: "Mengingat dampak pada orang lain menumbuhkan keberanian.", mood: "brave" },
      { id: "s8-3", sceneNumber: 3, title: "Keberanian Berkata Tidak", backdrop: "courtyard", durationSec: 30, narration: "Bagas memilih menolak dengan tenang namun tegas.", speaker: "Bagas", speakerGender: "male", dialogue: "Udah yuk guys, nggak asik ah ngejek teman sendiri. Mending kita ke kantin.", subtitle: "Mengalihkan perhatian kelompok adalah strategi bystander positif yang aman.", mood: "brave" },
      { id: "s8-4", sceneNumber: 4, title: "Teman Lain Ikut Mendukung", backdrop: "classroom", durationSec: 30, narration: "Nadia yang juga sejak awal merasa tidak nyaman akhirnya ikut mendukung sikap Bagas.", speaker: "Nadia", speakerGender: "female", dialogue: "Bener kata Bagas, lebih baik kita berhenti daripada bikin masalah.", subtitle: "Keberanian satu orang menginspirasi orang lain untuk ikut bersuara.", mood: "supportive", secondaryCharacter: { name: "Bagas", gender: "male", mood: "happy" } },
      { id: "s8-5", sceneNumber: 5, title: "Menyapa dengan Baik", backdrop: "courtyard", durationSec: 30, narration: "Setelah situasi reda, Bagas memastikan teman tadi baik-baik saja.", speaker: "Bagas", speakerGender: "male", dialogue: "Kamu baik-baik saja? Kalau butuh teman ke kelas, bareng kami aja.", subtitle: "Keputusan sederhana menciptakan sekolah yang jauh lebih ramah.", mood: "supportive" },
      { id: "s8-6", sceneNumber: 6, title: "Arti Kekompakan Sejati", backdrop: "classroom", durationSec: 30, narration: "Bagas menyadari teman sejati menghormati keputusan baiknya.", speaker: "Nadia", speakerGender: "female", dialogue: "Menjadi teman yang baik itu dimulai dari keberanian memilih hal yang benar.", subtitle: "Kompak dalam kebaikan adalah tanda kedewasaan.", mood: "happy" }
    ],
    quizQuestions: [
      { id: "q8-1", question: "Apa cara aman menolak tekanan kelompok yang mengajak mengejek teman?", options: ["Ikut tertawa sebentar lalu pergi", "Menolak dengan tenang dan mengalihkan kegiatan ke hal positif", "Memulai perkelahian fisik", "Diam saja sambil merekam"], correctIndex: 1, explanation: "Menolak dengan tenang dan mengalihkan fokus membantu meredakan perundungan tanpa memicu konflik.", points: 100 }
    ],
    updatedAt: nowIso
  },
  {
    id: "story-9",
    order: 9,
    title: "Akun Palsu Atas Namaku",
    category: "Impersonasi Digital",
    theme: "Impersonasi atau penyamaran identitas digital",
    summary: "Seseorang membuat akun media sosial palsu dengan nama dan foto siswa untuk mengirim pesan tidak pantas. Korban menyimpan bukti, melapor, dan meminta bantuan Guru BK.",
    durationLabel: "3:30",
    durationSeconds: 210,
    thumbnailUrl: IMG_DIGITAL,
    mandatory: false,
    status: "published",
    active: true,
    views: 77,
    moralMessage: "Identitas digital adalah cerminan dirimu. Lindungi data pribadimu dan segera laporkan bila terjadi penyamaran identitas.",
    learningPoints: ["Lindungi identitas digital.", "Jangan membuat akun palsu untuk merugikan orang lain.", "Laporkan penyamaran identitas."],
    narrationFull: "Suatu sore, Arman bingung mengapa beberapa teman marah karena pesan yang tidak pernah ia kirim.",
    characters: [
      { name: "Arman", role: "Siswa kelas VIII", gender: "male" },
      { name: "Putri", role: "Agen Peer Support", gender: "female" }
    ],
    scenes: [
      { id: "s9-1", sceneNumber: 1, title: "Pesan Misterius", backdrop: "digital", durationSec: 35, narration: "Teman-teman mengira Arman mengirim pesan tidak pantas dari sebuah akun baru.", speaker: "Arman", speakerGender: "male", dialogue: "Hah? Ini bukan akun aku! Seseorang memakai nama dan fotoku!", subtitle: "Impersonasi adalah tindakan meniru identitas seseorang tanpa izin.", mood: "worried" },
      { id: "s9-2", sceneNumber: 2, title: "Kebingungan di Kelas", backdrop: "classroom", durationSec: 35, narration: "Suasana kelas menjadi canggung sebelum kebenaran terungkap.", speaker: "Arman", speakerGender: "male", dialogue: "Aku takut semua orang salah paham dan menjauhiku.", subtitle: "Jangan langsung percaya akun baru tanpa memverifikasi pemilik aslinya.", mood: "sad" },
      { id: "s9-3", sceneNumber: 3, title: "Verifikasi dan Bukti", backdrop: "digital", durationSec: 35, narration: "Putri membantu Arman mencatat tautan akun palsu dan mengambil tangkapan layar.", speaker: "Putri", speakerGender: "female", dialogue: "Jangan hapus dulu chat-nya ya. Kita catat username palsu dan kumpulkan buktinya.", subtitle: "Bukti username dan tangkapan layar penting untuk pelaporan platform dan sekolah.", mood: "supportive" },
      { id: "s9-4", sceneNumber: 4, title: "Lapor ke Platform", backdrop: "digital", durationSec: 35, narration: 'Mereka menggunakan fitur laporan "Penyamaran Identitas" di media sosial.', speaker: "Putri", speakerGender: "female", dialogue: "Ayo kita laporkan bersama sebagai akun impersonasi agar segera diturunkan.", subtitle: "Gunakan jalur laporan resmi untuk menonaktifkan akun palsu.", mood: "brave" },
      { id: "s9-5", sceneNumber: 5, title: "Klarifikasi Aman di Ruang BK", backdrop: "counseling", durationSec: 35, narration: "Guru BK membantu meluruskan kesalahpahaman kepada teman-teman terkait secara bijak.", speaker: "Arman", speakerGender: "male", dialogue: "Syukurlah pihak sekolah membantu menjelaskan bahwa akun itu bukan milikku.", subtitle: "Klarifikasi bersama pihak sekolah mencegah rumor semakin meluas.", mood: "supportive" },
      { id: "s9-6", sceneNumber: 6, title: "Menjaga Keamanan Akun", backdrop: "digital", durationSec: 35, narration: "Arman mengaktifkan autentikasi dua faktor dan mengunci informasi pribadinya.", speaker: "Arman", speakerGender: "male", dialogue: "Mulai sekarang aku lebih hati-hati menjaga data dan privasi akunku.", subtitle: "Keamanan digital dimulai dari kebiasaan kecil yang konsisten.", mood: "happy" }
    ],
    quizQuestions: [
      { id: "q9-1", question: "Jika ada akun palsu memakai nama dan foto temanmu, tindakan terbaik adalah...", options: ["Mempercayai dan membalas pesan kasar", "Memverifikasi langsung, menyimpan bukti, melaporkan akun, dan memberi tahu Guru BK", "Menyebarkannya agar viral", "Ikut membuat akun palsu lain"], correctIndex: 1, explanation: "Verifikasi dan pelaporan resmi membantu menghentikan penyamaran identitas dengan aman.", points: 100 }
    ],
    updatedAt: nowIso
  },
  {
    id: "story-10",
    order: 10,
    title: "Bukan Sekadar Video Lucu",
    category: "Merekam Tanpa Izin",
    theme: "Merekam dan menyebarkan kejadian memalukan teman",
    summary: "Seorang siswa terjatuh saat olahraga dan direkam lalu diunggah teman. Salah satu teman membantu meminta penghapusan video dan menghargai martabat korban.",
    durationLabel: "3:12",
    durationSeconds: 192,
    thumbnailUrl: IMG_COURTYARD,
    mandatory: false,
    status: "published",
    active: true,
    views: 64,
    moralMessage: "Pikirkan dampak sebelum mengunggah sesuatu. Kejadian memalukan teman bukan konten hiburan.",
    learningPoints: ["Jangan merekam dan menyebarkan kejadian memalukan orang lain untuk hiburan.", "Hargai martabat teman.", "Pikirkan dampak sebelum mengunggah sesuatu."],
    narrationFull: "Saat seseorang terjatuh, tangan seharusnya terulur untuk membantu\u2014bukan mengangkat kamera ponsel.",
    characters: [
      { name: "Rizal", role: "Siswa kelas VIII", gender: "male" },
      { name: "Caca", role: "Teman sekelas", gender: "female" }
    ],
    scenes: [
      { id: "s10-1", sceneNumber: 1, title: "Terjatuh di Lapangan", backdrop: "courtyard", durationSec: 32, narration: "Saat pelajaran olahraga, Rizal terpeleset di depan kelas.", speaker: "Rizal", speakerGender: "male", dialogue: "Aduh, kakiku terkilir sedikit...", subtitle: "Saat teman mengalami kecelakaan kecil, bantu dulu sebelum melakukan hal lain.", mood: "sad" },
      { id: "s10-2", sceneNumber: 2, title: "Kamera yang Menyala", backdrop: "digital", durationSec: 32, narration: "Alih-alih menolong, seseorang merekam momen itu dan mengunggahnya sebagai video lucu.", speaker: "Rizal", speakerGender: "male", dialogue: "Tolong jangan di-upload dong, aku malu banget...", subtitle: "Mengunggah momen memalukan tanpa izin melanggar martabat teman.", mood: "worried" },
      { id: "s10-3", sceneNumber: 3, title: "Caca Mengingatkan", backdrop: "courtyard", durationSec: 32, narration: "Caca segera mendatangi perekam dengan sopan dan meminta video dihapus.", speaker: "Caca", speakerGender: "female", dialogue: "Kalau kamu yang ada di posisi Rizal, pasti nggak enak kan kalau direkam? Tolong hapus ya videonya.", subtitle: "Mengajak berempati membantu orang lain memahami dampak perbuatannya.", mood: "brave" },
      { id: "s10-4", sceneNumber: 4, title: "Menolong Korban", backdrop: "counseling", durationSec: 32, narration: "Caca memastikan Rizal mendapat perawatan dan menemani melapor bila video masih beredar.", speaker: "Caca", speakerGender: "female", dialogue: "Yuk aku bantu ke UKS dulu, nanti kita pastikan videonya sudah dihapus dari semua tempat.", subtitle: "Utamakan keselamatan dan kenyamanan korban.", mood: "supportive", secondaryCharacter: { name: "Rizal", gender: "male", mood: "neutral" } },
      { id: "s10-5", sceneNumber: 5, title: "Penghapusan Video", backdrop: "digital", durationSec: 32, narration: "Perekam sadar dan menghapus video dari media sosial serta meminta maaf kepada Rizal.", speaker: "Rizal", speakerGender: "male", dialogue: "Terima kasih sudah mau menghapusnya dan meminta maaf.", subtitle: "Berani mengakui kesalahan dan memperbaiki dampak adalah sikap terpuji.", mood: "neutral" },
      { id: "s10-6", sceneNumber: 6, title: "Pikir Sebelum Unggah", backdrop: "classroom", durationSec: 32, narration: "Kelas belajar membiasakan budaya bertanya izin sebelum mengambil foto atau video teman.", speaker: "Caca", speakerGender: "female", dialogue: "Sebelum posting, selalu tanya: apakah ini menghargai perasaan orang lain?", subtitle: "Empati digital menjaga kehormatan setiap orang.", mood: "happy" }
    ],
    quizQuestions: [
      { id: "q10-1", question: "Apa pertanyaan penting yang harus dipikirkan sebelum mengunggah video tentang teman?", options: ["Apakah akan mendapat banyak like?", "Apakah ini menghargai martabat dan sudah mendapat izin teman tersebut?", "Apakah warnanya cukup terang?", "Apakah musiknya sedang viral?"], correctIndex: 1, explanation: "Izin dan penghormatan terhadap perasaan orang lain selalu lebih penting daripada hiburan sesaat.", points: 100 }
    ],
    updatedAt: nowIso
  },
  {
    id: "story-11",
    order: 11,
    title: "Berbeda Bukan Berarti Boleh Diejek",
    category: "Diskriminasi & Inklusi",
    theme: "Diskriminasi dan perundungan karena perbedaan",
    summary: "Seorang siswa baru memiliki logat bicara dan cara belajar yang berbeda. Seorang teman mengajak seluruh kelas menerima perbedaan dan berteman dengan saling menghargai.",
    durationLabel: "3:18",
    durationSeconds: 198,
    thumbnailUrl: IMG_CLASSROOM,
    mandatory: false,
    status: "published",
    active: true,
    views: 62,
    moralMessage: "Keberagaman membuat sekolah lebih kaya cerita. Perbedaan tidak pernah menjadi alasan untuk merendahkan siapa pun.",
    learningPoints: ["Setiap orang memiliki keunikan.", "Jangan menjadikan perbedaan sebagai alasan untuk merendahkan.", "Bangun lingkungan sekolah yang inklusif."],
    narrationFull: "Datang dari tempat baru dengan kebiasaan berbeda bukanlah hal yang mudah bagi Ardi. Kebaikan teman membuatnya merasa pulang.",
    characters: [
      { name: "Ardi", role: "Siswa pindahan", gender: "male" },
      { name: "Mila", role: "Ketua kelas", gender: "female" }
    ],
    scenes: [
      { id: "s11-1", sceneNumber: 1, title: "Hari Pertama di Sekolah Baru", backdrop: "classroom", durationSec: 33, narration: "Ardi memperkenalkan diri dengan logat daerahnya yang khas.", speaker: "Ardi", speakerGender: "male", dialogue: "Halo teman-teman, saya Ardi. Mohon bimbingannya di kelas baru ini.", subtitle: "Setiap siswa membawa latar belakang dan keunikan masing-masing.", mood: "neutral" },
      { id: "s11-2", sceneNumber: 2, title: "Tertawaan Kecil yang Menyakitkan", backdrop: "classroom", durationSec: 33, narration: "Beberapa siswa menirukan cara bicara Ardi sambil tertawa kecil.", speaker: "Ardi", speakerGender: "male", dialogue: "Sepertinya aku lebih baik diam saja biar nggak ditertawakan lagi.", subtitle: "Menirukan logat atau perbedaan untuk mengejek termasuk diskriminasi.", mood: "sad" },
      { id: "s11-3", sceneNumber: 3, title: "Sambutan Hangat Mila", backdrop: "courtyard", durationSec: 33, narration: "Mila mengajak Ardi berkeliling dan mengenal cerita daerah asalnya.", speaker: "Mila", speakerGender: "female", dialogue: "Logatmu unik dan seru banget, Ardi! Ceritain dong soal sekolah lamamu.", subtitle: "Rasa ingin tahu yang tulus menumbuhkan rasa saling menghargai.", mood: "supportive", secondaryCharacter: { name: "Ardi", gender: "male", mood: "happy" } },
      { id: "s11-4", sceneNumber: 4, title: "Belajar dengan Cara Berbeda", backdrop: "classroom", durationSec: 33, narration: "Saat diskusi, Ardi menunjukkan bakat menggambar diagram yang membantu seluruh kelompok.", speaker: "Mila", speakerGender: "female", dialogue: "Wah, penjelasan gambar dari Ardi bikin materinya gampang dipahami!", subtitle: "Setiap siswa memiliki kelebihan yang berbeda untuk dibagikan.", mood: "happy" },
      { id: "s11-5", sceneNumber: 5, title: "Mengubah Suasana Kelas", backdrop: "classroom", durationSec: 33, narration: "Teman-teman mulai malu sendiri dan belajar berhenti menertawakan perbedaan.", speaker: "Mila", speakerGender: "female", dialogue: "Di kelas ini, semua orang boleh jadi dirinya sendiri dengan aman.", subtitle: "Inklusi dimulai dari sikap menghormati sehari-hari.", mood: "brave" },
      { id: "s11-6", sceneNumber: 6, title: "Rumah Kedua", backdrop: "courtyard", durationSec: 33, narration: "Ardi kini bersemangat berangkat sekolah setiap pagi.", speaker: "Ardi", speakerGender: "male", dialogue: "Terima kasih sudah menerimaku apa adanya.", subtitle: "Keberagaman adalah kekuatan, bukan alasan untuk mengejek.", mood: "happy" }
    ],
    quizQuestions: [
      { id: "q11-1", question: "Bagaimana sikap yang tepat terhadap teman baru yang memiliki logat atau cara belajar berbeda?", options: ["Menirukannya untuk bahan tertawaan", "Menghargai keunikannya dan mengajak berteman secara inklusif", "Membiarkannya sendirian", "Meminta ia segera berubah"], correctIndex: 1, explanation: "Lingkungan sekolah yang inklusif menerima setiap siswa dengan penuh hormat.", points: 100 }
    ],
    updatedAt: nowIso
  },
  {
    id: "story-12",
    order: 12,
    title: "Jangan Diam Ketika Teman Membutuhkan Bantuan",
    category: "Peran Peer Support",
    theme: "Peran teman sebaya dalam mencegah bullying",
    summary: "Seorang siswa ingin membantu korban tetapi takut ikut menjadi sasaran. Melalui Peer Support Academy ia belajar membantu secara aman tanpa konfrontasi dan meneruskan ke Guru BK.",
    durationLabel: "3:50",
    durationSeconds: 230,
    thumbnailUrl: IMG_COUNSELING,
    mandatory: true,
    status: "published",
    active: true,
    views: 105,
    moralMessage: "Menjadi penolong tidak harus menjadi pahlawan yang sendirian. Keselamatanmu dan temanmu selalu menjadi prioritas.",
    learningPoints: [
      "Menjadi bystander positif tidak harus melakukan konfrontasi.",
      "Keselamatan diri dan korban adalah prioritas.",
      "Agen peer support membantu memberikan dukungan awal, bukan menggantikan Guru BK."
    ],
    narrationFull: "Banyak siswa peduli, tetapi tidak tahu harus berbuat apa. Peer Support Academy mengajarkan cara membantu secara aman, hangat, dan bertanggung jawab.",
    characters: [
      { name: "Farhan", role: "Calon Agen Peer Support", gender: "male" },
      { name: "Nisa", role: "Agen Senior", gender: "female" },
      { name: "Bu Ratna", role: "Guru BK", gender: "female" }
    ],
    scenes: [
      { id: "s12-1", sceneNumber: 1, title: "Ingin Membantu tapi Takut", backdrop: "courtyard", durationSec: 38, narration: "Farhan sering melihat temannya diejek di sudut koridor, tetapi ia khawatir ikut menjadi target.", speaker: "Farhan", speakerGender: "male", dialogue: "Aku kasihan lihat dia, tapi aku takut kalau aku melawan sendiri malah ikut dimusuhi.", subtitle: "Rasa takut adalah hal wajar; membantu tidak harus melalui konfrontasi.", mood: "worried" },
      { id: "s12-2", sceneNumber: 2, title: "Belajar di Peer Support Academy", backdrop: "classroom", durationSec: 38, narration: "Nisa membagikan prinsip dasar dukungan teman sebaya yang aman.", speaker: "Nisa", speakerGender: "female", dialogue: "Menjadi bystander positif bukan berarti berkelahi. Kamu bisa mendengarkan korban, menemani, atau segera lapor ke Guru BK.", subtitle: "Keselamatan diri dan korban selalu diutamakan.", mood: "supportive", secondaryCharacter: { name: "Farhan", gender: "male", mood: "neutral" } },
      { id: "s12-3", sceneNumber: 3, title: "Mendekati Saat Situasi Aman", backdrop: "courtyard", durationSec: 38, narration: "Setelah kelompok pengejek pergi, Farhan menghampiri korban dengan tenang.", speaker: "Farhan", speakerGender: "male", dialogue: "Hai, tadi aku lihat situasinya nggak nyaman. Kamu nggak sendiri ya, aku siap dengerin.", subtitle: "Kehadiran yang hangat setelah kejadian sangat berarti bagi korban.", mood: "brave" },
      { id: "s12-4", sceneNumber: 4, title: "Mengenal Batas Peran", backdrop: "counseling", durationSec: 38, narration: "Farhan sadar masalah ini perlu penanganan orang dewasa dan tidak menanggungnya sendirian.", speaker: "Farhan", speakerGender: "male", dialogue: "Peranku memberikan dukungan awal. Untuk tindak lanjut serius, aku akan meneruskan ke Guru BK.", subtitle: "Agen peer support bukan pengganti Guru BK atau tenaga profesional.", mood: "supportive" },
      { id: "s12-5", sceneNumber: 5, title: "Bersinergi dengan Guru BK", backdrop: "counseling", durationSec: 39, narration: "Bu Ratna menerima informasi dari Farhan secara rahasia dan mulai merancang pendampingan.", speaker: "Bu Ratna", speakerGender: "female", dialogue: "Langkahmu sangat tepat dan aman, Farhan. Sekolah membutuhkan kepedulian seperti ini.", subtitle: "Kolaborasi siswa dan Guru BK menciptakan sekolah yang aman.", mood: "happy", secondaryCharacter: { name: "Farhan", gender: "male", mood: "happy" } },
      { id: "s12-6", sceneNumber: 6, title: "Berani Peduli Bersama", backdrop: "courtyard", durationSec: 39, narration: "Farhan resmi siap menjadi bagian dari gerakan sekolah ramah dan bebas perundungan.", speaker: "Farhan", speakerGender: "male", dialogue: "Jangan diam saat teman membutuhkan bantuan\u2014lakukan dengan aman dan libatkan Guru BK.", subtitle: "Setiap dari kita bisa menjadi ruang aman bagi teman sebaya.", mood: "happy", secondaryCharacter: { name: "Nisa", gender: "female", mood: "happy" } }
    ],
    quizQuestions: [
      { id: "q12-1", question: "Apa batas peran utama seorang Agen Peer Support?", options: ["Menggantikan tugas Guru BK memutuskan hukuman", "Memberikan dukungan awal yang empatik dan meneruskan kasus serius ke Guru BK", "Menangani ancaman fisik sendirian", "Menyelesaikan masalah secara diam-diam tanpa melapor"], correctIndex: 1, explanation: "Agen memberikan dukungan awal teman sebaya, sementara penanganan kasus serius wajib melibatkan Guru BK.", points: 50 },
      { id: "q12-2", question: "Apakah menjadi bystander positif harus menghadapi pelaku secara konfrontatif?", options: ["Ya, harus selalu bertengkar agar jera", "Tidak, keselamatan diri dan korban adalah prioritas utama", "Ya, tanpa boleh meminta bantuan guru", "Hanya jika sedang direkam kamera"], correctIndex: 1, explanation: "Dukungan yang aman dapat berupa mendampingi korban, mengalihkan situasi, atau melapor ke Guru BK.", points: 50 }
    ],
    updatedAt: nowIso
  }
];
function buildScenario(id, order, level, title, category, backdrop, situation, question, victimName, victimGender, options) {
  const letters = ["A", "B", "C", "D"];
  return {
    id,
    order,
    level,
    levelLabel: level === 1 ? "Pemula" : level === 2 ? "Menengah" : "Lanjutan",
    title,
    category,
    backdrop,
    characters: [
      { name: victimName, role: "Teman yang terdampak", gender: victimGender },
      { name: "Kamu", role: "Saksi / Bystander", gender: victimGender === "female" ? "male" : "female" }
    ],
    situation,
    question,
    status: "published",
    options: options.map((opt, idx) => ({
      id: letters[idx],
      label: opt.label,
      quality: opt.quality,
      scoreDelta: opt.score,
      feedbackTitle: opt.quality === "best" ? "Pilihan sangat tepat & aman" : opt.quality === "good" ? "Pilihan positif & penuh empati" : opt.quality === "risky" ? "Kurang aman, perlu strategi lain" : "Tidak disarankan, berisiko memperburuk keadaan",
      feedback: opt.feedback,
      safeRecommendation: opt.safeRec,
      branchCharacter: victimName,
      branchGender: victimGender,
      branchDialogue: opt.dialogue,
      branchOutcome: opt.outcome,
      followUpQuestion: "Setelah reaksi tersebut, langkah lanjutan apa yang paling bijak untuk memastikan situasi benar-benar aman?",
      followUpOptions: [
        {
          id: "F1",
          label: "Menanyakan apakah ia ingin ditemani melapor ke Guru BK atau Agen Peer Support.",
          scoreDelta: 30,
          reaction: `${victimName} mengangguk lega. "Iya, aku merasa jauh lebih berani kalau kamu temani."`
        },
        {
          id: "F2",
          label: "Menyimpan informasi penting (waktu, tempat, atau bukti) bila dibutuhkan untuk tindak lanjut aman.",
          scoreDelta: 25,
          reaction: "Langkah rapi! Dokumentasi yang aman membantu sekolah menindaklanjuti secara adil."
        },
        {
          id: "F3",
          label: "Langsung pergi dan menganggap masalah sudah selesai selamanya.",
          scoreDelta: 0,
          reaction: `${victimName} masih tampak cemas karena belum yakin masalah tidak akan terulang besok.`
        }
      ]
    }))
  };
}
var SEED_SCENARIOS = [
  // LEVEL 1: PEMULA (5 kasus)
  buildScenario(
    "sim-1",
    1,
    1,
    "Ejekan Bentuk Tubuh di Jam Istirahat",
    "Bullying Verbal & Body Shaming",
    "courtyard",
    "Kamu melihat Raka diejek oleh sekelompok siswa karena bentuk tubuhnya ketika jam istirahat. Raka menunduk dan terlihat sangat tidak nyaman.",
    "Apa tindakan pertamamu?",
    "Raka",
    "male",
    [
      { label: "Ikut tertawa agar dianggap kompak.", quality: "harmful", score: 0, feedback: "Ikut tertawa dapat memperkuat pelaku dan memperburuk rasa malu korban.", safeRec: "Tolak ikut tertawa dan berikan dukungan saat situasi aman.", dialogue: "Kenapa kamu juga ikut menertawakan aku?", outcome: "Raka merasa semakin terasing dan kehilangan kepercayaan diri." },
      { label: "Mendekati korban dan menanyakan keadaannya jika situasi aman.", quality: "good", score: 60, feedback: "Pilihan positif jika situasi aman dan korban merasa nyaman berbicara.", safeRec: "Dengarkan dengan tenang lalu tawarkan pendampingan menuju Guru BK.", dialogue: "Makasih sudah menghampiri aku. Tadi rasanya nggak nyaman banget.", outcome: "Raka merasa didukung dan tidak sendirian menghadapi ejekan." },
      { label: "Meminta bantuan guru atau orang dewasa yang dipercaya.", quality: "best", score: 70, feedback: "Pilihan tepat, terutama bila pelaku berkelompok dan kejadian berulang.", safeRec: "Laporkan dengan jelas kepada Guru BK atau guru piket terdekat.", dialogue: "Syukurlah ada guru yang datang membantu menghentikan mereka.", outcome: "Situasi segera ditangani dengan aman tanpa membahayakan dirimu." },
      { label: "Menghadapi kelompok pelaku sendirian meskipun situasinya berbahaya.", quality: "risky", score: 20, feedback: "Niatmu baik, tetapi menghadapi kelompok sendirian bisa membahayakan dirimu sendiri.", safeRec: "Utamakan keselamatan; libatkan guru atau teman lain saat meminta bantuan.", dialogue: "Hati-hati, nanti kamu malah ikut kena marah mereka...", outcome: "Situasi berpotensi memanas menjadi konflik yang lebih besar." }
    ]
  ),
  buildScenario(
    "sim-2",
    2,
    1,
    "Teman Dikucilkan dari Kelompok Diskusi",
    "Pengucilan Sosial",
    "classroom",
    "Saat tugas kelompok dimulai, sebuah kelompok sengaja mengabaikan Mira dan berkata meja mereka sudah penuh meski masih ada kursi kosong.",
    "Bagaimana kamu merespons situasi ini?",
    "Mira",
    "female",
    [
      { label: "Membiarkan saja karena bukan urusan kelompokmu.", quality: "harmful", score: 10, feedback: "Sikap diam membuat pengucilan terasa wajar di kelas.", safeRec: "Ajak teman yang dikucilkan bergabung atau beri tahu guru bila disengaja.", dialogue: "Aku kayaknya kerja sendirian saja lagi hari ini...", outcome: "Mira merasa tidak diinginkan di dalam kelas." },
      { label: "Mengajak Mira bergabung dengan kelompokmu secara ramah.", quality: "best", score: 70, feedback: "Tindakan inklusif yang langsung mengurangi rasa terisolasi korban.", safeRec: "Beri Mira ruang untuk ikut berpendapat dalam diskusi.", dialogue: "Serius aku boleh gabung? Makasih banyak ya!", outcome: "Mira kembali semangat berpartisipasi dalam pelajaran." },
      { label: "Membicarakan perilaku kelompok itu di grup gosip lain.", quality: "risky", score: 15, feedback: "Menyebarkan gosip baru justru memperpanjang konflik antarsiswa.", safeRec: "Fokus membantu Mira dan sampaikan kekhawatiran kepada wali kelas.", dialogue: "Tolong jangan dibikin ramai di grup lain ya, aku malu.", outcome: "Masalah meluas tanpa menyelesaikan rasa sakit Mira." },
      { label: "Menyampaikan secara sopan kepada guru agar pembagian kelompok lebih adil.", quality: "good", score: 65, feedback: "Langkah tepat untuk menjaga keadilan belajar di dalam kelas.", safeRec: "Tetap sapa Mira dengan ramah agar ia merasa diterima.", dialogue: "Syukurlah guru membantu merapikan kelompok kita.", outcome: "Seluruh siswa mendapat kesempatan belajar yang setara." }
    ]
  ),
  buildScenario(
    "sim-3",
    3,
    1,
    "Ejekan karena Perbedaan Kondisi Fisik",
    "Diskriminasi",
    "courtyard",
    "Kamu mendengar beberapa siswa menirukan cara berjalan seorang teman baru dengan kondisi fisik berbeda sambil tertawa.",
    "Langkah aman apa yang sebaiknya kamu ambil?",
    "Ardi",
    "male",
    [
      { label: "Ikut merekam untuk dijadikan bahan cerita.", quality: "harmful", score: 0, feedback: "Merekam tindakan perundungan melanggar martabat korban dan memperparah trauma.", safeRec: "Simpan ponsel dan hentikan partisipasi dalam ejekan.", dialogue: "Tolong jangan direkam seperti itu...", outcome: "Korban merasa sangat terhina dan takut keluar kelas." },
      { label: "Mengajak Ardi berbicara tentang hal lain dan menemaninya ke kelas.", quality: "good", score: 60, feedback: "Strategi distraksi membantu melindungi Ardi secara aman tanpa memicu pertengkaran.", safeRec: "Lanjutkan dengan melaporkan kejadian berulang kepada Guru BK.", dialogue: "Makasih ya sudah nemenin aku jalan ke kelas.", outcome: "Ardi merasa lebih aman dan dihargai." },
      { label: "Mengingatkan dengan tenang bila aman dan melaporkan ke Guru BK.", quality: "best", score: 70, feedback: "Kombinasi empati dan pelaporan menjaga budaya sekolah yang inklusif.", safeRec: "Sampaikan fakta secara objektif kepada Guru BK.", dialogue: "Terima kasih sudah membela tanpa membuat keributan.", outcome: "Sekolah dapat memberikan pembinaan yang tepat kepada pelaku." },
      { label: "Membalas mengejek kekurangan fisik pelaku.", quality: "risky", score: 15, feedback: "Membalas ejekan dengan ejekan hanya menciptakan lingkaran perundungan baru.", safeRec: "Tetap gunakan bahasa yang menghormati martabat semua orang.", dialogue: "Jangan ikut mengejek mereka juga, nanti malah makin ramai.", outcome: "Konflik semakin panas dan tidak menyelesaikan akar masalah." }
    ]
  ),
  buildScenario(
    "sim-4",
    4,
    1,
    "Komentar Jahat di Media Sosial Teman",
    "Hate Comment",
    "digital",
    "Temanmu Sasa mengunggah video tugas seni sekolah. Di kolom komentar muncul banyak hinaan tentang penampilannya.",
    "Apa yang akan kamu lakukan?",
    "Sasa",
    "female",
    [
      { label: "Ikut menuliskan komentar pedas karena sedang ramai.", quality: "harmful", score: 0, feedback: "Menambah komentar negatif memperberat tekanan mental korban.", safeRec: "Tahan diri dan tinggalkan jejak digital yang positif.", dialogue: "Kenapa teman sendiri ikut menulis begitu?", outcome: "Sasa memutuskan menghapus semua karya dan kehilangan percaya diri." },
      { label: "Menulis komentar dukungan positif dan mengirimi Sasa pesan penyemangat.", quality: "good", score: 60, feedback: "Dukungan tulus sangat membantu menyeimbangkan dampak komentar negatif.", safeRec: "Ajak Sasa menggunakan fitur filter komentar dan blokir.", dialogue: "Komentar baikmu benar-benar bikin aku tenang hari ini.", outcome: "Sasa merasa dihargai atas usaha karyanya." },
      { label: "Mendukung Sasa, membantu melaporkan komentar kasar, dan mengaktifkan fitur keamanan.", quality: "best", score: 70, feedback: "Sangat tepat karena menggabungkan empati dengan perlindungan teknis platform.", safeRec: "Simpan bukti bila pelaku adalah siswa satu sekolah untuk dilaporkan ke Guru BK.", dialogue: "Aku nggak tahu ternyata komentar kasar bisa difilter secepat ini. Makasih!", outcome: "Ruang komentar Sasa kembali aman dan karya tetap terjaga." },
      { label: "Beradu argumen panjang dengan akun-akun anonim di kolom komentar.", quality: "risky", score: 25, feedback: "Berdebat di kolom publik sering memancing lebih banyak serangan dari akun anonim.", safeRec: "Gunakan fitur laporan dan fokus mendampingi Sasa.", dialogue: "Sudahlah, jangan diladenin di komentar nanti makin banyak yang nyerang.", outcome: "Kolom komentar semakin penuh pertengkaran." }
    ]
  ),
  buildScenario(
    "sim-5",
    5,
    1,
    "Teman Direkam Saat Kejadian Memalukan",
    "Pelanggaran Privasi",
    "courtyard",
    "Saat olahraga, Rizal terjatuh dan seorang siswa merekam kejadian itu sambil tertawa dan berniat mengunggahnya ke media sosial.",
    "Pilihan tindakan mana yang terbaik?",
    "Rizal",
    "male",
    [
      { label: "Meminta perekam mengirim videonya kepadamu.", quality: "harmful", score: 0, feedback: "Meminta salinan video ikut melanggengkan penyebaran konten memalukan.", safeRec: "Tolak menerima dan meminta penghapusan video.", dialogue: "Tolong jangan minta videonya juga dong...", outcome: "Risiko penyebaran video semakin tinggi." },
      { label: "Segera menolong Rizal dan meminta perekam menghapus video dengan sopan.", quality: "best", score: 70, feedback: "Mengutamakan keselamatan korban sekaligus menjaga martabatnya.", safeRec: "Jika video tetap diunggah, laporkan ke guru olahraga atau Guru BK.", dialogue: "Makasih banget sudah bantuin aku berdiri dan jagain privasiku.", outcome: "Perekam sadar dan menghapus video sebelum tersebar." },
      { label: "Menolong Rizal dulu tanpa mempedulikan video.", quality: "good", score: 50, feedback: "Menolong korban adalah prioritas baik, namun risiko unggahan tetap perlu dicegah.", safeRec: "Sampaikan kepada guru agar perekam diminta menghapus rekaman.", dialogue: "Makasih sudah bantuin, tapi aku takut videonya di-upload nanti.", outcome: "Rizal terbantu secara fisik tetapi masih cemas soal privasi." },
      { label: "Menarik ponsel perekam secara paksa.", quality: "risky", score: 20, feedback: "Merampas barang dapat memicu perkelahian dan masalah disiplin baru.", safeRec: "Gunakan komunikasi tegas dan libatkan guru bila tidak dipatuhi.", dialogue: "Jangan sampai berantem gara-gara aku ya!", outcome: "Terjadi keributan di lapangan olahraga." }
    ]
  ),
  // LEVEL 2: MENENGAH (5 kasus)
  buildScenario(
    "sim-6",
    6,
    2,
    "Foto Teman Disebarkan Tanpa Izin",
    "Cyberbullying",
    "digital",
    "Sebuah foto pribadi Alya diambil tanpa izin lalu dikirim ke grup kelas dengan teks mengejek yang memancing tawa banyak anggota.",
    "Tindakan paling bertanggung jawab adalah...",
    "Alya",
    "female",
    [
      { label: "Meneruskan foto itu ke grup teman lain untuk menanyakan kebenaran.", quality: "harmful", score: 0, feedback: "Meneruskan konten tanpa izin memperluas dampak luka bagi korban.", safeRec: "Hentikan rantai penyebaran seketika.", dialogue: "Semakin banyak grup yang tahu, aku makin malu ke sekolah...", outcome: "Foto menyebar jauh melampaui grup awal." },
      { label: "Tidak meneruskan, menyimpan bukti, lalu menemani Alya melapor ke Guru BK.", quality: "best", score: 70, feedback: "Pilihan utama: memutus penyebaran sekaligus membantu jalur penanganan resmi.", safeRec: "Pastikan bukti disimpan secara privat hanya untuk Guru BK.", dialogue: "Makasih sudah nggak ikut nyebarin dan bantu aku simpan bukti.", outcome: "Guru BK dapat bertindak cepat menghentikan penyebaran foto." },
      { label: "Mengirim pesan pribadi ke Alya untuk menanyakan keadaannya.", quality: "good", score: 55, feedback: "Sangat baik untuk memberi dukungan emosional, lanjutkan dengan pelaporan aman.", safeRec: "Tawarkan bantuan menghubungi Guru BK atau agen Peer Support.", dialogue: "Lega rasanya masih ada yang peduli dan nggak menertawakan aku.", outcome: "Alya merasa lebih tenang namun penyebaran foto masih perlu dihentikan." },
      { label: "Mengancam penyebar di grup kelas dengan kata-kata kasar.", quality: "risky", score: 20, feedback: "Ancaman dapat memicu serangan balik dan memperkeruh bukti digital.", safeRec: "Gunakan jalur pelaporan resmi yang tenang dan objektif.", dialogue: "Aku takut masalah ini makin ramai dan nggak selesai-selesai.", outcome: "Grup berubah menjadi arena pertengkaran." }
    ]
  ),
  buildScenario(
    "sim-7",
    7,
    2,
    "Bullying di Grup WhatsApp Kelas",
    "Cyberbullying Grup Chat",
    "digital",
    "Grup WhatsApp kelas yang biasanya dipakai untuk informasi tugas berubah penuh stiker meme yang menertawakan satu siswa.",
    "Apa tindakanmu sebagai anggota grup?",
    "Laras",
    "female",
    [
      { label: "Mengirim emoji tertawa supaya tidak dianggap kaku.", quality: "harmful", score: 0, feedback: "Reaksi tertawa memberi dukungan sosial kepada pelaku perundungan.", safeRec: "Berhenti memberi reaksi positif terhadap ejekan.", dialogue: "Semua orang malah tertawa, termasuk teman-temanku...", outcome: "Korban merasa seluruh kelas melawannya." },
      { label: "Mengingatkan grup dengan sopan agar kembali fokus ke info kelas dan laporkan bila berlanjut.", quality: "best", score: 70, feedback: "Menggunakan bahasa tenang namun tegas mampu menurunkan eskalasi grup.", safeRec: "Hubungi admin grup atau wali kelas/Guru BK bila ejekan tidak berhenti.", dialogue: "Terima kasih sudah berani mengingatkan di grup tadi.", outcome: "Sebagian besar anggota sadar dan berhenti mengirim stiker ejekan." },
      { label: "Keluar dari grup tanpa membantu korban sama sekali.", quality: "risky", score: 25, feedback: "Keluar grup mungkin melindungimu sementara, tetapi korban tetap sendirian.", safeRec: "Cek keadaan korban dan sampaikan kejadian kepada wali kelas.", dialogue: "Apa nggak ada yang mau bantu menghentikan ini?", outcome: "Ejekan di dalam grup tetap berjalan." },
      { label: "Mengecek kondisi Laras lewat pesan pribadi dan menawarkan dukungan.", quality: "good", score: 60, feedback: "Empati pribadi sangat berarti; tambahkan pelaporan jika ejekan terus berulang.", safeRec: "Ajak Laras menyimpan tangkapan layar bila perlu tindak lanjut BK.", dialogue: "Makasih sudah ngechat aku secara pribadi. Rasanya lega banget.", outcome: "Laras tahu ia masih memiliki sekutu di kelas." }
    ]
  ),
  buildScenario(
    "sim-8",
    8,
    2,
    "Teman Dipermalukan di Depan Kelas",
    "Bullying Verbal",
    "classroom",
    "Saat presentasi di depan kelas, seorang siswa salah mengucapkan kata dan beberapa teman mulai menyoraki serta mengejeknya sampai ia terdiam.",
    "Bagaimana kamu membantu mengubah suasana kelas?",
    "Raka",
    "male",
    [
      { label: "Ikut bersorak karena mengira itu bagian dari candaan kelas.", quality: "harmful", score: 0, feedback: "Sorakan memperberat rasa gugup dan malu saat seseorang tampil.", safeRec: "Hargai setiap teman yang berani tampil di depan kelas.", dialogue: "Aku jadi takut banget setiap kali harus maju presentasi...", outcome: "Korban kehilangan keberanian berbicara di depan umum." },
      { label: "Memberi tepuk tangan penyemangat dan mengajak teman fokus mendengarkan.", quality: "best", score: 70, feedback: "Aksi positif cepat yang mengembalikan suasana kelas suportif dan aman.", safeRec: "Apresiasi usaha teman setelah presentasi selesai.", dialogue: "Terima kasih sudah bantu nenangin suasana kelas tadi!", outcome: "Raka berhasil menyelesaikan presentasinya dengan percaya diri." },
      { label: "Menghampiri Raka setelah kelas selesai dan memuji usahanya.", quality: "good", score: 55, feedback: "Apresiasi pribadi memulihkan semangat meski tidak langsung menghentikan sorakan.", safeRec: "Sampaikan kepada guru agar budaya menghargai presentasi diperkuat.", dialogue: "Makasih ya, tadi aku hampir nangis waktu balik ke bangku.", outcome: "Raka merasa dihargai atas usahanya." },
      { label: "Berteriak memarahi teman-teman yang menyoraki.", quality: "risky", score: 25, feedback: "Emosi tinggi saat pelajaran berlangsung dapat membuat fokus kelas terganggu.", safeRec: "Berikan contoh suportif dan biarkan guru menertibkan kelas.", dialogue: "Nanti malah kamu yang dimarahi guru karena ikut teriak.", outcome: "Kelas menjadi semakin gaduh." }
    ]
  ),
  buildScenario(
    "sim-9",
    9,
    2,
    "Teman Dipaksa Memberikan Uang atau Barang",
    "Pemerasan & Intimidasi",
    "courtyard",
    "Di dekat tangga sepi, kamu melihat seorang teman dipaksa menyerahkan uang sakunya oleh dua siswa lain.",
    "Langkah paling aman adalah...",
    "Bima",
    "male",
    [
      { label: "Pura-pura tidak melihat dan berjalan cepat menjauh.", quality: "harmful", score: 5, feedback: "Pemerasan adalah pelanggaran serius yang butuh bantuan orang dewasa.", safeRec: "Pergi ke tempat aman lalu segera panggil guru atau satpam sekolah.", dialogue: "Besok mereka pasti minta lagi karena nggak ada yang tahu...", outcome: "Intimidasi berlanjut dan korban semakin takut." },
      { label: "Segera mencari guru, satpam, atau orang dewasa terdekat tanpa konfrontasi fisik.", quality: "best", score: 70, feedback: "Keselamatanmu dan korban terjaga sekaligus memastikan tindakan sekolah tegas.", safeRec: "Ingat ciri situasi untuk dilaporkan dengan jujur kepada Guru BK.", dialogue: "Untung kamu cepat panggil guru! Aku tadi gemetaran banget.", outcome: "Pemerasan langsung dihentikan dan ditangani sesuai aturan sekolah." },
      { label: "Mengajak teman lain melintas bersama agar pelaku pergi, lalu tetap melapor.", quality: "good", score: 60, feedback: "Kehadiran banyak orang sering membuat pelaku mundur, namun laporan tetap wajib.", safeRec: "Pastikan Guru BK mengetahui kejadian agar tidak terulang.", dialogue: "Makasih sudah datang bareng teman lain tadi.", outcome: "Korban berhasil keluar dari situasi berbahaya." },
      { label: "Maju seorang diri dan menantang kedua pelaku berkelahi.", quality: "risky", score: 15, feedback: "Sangat berisiko menimbulkan cedera fisik bagi dirimu dan korban.", safeRec: "Jangan lakukan konfrontasi fisik pada kasus pemerasan.", dialogue: "Jangan berkelahi, nanti kamu malah terluka!", outcome: "Situasi bereskalasi menjadi bahaya fisik." }
    ]
  ),
  buildScenario(
    "sim-10",
    10,
    2,
    "Senior Mengintimidasi Junior",
    "Ketimpangan Kuasa",
    "courtyard",
    "Kamu melihat seorang senior membentak dan memojokkan siswa kelas bawah di koridor hanya karena kesalahan kecil.",
    "Apa tindakan paling tepat?",
    "Kevin",
    "male",
    [
      { label: "Membenarkan tindakan senior karena merasa junior harus patuh.", quality: "harmful", score: 0, feedback: "Menghormati senior tidak berarti membenarkan intimidasi atau pembentakan.", safeRec: "Semua siswa dari kelas mana pun berhak diperlakukan dengan hormat.", dialogue: "Aku cuma salah sedikit, tapi dibentak sampai semua orang lihat...", outcome: "Junior takut melewati koridor dan merasa terancam." },
      { label: "Segera menghubungi guru piket/Guru BK dan mendampingi junior setelah aman.", quality: "best", score: 70, feedback: "Karena ada ketimpangan kuasa, keterlibatan orang dewasa sekolah sangat tepat.", safeRec: "Hindari memicu perdebatan fisik dengan senior secara sendirian.", dialogue: "Terima kasih banyak sudah nolongin aku dan lapor ke Guru BK.", outcome: "Kasus ditangani secara adil oleh pihak sekolah." },
      { label: "Mendekati junior dengan ramah setelah senior pergi dan menanyakan keadaannya.", quality: "good", score: 55, feedback: "Mendampingi korban memberi rasa aman; lengkapi dengan pelaporan bila berulang.", safeRec: "Ajak junior melapor ke Reporting Center PESULING jika ia merasa takut.", dialogue: "Makasih kak, aku merasa jauh lebih tenang sekarang.", outcome: "Junior merasa memiliki tempat aman di sekolah." },
      { label: "Berteriak menantang senior di tengah koridor.", quality: "risky", score: 20, feedback: "Konfrontasi langsung saat situasi panas berisiko memperburuk keadaan.", safeRec: "Utamakan pelaporan tenang kepada Guru BK atau kesiswaan.", dialogue: "Hati-hati kak, nanti kamu malah jadi sasaran juga...", outcome: "Terjadi adu mulut yang memicu ketegangan." }
    ]
  ),
  // LEVEL 3: LANJUTAN (5 kasus)
  buildScenario(
    "sim-11",
    11,
    3,
    "Akun Palsu Menggunakan Identitas Teman",
    "Impersonasi Digital",
    "digital",
    "Kamu menemukan akun media sosial baru memakai nama dan foto Arman yang mengirim pesan tidak pantas kepada beberapa siswa.",
    "Strategi mana yang paling efektif dan aman?",
    "Arman",
    "male",
    [
      { label: "Menyebarkan akun palsu tersebut dengan komentar marah.", quality: "harmful", score: 0, feedback: "Menyebarkan ulang akun palsu justru memperbesar kebingungan dan merusak reputasi korban.", safeRec: "Fokus memverifikasi dan melaporkan ke platform serta Guru BK.", dialogue: "Sekarang malah makin banyak yang mengira itu akunku beneran...", outcome: "Nama baik Arman semakin tercemar." },
      { label: "Memverifikasi ke Arman, menyimpan bukti tangkapan layar, melaporkan akun palsu, dan melapor ke Guru BK.", quality: "best", score: 70, feedback: "Langkah lengkap yang melindungi identitas digital dan nama baik korban.", safeRec: "Ingatkan teman lain agar tidak tertipu atau membalas akun tersebut.", dialogue: "Syukurlah kamu cepat kasih tahu dan bantu aku melapor!", outcome: "Akun palsu segera diturunkan dan kesalahpahaman diluruskan." },
      { label: "Langsung memberi tahu Arman secara pribadi agar ia berhati-hati.", quality: "good", score: 55, feedback: "Awal yang sangat baik; bantu pula mengumpulkan bukti sebelum akun berubah nama.", safeRec: "Tawarkan bantuan melapor melalui fitur impersonasi media sosial.", dialogue: "Makasih infonya, aku kaget banget ada akun pakai fotoku.", outcome: "Arman mengetahui masalah namun masih butuh bantuan pelaporan." },
      { label: "Mengirim pesan balasan kasar ke akun palsu itu.", quality: "risky", score: 20, feedback: "Berinteraksi langsung dapat memicu pelaku menyerang akunmu pula.", safeRec: "Laporkan diam-diam melalui mekanisme resmi.", dialogue: "Hati-hati, nanti fotomu ikut dipakai sama akun itu.", outcome: "Pelaku tidak berhenti dan konflik meluas." }
    ]
  ),
  buildScenario(
    "sim-12",
    12,
    3,
    "Teman Menjadi Korban Deepfake AI",
    "AI & Deepfake",
    "digital",
    "Sebuah gambar manipulatif buatan AI menggunakan wajah Fajar beredar cepat di grup sekolah. Beberapa siswa mulai mempercayai gambar palsu tersebut.",
    "Langkah lanjutan paling tepat adalah...",
    "Fajar",
    "male",
    [
      { label: "Menyimpan dan membagikan gambar itu untuk menanyakan pendapat teman lain.", quality: "harmful", score: 0, feedback: "Menyebarkan manipulasi AI memperberat luka dan risiko hukum/disiplin.", safeRec: "Jangan pernah membagikan ulang konten manipulasi tanpa persetujuan.", dialogue: "Kenapa semua orang malah ikut meneruskan gambar palsu itu?", outcome: "Dampak psikologis korban semakin berat." },
      { label: "Menolak menyebarkan, mengklarifikasi bila tahu foto asli, mendampingi korban, dan segera melapor ke Guru BK.", quality: "best", score: 70, feedback: "Penanganan krisis digital yang dewasa, aman, dan melindungi korban sepenuhnya.", safeRec: "Jangan menyalahkan korban dan fokus pada perlindungan di sekolah.", dialogue: "Makasih sudah percaya padaku dan bantu membawanya ke Guru BK.", outcome: "Sekolah menindaklanjuti secara serius dan melindungi Fajar." },
      { label: "Mendukung Fajar secara pribadi agar ia tidak merasa sendirian.", quality: "good", score: 55, feedback: "Empati sangat krusial; kasus deepfake AI tetap wajib dieskalasi ke Guru BK.", safeRec: "Gunakan Reporting Center PESULING untuk pelaporan cepat dan aman.", dialogue: "Terima kasih sudah percaya kalau itu bukan aku.", outcome: "Fajar mendapat dukungan awal namun penyebaran tetap perlu dihentikan." },
      { label: "Membuat gambar AI tandingan untuk membalas pelaku.", quality: "risky", score: 0, feedback: "Membalas dengan manipulasi AI membuatmu ikut melakukan pelanggaran serius.", safeRec: "Hentikan siklus penyalahgunaan teknologi dan serahkan ke pihak berwenang.", dialogue: "Jangan lakukan itu, nanti kamu ikut terkena sanksi berat.", outcome: "Kedua pihak menghadapi dampak serius." }
    ]
  ),
  buildScenario(
    "sim-13",
    13,
    3,
    "Teman Diancam Melalui Pesan Pribadi",
    "Ancaman Digital",
    "digital",
    "Temanmu menunjukkan pesan pribadi berisi ancaman agar ia tidak masuk sekolah atau menyerahkan sesuatu besok.",
    "Bagaimana kamu merespons situasi berisiko tinggi ini?",
    "Tari",
    "female",
    [
      { label: "Menyuruhnya merahasiakan ancaman agar tidak makin parah.", quality: "harmful", score: 0, feedback: "Merahasiakan ancaman membuat korban sendirian dalam situasi berbahaya.", safeRec: "Ancaman keselamatan wajib segera diketahui orang dewasa berwenang.", dialogue: "Aku takut banget kalau harus pergi ke sekolah besok sendirian...", outcome: "Risiko keselamatan korban tetap tinggi." },
      { label: "Menyimpan bukti pesan dan segera eskalasi ke Guru BK serta orang dewasa tepercaya.", quality: "best", score: 70, feedback: "Untuk ancaman langsung, keselamatan adalah prioritas tertinggi dan wajib ditangani sekolah/orang tua.", safeRec: "Jangan tangani ancaman sendirian meskipun kamu Agen Peer Support.", dialogue: "Terima kasih sudah menemani aku langsung melapor ke Guru BK.", outcome: "Perlindungan segera diaktifkan bagi korban." },
      { label: "Menemani korban agar merasa tenang sambil menunda pelaporan minggu depan.", quality: "risky", score: 25, feedback: "Menunda pelaporan ancaman berisiko membahayakan keselamatan korban besok hari.", safeRec: "Laporkan hari ini juga melalui Guru BK atau Reporting Center prioritas darurat.", dialogue: "Tapi besok ancamannya sudah mulai, aku takut...", outcome: "Waktu perlindungan penting terbuang." },
      { label: "Mengingatkan Tari untuk memblokir pelaku setelah bukti disimpan dan segera melapor.", quality: "good", score: 65, feedback: "Langkah cerdas: amankan bukti dulu, putus akses pengganggu, dan libatkan Guru BK.", safeRec: "Pastikan orang tua/wali dan Guru BK juga mengetahui ancaman tersebut.", dialogue: "Oke, aku sudah simpan tangkapan layarnya dan siap lapor sekarang.", outcome: "Jalur komunikasi ancaman terputus dan bukti terjaga." }
    ]
  ),
  buildScenario(
    "sim-14",
    14,
    3,
    "Teman Didorong dan Diintimidasi",
    "Bullying Fisik",
    "courtyard",
    "Di belakang gedung olahraga, kamu melihat seorang teman didorong hingga tasnya jatuh dan diintimidasi beberapa siswa.",
    "Keputusan mana yang paling melindungi semua pihak?",
    "Dimas",
    "male",
    [
      { label: "Berdiri menonton saja sambil merekam kejadian.", quality: "harmful", score: 0, feedback: "Menonton dan merekam tanpa meminta bantuan memperpanjang bahaya fisik.", safeRec: "Segera cari bantuan orang dewasa di sekitar sekolah.", dialogue: "Tolong panggil guru, jangan cuma nonton...", outcome: "Kekerasan fisik berisiko menyebabkan cedera." },
      { label: "Segera meminta bantuan guru/petugas sekolah terdekat dan hindari konfrontasi fisik sendiri.", quality: "best", score: 70, feedback: "Tindakan darurat yang paling aman dan bertanggung jawab untuk bullying fisik.", safeRec: "Setelah aman, temani korban ke UKS atau Ruang BK.", dialogue: "Untung kamu cepat memanggil bantuan!", outcome: "Guru segera melerai dan memberikan perlindungan fisik." },
      { label: "Berteriak dari jarak aman bahwa guru sedang menuju ke sini untuk memecah fokus pelaku.", quality: "good", score: 60, feedback: "Trik aman dari jarak terjaga; pastikan kamu benar-benar segera memanggil guru.", safeRec: "Jangan mendekat terlalu rapat ke arah perkelahian.", dialogue: "Mereka langsung mundur waktu dengar namamu menyebut guru.", outcome: "Situasi mereda sementara bantuan sekolah dipanggil." },
      { label: "Langsung mendorong balik para pelaku sendirian.", quality: "risky", score: 15, feedback: "Melakukan kekerasan fisik sendiri sangat berbahaya dan dapat melukaimu.", safeRec: "Gunakan strategi non-kekerasan dan panggil orang dewasa.", dialogue: "Jangan ikut dorong-dorongan nanti kamu terluka!", outcome: "Terjadi perkelahian kelompok." }
    ]
  ),
  buildScenario(
    "sim-15",
    15,
    3,
    "Teman Takut Datang ke Sekolah Akibat Bullying",
    "Dukungan Krisis & Eskalasi BK",
    "counseling",
    "Teman dekatmu bercerita sambil menangis bahwa ia sangat takut datang ke sekolah lagi minggu ini karena ejekan yang tidak berhenti. Ia memintamu berjanji tidak memberi tahu siapa pun.",
    "Sebagai teman atau Agen Peer Support, keputusan terbaik adalah...",
    "Dinda",
    "female",
    [
      { label: "Berjanji penuh tidak akan memberi tahu siapa pun karena ingin menjaga rahasia.", quality: "harmful", score: 10, feedback: "Bila menyangkut keselamatan dan tekanan berat, merahasiakan sepenuhnya menghambat bantuan.", safeRec: "Jelaskan secara lembut bahwa keselamatan dan pemulihannya lebih penting.", dialogue: "Aku nggak tahu harus gimana lagi setiap pagi mau berangkat sekolah...", outcome: "Korban terus menderita tanpa bantuan profesional." },
      { label: "Mendengarkan penuh empati, menjelaskan pentingnya bantuan Guru BK, dan menawarkan menemani melapor bersama.", quality: "best", score: 70, feedback: "Sangat profesional dan penuh empati: menghormati perasaan korban sekaligus menegakkan batas keselamatan.", safeRec: "Gunakan fitur Hubungi Guru BK via WhatsApp atau Reporting Center.", dialogue: "Aku masih takut, tapi kalau kamu temani ke Guru BK, aku mau coba.", outcome: "Korban mendapat pendampingan aman dan rencana perlindungan sekolah." },
      { label: "Memintanya berhenti saja bersekolah selama sebulan tanpa memberi tahu Guru BK.", quality: "risky", score: 15, feedback: "Menghindari sekolah tanpa penanganan hanya membuat masalah semakin besar.", safeRec: "Sekolah wajib menciptakan lingkungan aman melalui peran Guru BK dan orang tua.", dialogue: "Nanti aku malah ketinggalan pelajaran dan masalahnya tetap ada...", outcome: "Dampak akademik dan kecemasan semakin meningkat." },
      { label: "Menghubungkan ia ke Agen Peer Support lain dan segera berkonsultasi ke Guru BK tentang langkah aman.", quality: "good", score: 65, feedback: "Mengakui batas peran dan memastikan sistem dukungan sekolah bekerja.", safeRec: "Pastikan hanya Guru BK berwenang yang menerima detail kasus sensitif.", dialogue: "Terima kasih sudah peduli dan tidak meninggalkanku sendirian.", outcome: "Tim dukungan sekolah segera turun tangan." }
    ]
  )
];
var SEED_MATERIALS = [
  {
    id: "mat-1",
    order: 1,
    title: "Mengenal Peran & Batas Agen Peer Support",
    category: "Peer Support Academy",
    description: "Panduan wajib bagi siswa dan calon agen mengenai empati, kerahasiaan, dan kapan harus meneruskan kasus ke Guru BK.",
    content: "Agen Peer Support adalah teman sebaya yang terlatih untuk menjadi pendengar pertama yang hangat, bukan pengganti Guru BK atau psikolog. Tiga prinsip utama: (1) Mendengarkan tanpa menghakimi, (2) Menjaga kerahasiaan informasi pribadi kecuali menyangkut keselamatan, dan (3) Mengeskalasi kasus serius\u2014seperti ancaman fisik, pemerasan, deepfake AI, dan rasa takut datang ke sekolah\u2014langsung kepada Guru BK.",
    mandatory: true,
    audience: ["siswa", "calon_agen", "agen", "guru_bk", "admin"],
    imageUrl: IMG_COUNSELING,
    status: "published",
    createdAt: nowIso
  },
  {
    id: "mat-2",
    order: 2,
    title: "Panduan Etika & Keamanan Digital Sekolah",
    category: "Keamanan Digital",
    description: "Cara mengenali cyberbullying, penyebaran foto tanpa izin, akun palsu, dan manipulasi gambar AI.",
    content: "Ruang digital adalah perpanjangan dari ruang kelas kita. Sebelum mengirim foto, komentar, atau stiker, terapkan uji tiga detik: Apakah ini benar? Apakah ini sopan? Apakah ini sudah mendapat izin? Jika menemukan konten merugikan: jangan teruskan, simpan tangkapan layar secara aman, gunakan fitur blokir/lapor, dan hubungi Guru BK.",
    mandatory: true,
    audience: ["siswa", "calon_agen", "agen", "guru_bk", "admin"],
    imageUrl: IMG_DIGITAL,
    status: "published",
    createdAt: nowIso
  },
  {
    id: "mat-3",
    order: 3,
    title: "Menjadi Bystander Positif dengan Aman (Metode 4D)",
    category: "Pencegahan Bullying",
    description: "Langkah praktis membantu teman tanpa melakukan konfrontasi berbahaya: Distract, Delegate, Delay, Direct (aman).",
    content: "Metode 4D membantu siswa bertindak aman saat menyaksikan perundungan:\n\u2022 Distract (Alihkan): Ajak korban berbicara tentang topik lain agar terlepas dari situasi.\n\u2022 Delegate (Libatkan): Panggil guru, Guru BK, atau petugas sekolah saat situasi tidak aman.\n\u2022 Delay (Dampingi Setelahnya): Dekati korban setelah situasi reda untuk menanyakan keadaannya.\n\u2022 Direct (Tegur Tenang): Hanya lakukan bila situasi benar-benar aman dan tidak berisiko kekerasan.",
    mandatory: false,
    audience: ["siswa", "calon_agen", "agen", "guru_bk", "admin"],
    imageUrl: IMG_COURTYARD,
    status: "published",
    createdAt: nowIso
  },
  {
    id: "mat-4",
    order: 4,
    title: "Mendengarkan Secara Aktif & Validasi Emosi",
    category: "Peer Support Academy",
    description: "Teknik komunikasi empatik agar teman merasa aman dan tidak dihakimi saat bercerita.",
    content: 'Saat teman bercerita, hindari kalimat seperti "kamu terlalu baper" atau "salahmu sendiri". Gunakan kalimat validasi seperti: "Aku dengar kamu merasa tidak nyaman, terima kasih sudah percaya bercerita padaku. Kamu tidak sendiri." Pastikan posisi duduk santai, tatap mata dengan ramah, dan utamakan mendengarkan lebih banyak daripada menasihati.',
    mandatory: true,
    audience: ["calon_agen", "agen", "guru_bk", "admin"],
    imageUrl: IMG_CLASSROOM,
    status: "published",
    createdAt: nowIso
  }
];
var SEED_QUIZZES = [
  {
    id: "quiz-1",
    title: "Evaluasi Kesiapan Bystander Positif",
    category: "Pencegahan Bullying",
    description: "Uji pemahamanmu mengenai candaan verbal, pengucilan sosial, dan cara aman membantu teman.",
    timeLimitMin: 10,
    passingScore: 70,
    status: "published",
    questions: [
      {
        id: "qz1-1",
        question: 'Apa tanda bahwa sebuah "candaan" sudah berubah menjadi bullying verbal?',
        options: [
          "Ketika kedua belah pihak tertawa bersama",
          "Ketika salah satu pihak merasa direndahkan, malu, atau tidak nyaman",
          "Ketika diucapkan di jam istirahat",
          "Ketika didengar guru"
        ],
        correctIndex: 1,
        explanation: "Humor sehat tidak pernah mengorbankan perasaan dan martabat orang lain.",
        points: 25
      },
      {
        id: "qz1-2",
        question: "Dalam metode 4D, apa arti dari Delegate?",
        options: [
          "Menghadapi pelaku berkelompok sendirian",
          "Meminta bantuan guru, Guru BK, atau orang dewasa yang berwenang",
          "Menyebarkan video kejadian",
          "Diam saja dan meninggalkan lokasi"
        ],
        correctIndex: 1,
        explanation: "Delegate berarti melibatkan orang dewasa atau pihak yang berwenang untuk menangani secara aman.",
        points: 25
      },
      {
        id: "qz1-3",
        question: "Mengapa Agen Peer Support harus meneruskan kasus ancaman fisik ke Guru BK?",
        options: [
          "Karena agen bertugas memberikan dukungan awal, bukan menggantikan penanganan profesional sekolah",
          "Karena agen tidak boleh berbicara dengan siswa",
          "Karena laporan akan diumumkan ke seluruh kelas",
          "Tidak perlu diteruskan ke Guru BK"
        ],
        correctIndex: 0,
        explanation: "Batas peran yang jelas menjaga keselamatan korban maupun agen.",
        points: 25
      },
      {
        id: "qz1-4",
        question: "Apa langkah aman pertama saat melihat foto teman disebar tanpa izin di grup kelas?",
        options: [
          "Menyebarkannya ke grup lain",
          "Tidak ikut menyebarkan, menyimpan bukti aman, dan mendukung korban melapor",
          "Memberi reaksi tertawa",
          "Menyalahkan korban"
        ],
        correctIndex: 1,
        explanation: "Memutus rantai penyebaran melindungi korban dari dampak yang lebih luas.",
        points: 25
      }
    ]
  },
  {
    id: "quiz-2",
    title: "Literasi Keamanan Digital & Anti Deepfake AI",
    category: "Keamanan Digital",
    description: "Menguji pemahaman siswa tentang privasi digital, akun palsu, hate comment, dan manipulasi AI.",
    timeLimitMin: 8,
    passingScore: 70,
    status: "published",
    questions: [
      {
        id: "qz2-1",
        question: "Apa dampak konten manipulatif AI (deepfake) yang dibuat tanpa izin korban?",
        options: [
          "Tidak berdampak karena bukan foto asli",
          "Tetap menimbulkan rasa malu, stres, dan kerusakan nama baik nyata",
          "Selalu dianggap lelucon biasa",
          "Hanya berpengaruh di luar sekolah"
        ],
        correctIndex: 1,
        explanation: "Konten palsu yang tersebar cepat tetap menimbulkan luka dan konsekuensi nyata.",
        points: 50
      },
      {
        id: "qz2-2",
        question: "Apa fitur keamanan yang sebaiknya dipakai ketika mendapat komentar jahat di media sosial?",
        options: [
          "Membalas dengan kata kasar",
          "Filter komentar, blokir akun pengganggu, dan laporkan ke platform",
          "Membagikan alamat rumah di bio",
          "Mengunggah nomor pribadi teman"
        ],
        correctIndex: 1,
        explanation: "Fitur filter, blokir, dan lapor menjaga ruang digital tetap aman.",
        points: 50
      }
    ]
  }
];
var SEED_WHATSAPP_CONTACTS = [
  {
    id: "wa-bk-1",
    roleType: "guru_bk",
    userId: "u-bk-1",
    name: "Pak Budi Santoso, S.Pd.",
    titleOrClass: "Guru BK Utama \xB7 Ruang BK Lantai 1",
    phone: "6281234567890",
    defaultMessage: "Halo, Bapak/Ibu Guru BK. Saya ingin meminta bantuan atau berkonsultasi mengenai suatu permasalahan di sekolah. Apakah saya bisa berbicara dengan Bapak/Ibu?",
    isPrimary: true,
    active: true,
    available: true,
    photoUrl: IMG_MALE,
    genderAvatar: "male",
    officeHours: "Senin\u2013Jumat, 07.30\u201314.30 WIB"
  },
  {
    id: "wa-bk-2",
    roleType: "guru_bk",
    userId: "u-bk-2",
    name: "Bu Ratna Dewi, M.Psi.",
    titleOrClass: "Guru BK Konseling Remaja",
    phone: "6281298765432",
    defaultMessage: "Halo, Bapak/Ibu Guru BK. Saya ingin meminta bantuan atau berkonsultasi mengenai suatu permasalahan di sekolah. Apakah saya bisa berbicara dengan Bapak/Ibu?",
    isPrimary: false,
    active: true,
    available: true,
    photoUrl: IMG_FEMALE,
    genderAvatar: "female",
    officeHours: "Senin\u2013Kamis, 08.00\u201314.00 WIB"
  },
  {
    id: "wa-ag-1",
    roleType: "agen",
    userId: "u-agen-1",
    name: "Nisa Rahmawati",
    titleOrClass: "Agen Peer Support \xB7 Kelas XI IPA 2",
    phone: "628135550101",
    defaultMessage: "Halo, saya ingin meminta dukungan teman sebaya. Apakah kamu tersedia untuk berbicara?",
    isPrimary: true,
    active: true,
    available: true,
    photoUrl: IMG_FEMALE,
    genderAvatar: "female",
    officeHours: "Jam Istirahat & Sepulang Sekolah"
  },
  {
    id: "wa-ag-2",
    roleType: "agen",
    userId: "u-agen-2",
    name: "Farhan Pratama",
    titleOrClass: "Agen Peer Support \xB7 Kelas XI IPS 1",
    phone: "628135550202",
    defaultMessage: "Halo, saya ingin meminta dukungan teman sebaya. Apakah kamu tersedia untuk berbicara?",
    isPrimary: false,
    active: true,
    available: true,
    photoUrl: IMG_MALE,
    genderAvatar: "male",
    officeHours: "Jam Istirahat Siang"
  }
];
var SEED_PEER_CONNECT = [
  {
    id: "pc-1",
    studentId: "u-siswa-1",
    studentName: "Raka Mahendra",
    studentClass: "VIII A",
    agentId: "u-agen-1",
    agentName: "Nisa Rahmawati",
    topic: "Tidak nyaman dengan ejekan di kelas",
    message: "Halo Nisa, belakangan ini aku merasa canggung masuk kelas karena sering diejek soal penampilan. Boleh kita ngobrol sebentar saat istirahat?",
    urgency: "sedang",
    status: "accepted",
    agentReply: "Halo Raka, terima kasih sudah berani cerita. Aku siap mendengarkan di bangku taman dekat perpustakaan saat istirahat kedua ya.",
    createdAt: "2026-12-29T03:15:00.000Z",
    updatedAt: "2026-12-29T04:00:00.000Z"
  }
];
var SEED_REPORTS = [
  {
    id: "rep-1",
    code: "PSL-2026-001",
    reporterId: "u-siswa-1",
    reporterName: "Raka Mahendra",
    isAnonymous: false,
    category: "Bullying Verbal & Body Shaming",
    location: "Koridor Kelas VIII",
    incidentDate: "2026-12-28",
    description: "Beberapa kali mendapat komentar mengejek bentuk tubuh saat jam istirahat hingga merasa enggan lewat koridor.",
    urgency: "sedang",
    status: "ditinjau",
    assignedBkId: "u-bk-1",
    assignedBkName: "Pak Budi Santoso, S.Pd.",
    bkNotes: [
      {
        id: "note-1",
        authorName: "Pak Budi Santoso, S.Pd.",
        note: "Siswa sudah dijadwalkan untuk sesi konseling individual yang nyaman pada Kamis pukul 10.00 WIB.",
        createdAt: "2026-12-29T06:30:00.000Z"
      }
    ],
    createdAt: "2026-12-28T09:10:00.000Z",
    updatedAt: "2026-12-29T06:30:00.000Z"
  }
];
var SEED_NOTIFICATIONS = [
  {
    id: "notif-1",
    title: "Selamat Datang di Program EduStory Terbaru",
    body: "Kini tersedia 12 cerita animasi interaktif lengkap dengan kuis pemahaman dan 15 skenario Bystander Simulator Level 1\u20133.",
    targetRoles: ["siswa", "calon_agen", "agen", "guru_bk", "admin"],
    createdAt: "2026-12-30T07:00:00.000Z",
    readBy: []
  },
  {
    id: "notif-2",
    title: "Pengingat Batas Peran Peer Support",
    body: "Seluruh agen wajib mengeskalasi kasus ancaman fisik, pemerasan, atau deepfake AI langsung kepada Guru BK.",
    targetRoles: ["calon_agen", "agen", "guru_bk", "admin"],
    createdAt: "2026-12-29T08:00:00.000Z",
    readBy: []
  }
];

// server/store.ts
var DATA_DIR = path.resolve(process.cwd(), "data");
var UPLOADS_DIR = path.resolve(process.cwd(), "uploads");
var DB_PATH = path.resolve(DATA_DIR, "pesuling_db.json");
var IMG_FEMALE2 = "/src/assets/images/char_female_3d_1798735705205.jpg";
var IMG_MALE2 = "/src/assets/images/char_male_3d_1798735704230.jpg";
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { salt, hash };
}
function verifyPassword(password, salt, expectedHash) {
  if (!salt || !expectedHash) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHash, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}
function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}
function createInitialUsers() {
  const now = "2026-12-30T08:00:00.000Z";
  const blank = { passwordHash: "", passwordSalt: "", hasPassword: false };
  return [
    {
      id: "u-admin-1",
      fullName: "Administrator PESULING",
      displayName: "Admin PESULING",
      nisNip: "ADM-001",
      email: "admin@pesuling.sch.id",
      username: "admin",
      role: "admin",
      classOrPosition: "Super Administrator Sekolah",
      whatsapp: "6281234567890",
      status: "active",
      genderAvatar: "female",
      photoUrl: IMG_FEMALE2,
      createdAt: now,
      activityLog: [{ id: "act-a1", text: "Akun Super Admin disiapkan.", timestamp: now }],
      ...blank
    },
    {
      id: "u-bk-1",
      fullName: "Pak Budi Santoso, S.Pd.",
      displayName: "Pak Budi",
      nisNip: "NIP-19850412",
      email: "budi.bk@pesuling.sch.id",
      username: "budi.gurubk",
      role: "guru_bk",
      classOrPosition: "Koordinator Guru BK",
      whatsapp: "6281234567890",
      status: "active",
      genderAvatar: "male",
      photoUrl: IMG_MALE2,
      specialty: "Konseling Remaja & Pencegahan Perundungan",
      officeHours: "Senin\u2013Jumat, 07.30\u201314.30 WIB",
      createdAt: now,
      activityLog: [{ id: "act-bk1", text: "Terdaftar sebagai Koordinator Guru BK.", timestamp: now }],
      ...blank
    },
    {
      id: "u-bk-2",
      fullName: "Bu Ratna Dewi, M.Psi.",
      displayName: "Bu Ratna",
      nisNip: "NIP-19890821",
      email: "ratna.bk@pesuling.sch.id",
      username: "ratna.gurubk",
      role: "guru_bk",
      classOrPosition: "Guru BK Konseling Digital",
      whatsapp: "6281298765432",
      status: "active",
      genderAvatar: "female",
      photoUrl: IMG_FEMALE2,
      specialty: "Cyberbullying & Perlindungan Privasi Digital",
      officeHours: "Senin\u2013Kamis, 08.00\u201314.00 WIB",
      createdAt: now,
      activityLog: [{ id: "act-bk2", text: "Terdaftar sebagai Guru BK.", timestamp: now }],
      ...blank
    },
    {
      id: "u-agen-1",
      fullName: "Nisa Rahmawati",
      displayName: "Nisa",
      nisNip: "20261012",
      email: "nisa@pesuling.sch.id",
      username: "nisa.agen",
      role: "agen",
      classOrPosition: "Kelas XI IPA 2",
      whatsapp: "628135550101",
      status: "active",
      genderAvatar: "female",
      photoUrl: IMG_FEMALE2,
      agentAvailable: true,
      bio: "Siap mendengarkan dengan tenang dan menemani mencari bantuan aman.",
      createdAt: now,
      activityLog: [{ id: "act-ag1", text: "Lulus pelatihan Peer Support Academy.", timestamp: now }],
      ...blank
    },
    {
      id: "u-agen-2",
      fullName: "Farhan Pratama",
      displayName: "Farhan",
      nisNip: "20261019",
      email: "farhan@pesuling.sch.id",
      username: "farhan.agen",
      role: "agen",
      classOrPosition: "Kelas XI IPS 1",
      whatsapp: "628135550202",
      status: "active",
      genderAvatar: "male",
      photoUrl: IMG_MALE2,
      agentAvailable: true,
      bio: "Mendukung teman sebaya agar tetap nyaman dan berani bersuara dengan aman.",
      createdAt: now,
      activityLog: [{ id: "act-ag2", text: "Lulus pelatihan Peer Support Academy.", timestamp: now }],
      ...blank
    },
    {
      id: "u-calon-1",
      fullName: "Dinda Larasati",
      displayName: "Dinda",
      nisNip: "20262044",
      email: "dinda@pesuling.sch.id",
      username: "dinda.calon",
      role: "calon_agen",
      classOrPosition: "Kelas X MIPA 1",
      status: "active",
      genderAvatar: "female",
      photoUrl: IMG_FEMALE2,
      createdAt: now,
      activityLog: [{ id: "act-c1", text: "Bergabung dalam program Calon Agen Peer Support.", timestamp: now }],
      ...blank
    },
    {
      id: "u-siswa-1",
      fullName: "Raka Mahendra",
      displayName: "Raka",
      nisNip: "20263001",
      email: "raka@pesuling.sch.id",
      username: "raka.siswa",
      role: "siswa",
      classOrPosition: "Kelas VIII A",
      status: "active",
      genderAvatar: "male",
      photoUrl: IMG_MALE2,
      createdAt: now,
      activityLog: [{ id: "act-s1", text: "Akun siswa aktif.", timestamp: now }],
      ...blank
    },
    {
      id: "u-siswa-2",
      fullName: "Alya Putri",
      displayName: "Alya",
      nisNip: "20263002",
      email: "alya@pesuling.sch.id",
      username: "alya.siswa",
      role: "siswa",
      classOrPosition: "Kelas IX B",
      status: "active",
      genderAvatar: "female",
      photoUrl: IMG_FEMALE2,
      createdAt: now,
      activityLog: [{ id: "act-s2", text: "Akun siswa aktif.", timestamp: now }],
      ...blank
    }
  ];
}
function createInitialDatabase() {
  const now = "2026-12-30T08:00:00.000Z";
  return {
    adminClaimed: false,
    users: createInitialUsers(),
    sessions: [],
    edustories: structuredClone(SEED_EDUSTORIES),
    storyProgress: {
      "u-siswa-1": {
        "story-1": {
          storyId: "story-1",
          watchedSeconds: 120,
          completed: false,
          lastWatchedAt: "2026-12-29T10:15:00.000Z"
        },
        "story-2": {
          storyId: "story-2",
          watchedSeconds: 225,
          completed: true,
          quizScore: 100,
          quizPassed: true,
          lastWatchedAt: "2026-12-28T11:30:00.000Z"
        }
      }
    },
    simulatorScenarios: structuredClone(SEED_SCENARIOS),
    simulatorAttempts: {
      "u-siswa-1": [
        {
          id: "att-seed-1",
          scenarioId: "sim-1",
          scenarioTitle: "Ejekan Bentuk Tubuh di Jam Istirahat",
          level: 1,
          firstChoiceId: "C",
          firstChoiceQuality: "best",
          followUpChoiceId: "F1",
          score: 100,
          maxScore: 100,
          badgeEarned: "Bystander Aman",
          completedAt: "2026-12-29T09:00:00.000Z"
        }
      ]
    },
    materials: structuredClone(SEED_MATERIALS),
    completedMaterials: {
      "u-siswa-1": ["mat-1"]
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
        id: "audit-init",
        actorId: "system",
        actorName: "Sistem PESULING",
        actorRole: "admin",
        action: "Inisialisasi Data",
        target: "Platform PESULING",
        category: "settings",
        details: "Memuat 12 cerita EduStory, 15 skenario Bystander Simulator, materi, kuis, dan kontak resmi.",
        createdAt: now
      }
    ],
    settings: structuredClone(SEED_SETTINGS),
    roleMatrix: structuredClone(SEED_ROLE_MATRIX)
  };
}
var cachedDb = null;
function ensureDirectories() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
function loadDb() {
  if (cachedDb) return cachedDb;
  ensureDirectories();
  if (fs.existsSync(DB_PATH)) {
    try {
      const raw = fs.readFileSync(DB_PATH, "utf-8");
      const parsed = JSON.parse(raw);
      cachedDb = parsed;
      return parsed;
    } catch {
      const fresh2 = createInitialDatabase();
      saveDb(fresh2);
      return fresh2;
    }
  }
  const fresh = createInitialDatabase();
  saveDb(fresh);
  return fresh;
}
function saveDb(db) {
  ensureDirectories();
  cachedDb = db;
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), "utf-8");
  fs.renameSync(tmpPath, DB_PATH);
}
function toPublicUser(user) {
  const { passwordHash: _h, passwordSalt: _s, hasPassword: _p, ...rest } = user;
  return rest;
}
function appendAudit(db, actor, category, action, target, details) {
  db.auditLogs.unshift({
    id: `aud-${crypto.randomUUID().slice(0, 8)}`,
    actorId: actor.id,
    actorName: actor.fullName,
    actorRole: actor.role,
    category,
    action,
    target,
    details,
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  });
  if (db.auditLogs.length > 500) {
    db.auditLogs = db.auditLogs.slice(0, 500);
  }
}
function appendUserActivity(user, text) {
  user.activityLog.unshift({
    id: `act-${crypto.randomUUID().slice(0, 8)}`,
    text,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  if (user.activityLog.length > 40) {
    user.activityLog = user.activityLog.slice(0, 40);
  }
}
function isValidRole(role) {
  return ["siswa", "calon_agen", "agen", "guru_bk", "admin"].includes(role);
}
function isValidGender(gender) {
  return gender === "female" || gender === "male";
}
function sanitizePhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("62")) return digits;
  return `62${digits}`;
}
function sanitizeSafeUrl(url) {
  if (!url || typeof url !== "string") return void 0;
  const trimmed = url.trim();
  if (trimmed.startsWith("/") || trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }
  return void 0;
}

// server.ts
dotenv.config();
ensureDirectories();
var PORT = Number(process.env.PORT || 3e3);
var COOKIE_NAME = "pesuling_session";
var MIME_BY_EXT = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".pdf": "application/pdf",
  ".vtt": "text/vtt; charset=utf-8",
  ".srt": "text/plain; charset=utf-8"
};
var UPLOAD_RULES = {
  photo: { allowedExt: [".jpg", ".jpeg", ".png", ".webp"], maxBytes: 3 * 1024 * 1024 },
  thumbnail: { allowedExt: [".jpg", ".jpeg", ".png", ".webp"], maxBytes: 4 * 1024 * 1024 },
  video: { allowedExt: [".mp4", ".webm"], maxBytes: 45 * 1024 * 1024 },
  pdf: { allowedExt: [".pdf"], maxBytes: 15 * 1024 * 1024 },
  subtitle: { allowedExt: [".vtt", ".srt"], maxBytes: 512 * 1024 }
};
function parseCookies(header) {
  const out = {};
  if (!header) return out;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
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
function getEnvAdminPasscode() {
  return (process.env.PESULING_ADMIN_PASSCODE || "").trim();
}
function setSessionCookie(res, token, maxAgeSeconds) {
  res.setHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=${maxAgeSeconds}`
  );
}
function clearSessionCookie(res) {
  res.setHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0`
  );
}
function isOriginSafe(req) {
  const xrw = req.headers["x-requested-with"];
  if (xrw === "PESULING") return true;
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host;
    const host = req.headers["x-forwarded-host"] || req.headers.host || "";
    return originHost === host;
  } catch {
    return false;
  }
}
function createSession(res, userId, rememberMe) {
  const db = loadDb();
  const rawToken = crypto2.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const ttlMs = rememberMe ? 14 * 24 * 60 * 60 * 1e3 : 12 * 60 * 60 * 1e3;
  const now = Date.now();
  db.sessions = db.sessions.filter((s) => new Date(s.expiresAt).getTime() > now);
  db.sessions.push({
    tokenHash,
    userId,
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + ttlMs).toISOString(),
    rememberMe
  });
  saveDb(db);
  if (rememberMe) {
    setSessionCookie(res, rawToken, Math.floor(ttlMs / 1e3));
  }
  return rawToken;
}
function authenticate(req, res, next) {
  const db = loadDb();
  let rawToken = "";
  let usedCookie = false;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    rawToken = authHeader.slice(7).trim();
  } else {
    const cookies = parseCookies(req.headers.cookie);
    if (cookies[COOKIE_NAME]) {
      rawToken = cookies[COOKIE_NAME];
      usedCookie = true;
    }
  }
  if (!rawToken) {
    return res.status(401).json({ error: "Silakan login terlebih dahulu." });
  }
  if (usedCookie && ["POST", "PUT", "PATCH", "DELETE"].includes(req.method) && !isOriginSafe(req)) {
    return res.status(403).json({ error: "Permintaan tidak valid." });
  }
  const tokenHash = hashToken(rawToken);
  const session = db.sessions.find((s) => s.tokenHash === tokenHash);
  if (!session || new Date(session.expiresAt).getTime() <= Date.now()) {
    return res.status(401).json({ error: "Sesi login telah berakhir. Silakan masuk kembali." });
  }
  const user = db.users.find((u) => u.id === session.userId);
  if (!user || user.status !== "active") {
    db.sessions = db.sessions.filter((s) => s.userId !== session.userId);
    saveDb(db);
    return res.status(403).json({ error: "Akun Anda sedang dinonaktifkan oleh administrator." });
  }
  req.user = user;
  req.tokenHash = tokenHash;
  req.usedCookie = usedCookie;
  next();
}
function requireRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Anda tidak memiliki hak akses untuk fitur ini." });
    }
    next();
  };
}
function saveBase64Upload(kind, originalName, dataUrlOrBase64) {
  const rule = UPLOAD_RULES[kind];
  const ext = path2.extname(originalName || "").toLowerCase();
  if (!rule.allowedExt.includes(ext)) {
    throw new Error(`Format file tidak didukung. Gunakan: ${rule.allowedExt.join(", ")}`);
  }
  let base64Body = dataUrlOrBase64;
  const commaIdx = dataUrlOrBase64.indexOf(",");
  if (commaIdx !== -1 && dataUrlOrBase64.startsWith("data:")) {
    base64Body = dataUrlOrBase64.slice(commaIdx + 1);
  }
  const buffer = Buffer.from(base64Body, "base64");
  if (buffer.length === 0) {
    throw new Error("File kosong atau tidak dapat dibaca.");
  }
  if (buffer.length > rule.maxBytes) {
    const mb = Math.round(rule.maxBytes / (1024 * 1024));
    throw new Error(`Ukuran file melebihi batas maksimal ${mb} MB.`);
  }
  const storedName = `${kind}-${crypto2.randomUUID()}${ext}`;
  const resolved = path2.resolve(UPLOADS_DIR, storedName);
  if (!resolved.startsWith(UPLOADS_DIR + path2.sep)) {
    throw new Error("Lokasi file tidak valid.");
  }
  fs2.writeFileSync(resolved, buffer);
  return { url: `/uploads/${storedName}`, filename: storedName };
}
function deleteUploadIfLocal(url) {
  if (!url || !url.startsWith("/uploads/")) return;
  const safeBase = path2.basename(url);
  const resolved = path2.resolve(UPLOADS_DIR, safeBase);
  if (resolved.startsWith(UPLOADS_DIR + path2.sep) && fs2.existsSync(resolved)) {
    try {
      fs2.unlinkSync(resolved);
    } catch {
    }
  }
}
function computeBadges(db, userId) {
  const attempts = db.simulatorAttempts[userId] || [];
  const progress = db.storyProgress[userId] || {};
  const completedStoryCount = Object.values(progress).filter((p) => p.completed).length;
  const badges = [];
  if (completedStoryCount >= 1) {
    badges.push({ id: "b-story-1", title: "Pendengar Empatis", description: "Menyelesaikan cerita EduStory pertama.", earnedAt: "2026-12-28T11:30:00.000Z" });
  }
  if (completedStoryCount >= 4) {
    badges.push({ id: "b-story-4", title: "Penjelajah EduStory", description: "Menyelesaikan 4 atau lebih cerita animasi anti-bullying.", earnedAt: (/* @__PURE__ */ new Date()).toISOString() });
  }
  if (attempts.some((a) => a.score >= 85)) {
    badges.push({ id: "b-sim-safe", title: "Bystander Aman", description: "Mengambil keputusan empatik & aman dengan skor \u2265 85.", earnedAt: attempts[0]?.completedAt || (/* @__PURE__ */ new Date()).toISOString() });
  }
  if (new Set(attempts.map((a) => a.level)).size >= 2) {
    badges.push({ id: "b-sim-lvl", title: "Penjaga Ruang Aman", description: "Menyelesaikan skenario simulator di beberapa tingkat kesulitan.", earnedAt: (/* @__PURE__ */ new Date()).toISOString() });
  }
  if (attempts.some((a) => a.level === 3 && a.score >= 80)) {
    badges.push({ id: "b-sim-l3", title: "Pelindung Digital & Krisis", description: "Lulus skenario Level 3 Lanjutan dengan skor tinggi.", earnedAt: (/* @__PURE__ */ new Date()).toISOString() });
  }
  if (completedStoryCount >= 12 && attempts.length >= 10) {
    badges.push({ id: "b-hero", title: "Teladan Peer Support", description: "Menuntaskan seluruh EduStory dan latihan aktif Bystander Simulator.", earnedAt: (/* @__PURE__ */ new Date()).toISOString() });
  }
  return badges;
}
function srtToVtt(raw) {
  if (raw.trim().startsWith("WEBVTT")) return raw;
  const converted = raw.replace(/\r\n/g, "\n").replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, "$1.$2");
  return `WEBVTT

${converted.trim()}
`;
}
async function startServer() {
  const app = express();
  app.set("trust proxy", 1);
  app.disable("x-powered-by");
  app.use(express.json({ limit: "60mb" }));
  app.get("/uploads/:filename", (req, res) => {
    const rawName = String(req.params.filename || "");
    const safeName = path2.basename(rawName);
    const resolved = path2.resolve(UPLOADS_DIR, safeName);
    if (!resolved.startsWith(UPLOADS_DIR + path2.sep) || !fs2.existsSync(resolved)) {
      return res.status(404).send("File tidak ditemukan.");
    }
    const ext = path2.extname(safeName).toLowerCase();
    const mime = MIME_BY_EXT[ext] || "application/octet-stream";
    const stat = fs2.statSync(resolved);
    res.setHeader("Content-Type", mime);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Accept-Ranges", "bytes");
    const range = req.headers.range;
    if (range && (ext === ".mp4" || ext === ".webm")) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (match) {
        const start = match[1] ? parseInt(match[1], 10) : 0;
        const end = match[2] ? Math.min(parseInt(match[2], 10), stat.size - 1) : stat.size - 1;
        if (start >= stat.size || start > end) {
          return res.status(416).setHeader("Content-Range", `bytes */${stat.size}`).end();
        }
        res.status(206);
        res.setHeader("Content-Range", `bytes ${start}-${end}/${stat.size}`);
        res.setHeader("Content-Length", String(end - start + 1));
        fs2.createReadStream(resolved, { start, end }).pipe(res);
        return;
      }
    }
    res.setHeader("Content-Length", String(stat.size));
    fs2.createReadStream(resolved).pipe(res);
  });
  app.get("/api/export/html", (_req, res) => {
    const publicDir = path2.resolve(process.cwd(), "public");
    const htmlPath = path2.resolve(publicDir, "pesuling-standalone.html");
    if (!htmlPath.startsWith(publicDir + path2.sep) || !fs2.existsSync(htmlPath)) {
      return res.status(404).send("File HTML tidak ditemukan.");
    }
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="pesuling.html"');
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.sendFile(htmlPath);
  });
  app.get("/api/export/vscode-zip", (_req, res) => {
    const publicDir = path2.resolve(process.cwd(), "public");
    const zipPath = path2.resolve(publicDir, "pesuling-vscode.zip");
    if (!zipPath.startsWith(publicDir + path2.sep) || !fs2.existsSync(zipPath)) {
      return res.status(404).send("Arsip project VS Code tidak ditemukan.");
    }
    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", 'attachment; filename="pesuling-vscode.zip"');
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.sendFile(zipPath);
  });
  app.get("/api/bootstrap/status", (_req, res) => {
    const db = loadDb();
    const envPasscodeConfigured = getEnvAdminPasscode().length > 0;
    const adminUser = db.users.find((u) => u.role === "admin");
    const needsAdminSetup = !envPasscodeConfigured && !db.adminClaimed && (!adminUser || !adminUser.hasPassword);
    res.json({
      needsAdminSetup,
      envPasscodeConfigured,
      schoolName: db.settings.schoolName,
      appName: db.settings.appName,
      tagline: db.settings.tagline
    });
  });
  app.post("/api/bootstrap/claim-admin", (req, res) => {
    const db = loadDb();
    const envPasscodeConfigured = getEnvAdminPasscode().length > 0;
    if (envPasscodeConfigured || db.adminClaimed) {
      return res.status(409).json({ error: "Pengaturan awal admin sudah dikunci." });
    }
    const adminPassword = String(req.body?.adminPassword || "");
    const demoPassword = String(req.body?.demoPassword || "").trim();
    if (adminPassword.length < 6) {
      return res.status(400).json({ error: "Password admin minimal 6 karakter." });
    }
    if (demoPassword && demoPassword.length < 6) {
      return res.status(400).json({ error: "Password akun sekolah awal minimal 6 karakter." });
    }
    const adminUser = db.users.find((u) => u.role === "admin");
    if (adminUser) {
      const { salt, hash } = hashPassword(adminPassword);
      adminUser.passwordSalt = salt;
      adminUser.passwordHash = hash;
      adminUser.hasPassword = true;
      appendUserActivity(adminUser, "Password awal Super Admin diaktifkan.");
    }
    const userInitialPwd = demoPassword || adminPassword;
    if (demoPassword) {
      for (const u of db.users) {
        if (u.role !== "admin" && !u.hasPassword) {
          const { salt, hash } = hashPassword(userInitialPwd);
          u.passwordSalt = salt;
          u.passwordHash = hash;
          u.hasPassword = true;
          appendUserActivity(u, "Password awal disiapkan melalui pengaturan sekolah.");
        }
      }
    }
    db.adminClaimed = true;
    appendAudit(
      db,
      { id: adminUser?.id || "admin", fullName: adminUser?.fullName || "Administrator", role: "admin" },
      "auth",
      "Aktivasi Awal Sistem",
      "Akun Administrator",
      demoPassword ? "Super Admin menetapkan password utama dan password awal akun sekolah." : "Super Admin menetapkan password utama."
    );
    saveDb(db);
    const token = adminUser ? createSession(res, adminUser.id, false) : "";
    res.json({
      ok: true,
      token,
      user: adminUser ? toPublicUser(adminUser) : null,
      demoAccountsActivated: Boolean(demoPassword)
    });
  });
  app.post("/api/auth/login", (req, res) => {
    const db = loadDb();
    const identifier = String(req.body?.identifier || "").trim().toLowerCase();
    const password = String(req.body?.password || "");
    const rememberMe = Boolean(req.body?.rememberMe);
    if (!identifier || !password) {
      return res.status(400).json({ error: "Masukkan username/NIS/email dan password." });
    }
    const user = db.users.find(
      (u) => u.username.toLowerCase() === identifier || u.email.toLowerCase() === identifier || u.nisNip.toLowerCase() === identifier
    );
    if (!user) {
      return res.status(401).json({ error: "Akun atau password tidak sesuai." });
    }
    if (user.status !== "active") {
      return res.status(403).json({ error: "Akun Anda sedang dinonaktifkan oleh administrator." });
    }
    let valid = false;
    const envPasscode = getEnvAdminPasscode();
    if (user.role === "admin" && envPasscode) {
      const a = Buffer.from(password);
      const b = Buffer.from(envPasscode);
      if (a.length === b.length && crypto2.timingSafeEqual(a, b)) {
        valid = true;
      }
    }
    if (!valid && user.hasPassword) {
      valid = verifyPassword(password, user.passwordSalt, user.passwordHash);
    }
    if (!valid) {
      if (user.role === "admin" && !db.adminClaimed && !envPasscode) {
        return res.status(401).json({ error: "Silakan selesaikan Pengaturan Awal Admin terlebih dahulu." });
      }
      if (!user.hasPassword) {
        return res.status(401).json({ error: "Akun ini belum memiliki password aktif. Hubungi admin untuk reset password." });
      }
      return res.status(401).json({ error: "Akun atau password tidak sesuai." });
    }
    user.lastLoginAt = (/* @__PURE__ */ new Date()).toISOString();
    appendUserActivity(user, "Berhasil login ke PESULING.");
    if (user.role === "admin") {
      appendAudit(db, user, "auth", "Login Admin", user.username, "Masuk ke Dashboard Administrator.");
    }
    saveDb(db);
    const token = createSession(res, user.id, rememberMe);
    res.json({ token, user: toPublicUser(user) });
  });
  app.get("/api/auth/me", authenticate, (req, res) => {
    res.json({ user: toPublicUser(req.user) });
  });
  app.post("/api/auth/logout", authenticate, (req, res) => {
    const db = loadDb();
    if (req.tokenHash) {
      db.sessions = db.sessions.filter((s) => s.tokenHash !== req.tokenHash);
      saveDb(db);
    }
    clearSessionCookie(res);
    res.json({ ok: true });
  });
  app.post("/api/auth/forgot-password", (req, res) => {
    const db = loadDb();
    if (!db.settings.enablePublicResetRequest) {
      return res.status(403).json({ error: "Pengajuan reset mandiri sedang ditutup. Hubungi admin sekolah." });
    }
    const identifier = String(req.body?.identifier || "").trim();
    const note = String(req.body?.note || "").trim().slice(0, 300);
    if (!identifier) {
      return res.status(400).json({ error: "Masukkan username, NIS, atau email Anda." });
    }
    db.passwordResetRequests.unshift({
      id: `rst-${crypto2.randomUUID().slice(0, 8)}`,
      identifier: identifier.slice(0, 120),
      note,
      status: "pending",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    saveDb(db);
    res.json({
      ok: true,
      message: "Permintaan reset password telah diteruskan ke Administrator sekolah. Demi keamanan, admin akan melakukan verifikasi dan memberikan password sementara."
    });
  });
  app.get("/api/app/bootstrap", authenticate, (req, res) => {
    const db = loadDb();
    const user = req.user;
    const isAdmin = user.role === "admin";
    const isBk = user.role === "guru_bk";
    const edustories = isAdmin ? [...db.edustories].sort((a, b) => a.order - b.order) : db.edustories.filter((s) => s.status === "published" && s.active).sort((a, b) => a.order - b.order);
    const simulatorScenarios = isAdmin ? [...db.simulatorScenarios].sort((a, b) => a.order - b.order) : db.simulatorScenarios.filter((s) => s.status === "published").sort((a, b) => a.order - b.order);
    const materials = isAdmin ? [...db.materials].sort((a, b) => a.order - b.order) : db.materials.filter((m) => m.status === "published" && m.audience.includes(user.role)).sort((a, b) => a.order - b.order);
    const quizzes = isAdmin ? db.quizzes : db.quizzes.filter((q) => q.status === "published");
    const whatsappContacts = isAdmin ? db.whatsappContacts : db.whatsappContacts.filter((c) => c.active);
    const notifications = db.notifications.filter((n) => n.targetRoles.includes(user.role) || isAdmin);
    const storyProgressMap = db.storyProgress[user.id] || {};
    const simulatorAttempts = db.simulatorAttempts[user.id] || [];
    const quizScores = db.quizResults[user.id] || {};
    const completedMaterials = db.completedMaterials[user.id] || [];
    const badges = computeBadges(db, user.id);
    const visibleAgents = db.users.filter((u) => u.role === "agen" && u.status === "active").map((u) => ({
      id: u.id,
      fullName: u.fullName,
      classOrPosition: u.classOrPosition,
      photoUrl: u.photoUrl,
      genderAvatar: u.genderAvatar,
      agentAvailable: u.agentAvailable !== false,
      bio: u.bio || ""
    }));
    const peerConnectRequests = isAdmin || isBk || user.role === "agen" ? db.peerConnectRequests : db.peerConnectRequests.filter((r) => r.studentId === user.id);
    const reports = isAdmin || isBk ? db.reports : db.reports.filter((r) => r.reporterId === user.id);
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
        totalStories: edustories.filter((s) => s.status === "published" && s.active).length,
        storyProgressMap,
        simulatorAttempts,
        quizScores,
        completedMaterials,
        badges,
        recentActivity: user.activityLog.slice(0, 10).map((a) => ({ id: a.id, label: a.text, timestamp: a.timestamp }))
      }
    });
  });
  app.patch("/api/profile", authenticate, (req, res) => {
    const db = loadDb();
    const user = db.users.find((u) => u.id === req.user.id);
    const { displayName, genderAvatar, bio, agentAvailable } = req.body || {};
    if (typeof displayName === "string" && displayName.trim().length >= 2) {
      user.displayName = displayName.trim().slice(0, 60);
    }
    if (genderAvatar && isValidGender(genderAvatar)) {
      user.genderAvatar = genderAvatar;
    }
    if (typeof bio === "string") {
      user.bio = bio.trim().slice(0, 240);
    }
    if (typeof agentAvailable === "boolean" && user.role === "agen") {
      user.agentAvailable = agentAvailable;
      const wa = db.whatsappContacts.find((c) => c.userId === user.id);
      if (wa) wa.available = agentAvailable;
    }
    appendUserActivity(user, "Memperbarui informasi profil.");
    saveDb(db);
    res.json({ user: toPublicUser(user) });
  });
  app.post("/api/profile/photo", authenticate, (req, res) => {
    try {
      const { filename, dataUrl } = req.body || {};
      if (!filename || !dataUrl) {
        return res.status(400).json({ error: "Data foto tidak lengkap." });
      }
      const db = loadDb();
      const user = db.users.find((u) => u.id === req.user.id);
      const saved = saveBase64Upload("photo", String(filename), String(dataUrl));
      deleteUploadIfLocal(user.photoUrl);
      user.photoUrl = saved.url;
      const wa = db.whatsappContacts.find((c) => c.userId === user.id);
      if (wa) wa.photoUrl = saved.url;
      appendUserActivity(user, "Memperbarui foto profil.");
      saveDb(db);
      res.json({ user: toPublicUser(user), photoUrl: saved.url });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : "Gagal mengunggah foto." });
    }
  });
  app.delete("/api/profile/photo", authenticate, (req, res) => {
    const db = loadDb();
    const user = db.users.find((u) => u.id === req.user.id);
    deleteUploadIfLocal(user.photoUrl);
    user.photoUrl = void 0;
    const wa = db.whatsappContacts.find((c) => c.userId === user.id);
    if (wa) wa.photoUrl = void 0;
    appendUserActivity(user, "Menghapus foto profil khusus (kembali ke avatar default).");
    saveDb(db);
    res.json({ user: toPublicUser(user) });
  });
  app.post("/api/profile/password", authenticate, (req, res) => {
    const db = loadDb();
    const user = db.users.find((u) => u.id === req.user.id);
    const currentPassword = String(req.body?.currentPassword || "");
    const newPassword = String(req.body?.newPassword || "");
    if (newPassword.length < 6) {
      return res.status(400).json({ error: "Password baru minimal 6 karakter." });
    }
    const envPasscode = getEnvAdminPasscode();
    let validCurrent = false;
    if (user.role === "admin" && envPasscode && currentPassword === envPasscode) {
      validCurrent = true;
    } else if (user.hasPassword) {
      validCurrent = verifyPassword(currentPassword, user.passwordSalt, user.passwordHash);
    }
    if (!validCurrent) {
      return res.status(400).json({ error: "Password saat ini tidak sesuai." });
    }
    const { salt, hash } = hashPassword(newPassword);
    user.passwordSalt = salt;
    user.passwordHash = hash;
    user.hasPassword = true;
    appendUserActivity(user, "Berhasil mengubah password akun.");
    if (user.role === "admin") {
      appendAudit(db, user, "auth", "Ubah Password", user.username, "Admin memperbarui password pribadi.");
    }
    saveDb(db);
    res.json({ ok: true });
  });
  app.post("/api/edustories/:id/view", authenticate, (req, res) => {
    const db = loadDb();
    const story = db.edustories.find((s) => s.id === req.params.id);
    if (!story) return res.status(404).json({ error: "Cerita tidak ditemukan." });
    story.views += 1;
    saveDb(db);
    res.json({ views: story.views });
  });
  app.post("/api/edustories/:id/progress", authenticate, (req, res) => {
    const db = loadDb();
    const user = req.user;
    const story = db.edustories.find((s) => s.id === req.params.id);
    if (!story) return res.status(404).json({ error: "Cerita tidak ditemukan." });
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
      lastWatchedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    if (completed && !prev?.completed) {
      appendUserActivity(user, `Menyelesaikan cerita EduStory: "${story.title}".`);
    }
    saveDb(db);
    res.json({ progress: db.storyProgress[user.id][story.id], badges: computeBadges(db, user.id) });
  });
  app.post("/api/edustories/:id/quiz", authenticate, (req, res) => {
    const db = loadDb();
    const user = req.user;
    const story = db.edustories.find((s) => s.id === req.params.id);
    if (!story) return res.status(404).json({ error: "Cerita tidak ditemukan." });
    const answers = Array.isArray(req.body?.answers) ? req.body.answers : [];
    let earned = 0;
    let total = 0;
    const details = story.quizQuestions.map((q, idx) => {
      total += q.points;
      const correct = Number(answers[idx]) === q.correctIndex;
      if (correct) earned += q.points;
      return { questionId: q.id, correct, correctIndex: q.correctIndex, explanation: q.explanation };
    });
    const pct = total > 0 ? Math.round(earned / total * 100) : 100;
    const passed = pct >= 70;
    if (!db.storyProgress[user.id]) db.storyProgress[user.id] = {};
    const prev = db.storyProgress[user.id][story.id];
    db.storyProgress[user.id][story.id] = {
      storyId: story.id,
      watchedSeconds: Math.max(prev?.watchedSeconds || 0, story.durationSeconds),
      completed: true,
      quizScore: pct,
      quizPassed: passed,
      lastWatchedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    appendUserActivity(user, `Menyelesaikan kuis EduStory "${story.title}" dengan nilai ${pct}.`);
    saveDb(db);
    res.json({ score: pct, passed, details, progress: db.storyProgress[user.id][story.id], badges: computeBadges(db, user.id) });
  });
  app.post("/api/admin/edustories", authenticate, requireRoles("admin"), (req, res) => {
    const db = loadDb();
    const body = req.body || {};
    if (!body.title || !body.category) {
      return res.status(400).json({ error: "Judul dan kategori wajib diisi." });
    }
    const id = `story-${crypto2.randomUUID().slice(0, 8)}`;
    const nextOrder = db.edustories.length + 1;
    const newStory = {
      id,
      order: Number(body.order || nextOrder),
      title: String(body.title).trim(),
      category: String(body.category).trim(),
      theme: String(body.theme || body.category).trim(),
      summary: String(body.summary || "").trim(),
      durationLabel: String(body.durationLabel || "3:00"),
      durationSeconds: Number(body.durationSeconds || 180),
      thumbnailUrl: sanitizeSafeUrl(body.thumbnailUrl) || "/src/assets/images/edustory_classroom_1798735706117.jpg",
      mandatory: Boolean(body.mandatory),
      status: body.status === "draft" ? "draft" : "published",
      active: body.active !== false,
      views: 0,
      moralMessage: String(body.moralMessage || "Setiap siswa berhak merasa aman dan dihormati."),
      learningPoints: Array.isArray(body.learningPoints) && body.learningPoints.length > 0 ? body.learningPoints.map((p) => String(p)) : ["Saling menghargai sesama teman.", "Laporkan perundungan kepada Guru BK."],
      narrationFull: String(body.narrationFull || body.summary || ""),
      characters: Array.isArray(body.characters) && body.characters.length > 0 ? body.characters : [{ name: "Dinda", role: "Siswi", gender: "female" }, { name: "Raka", role: "Siswa", gender: "male" }],
      scenes: Array.isArray(body.scenes) && body.scenes.length > 0 ? body.scenes : [
        {
          id: `${id}-sc1`,
          sceneNumber: 1,
          title: "Pengenalan Situasi",
          backdrop: "classroom",
          durationSec: 30,
          narration: String(body.summary || body.title),
          speaker: "Dinda",
          speakerGender: "female",
          dialogue: "Mari kita pelajari bersama bagaimana bersikap aman dan empatik dalam situasi ini.",
          subtitle: String(body.summary || body.title),
          mood: "supportive"
        }
      ],
      quizQuestions: Array.isArray(body.quizQuestions) && body.quizQuestions.length > 0 ? body.quizQuestions : [
        {
          id: `${id}-q1`,
          question: `Apa pesan utama dari cerita "${String(body.title).trim()}"?`,
          options: [
            "Saling menghormati dan berani meminta bantuan Guru BK saat dibutuhkan",
            "Menertawakan teman yang sedang kesulitan",
            "Menyebarkan masalah pribadi teman",
            "Mengabaikan keselamatan diri"
          ],
          correctIndex: 0,
          explanation: "Empati dan pelaporan aman menciptakan sekolah bebas perundungan.",
          points: 100
        }
      ],
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.edustories.push(newStory);
    appendAudit(db, req.user, "content", "Tambah EduStory", newStory.title, `Status: ${newStory.status}`);
    saveDb(db);
    res.status(201).json({ story: newStory });
  });
  app.patch("/api/admin/edustories/:id", authenticate, requireRoles("admin"), (req, res) => {
    const db = loadDb();
    const story = db.edustories.find((s) => s.id === req.params.id);
    if (!story) return res.status(404).json({ error: "Cerita tidak ditemukan." });
    const body = req.body || {};
    if (typeof body.title === "string") story.title = body.title.trim();
    if (typeof body.category === "string") story.category = body.category.trim();
    if (typeof body.theme === "string") story.theme = body.theme.trim();
    if (typeof body.summary === "string") story.summary = body.summary.trim();
    if (typeof body.narrationFull === "string") story.narrationFull = body.narrationFull.trim();
    if (typeof body.moralMessage === "string") story.moralMessage = body.moralMessage.trim();
    if (typeof body.durationLabel === "string") story.durationLabel = body.durationLabel.trim();
    if (typeof body.durationSeconds === "number") story.durationSeconds = body.durationSeconds;
    if (typeof body.order === "number") story.order = body.order;
    if (typeof body.mandatory === "boolean") story.mandatory = body.mandatory;
    if (typeof body.active === "boolean") story.active = body.active;
    if (body.status === "draft" || body.status === "published") story.status = body.status;
    if (Array.isArray(body.learningPoints)) story.learningPoints = body.learningPoints.map((x) => String(x));
    story.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    appendAudit(db, req.user, "content", "Edit EduStory", story.title, `Status: ${story.status}, Aktif: ${story.active}`);
    saveDb(db);
    res.json({ story });
  });
  app.delete("/api/admin/edustories/:id", authenticate, requireRoles("admin"), (req, res) => {
    const db = loadDb();
    const idx = db.edustories.findIndex((s) => s.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Cerita tidak ditemukan." });
    const [removed] = db.edustories.splice(idx, 1);
    deleteUploadIfLocal(removed.videoUrl);
    deleteUploadIfLocal(removed.subtitleUrl);
    appendAudit(db, req.user, "content", "Hapus EduStory", removed.title, "Cerita dan file video terkait dihapus.");
    saveDb(db);
    res.json({ ok: true });
  });
  app.post("/api/admin/edustories/:id/video", authenticate, requireRoles("admin"), (req, res) => {
    try {
      const db = loadDb();
      const story = db.edustories.find((s) => s.id === req.params.id);
      if (!story) return res.status(404).json({ error: "Cerita tidak ditemukan." });
      const { filename, dataUrl, durationSeconds, durationLabel } = req.body || {};
      if (!filename || !dataUrl) return res.status(400).json({ error: "File video MP4/WebM tidak ditemukan." });
      const saved = saveBase64Upload("video", String(filename), String(dataUrl));
      deleteUploadIfLocal(story.videoUrl);
      story.videoUrl = saved.url;
      if (typeof durationSeconds === "number" && durationSeconds > 0) {
        story.durationSeconds = Math.round(durationSeconds);
      }
      if (typeof durationLabel === "string" && durationLabel.trim()) {
        story.durationLabel = durationLabel.trim();
      }
      story.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
      appendAudit(db, req.user, "video", "Upload Video EduStory", story.title, `File: ${saved.filename}`);
      saveDb(db);
      res.json({ story });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : "Gagal mengunggah video." });
    }
  });
  app.delete("/api/admin/edustories/:id/video", authenticate, requireRoles("admin"), (req, res) => {
    const db = loadDb();
    const story = db.edustories.find((s) => s.id === req.params.id);
    if (!story) return res.status(404).json({ error: "Cerita tidak ditemukan." });
    deleteUploadIfLocal(story.videoUrl);
    story.videoUrl = void 0;
    story.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    appendAudit(db, req.user, "video", "Hapus Video EduStory", story.title, "Video MP4 dihapus dari cerita.");
    saveDb(db);
    res.json({ story });
  });
  app.post("/api/admin/edustories/:id/thumbnail", authenticate, requireRoles("admin"), (req, res) => {
    try {
      const db = loadDb();
      const story = db.edustories.find((s) => s.id === req.params.id);
      if (!story) return res.status(404).json({ error: "Cerita tidak ditemukan." });
      const { filename, dataUrl } = req.body || {};
      const saved = saveBase64Upload("thumbnail", String(filename), String(dataUrl));
      deleteUploadIfLocal(story.thumbnailUrl);
      story.thumbnailUrl = saved.url;
      story.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
      appendAudit(db, req.user, "video", "Ganti Thumbnail EduStory", story.title, saved.filename);
      saveDb(db);
      res.json({ story });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : "Gagal mengunggah thumbnail." });
    }
  });
  app.post("/api/admin/edustories/:id/subtitle", authenticate, requireRoles("admin"), (req, res) => {
    try {
      const db = loadDb();
      const story = db.edustories.find((s) => s.id === req.params.id);
      if (!story) return res.status(404).json({ error: "Cerita tidak ditemukan." });
      const { filename, textContent } = req.body || {};
      if (!textContent || typeof textContent !== "string") {
        return res.status(400).json({ error: "Isi subtitle tidak boleh kosong." });
      }
      const vttContent = srtToVtt(textContent);
      const storedName = `subtitle-${crypto2.randomUUID()}.vtt`;
      const resolved = path2.resolve(UPLOADS_DIR, storedName);
      if (!resolved.startsWith(UPLOADS_DIR + path2.sep)) {
        return res.status(400).json({ error: "Lokasi subtitle tidak valid." });
      }
      fs2.writeFileSync(resolved, vttContent, "utf-8");
      deleteUploadIfLocal(story.subtitleUrl);
      story.subtitleUrl = `/uploads/${storedName}`;
      story.subtitleText = vttContent;
      story.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
      appendAudit(db, req.user, "video", "Upload Subtitle EduStory", story.title, String(filename || storedName));
      saveDb(db);
      res.json({ story });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : "Gagal menyimpan subtitle." });
    }
  });
  app.post("/api/simulator/attempts", authenticate, (req, res) => {
    const db = loadDb();
    const user = req.user;
    const { scenarioId, firstChoiceId, followUpChoiceId } = req.body || {};
    const scenario = db.simulatorScenarios.find((s) => s.id === scenarioId);
    if (!scenario) return res.status(404).json({ error: "Skenario tidak ditemukan." });
    const firstOpt = scenario.options.find((o) => o.id === firstChoiceId);
    if (!firstOpt) return res.status(400).json({ error: "Pilihan tidak valid." });
    const followOpt = firstOpt.followUpOptions.find((f) => f.id === followUpChoiceId);
    const totalScore = Math.max(0, Math.min(100, firstOpt.scoreDelta + (followOpt?.scoreDelta || 0)));
    const attempt = {
      id: `att-${crypto2.randomUUID().slice(0, 8)}`,
      scenarioId: scenario.id,
      scenarioTitle: scenario.title,
      level: scenario.level,
      firstChoiceId: firstOpt.id,
      firstChoiceQuality: firstOpt.quality,
      followUpChoiceId: followOpt?.id || "",
      score: totalScore,
      maxScore: 100,
      badgeEarned: totalScore >= 90 ? "Bystander Teladan" : totalScore >= 70 ? "Bystander Aman" : void 0,
      completedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    if (!db.simulatorAttempts[user.id]) db.simulatorAttempts[user.id] = [];
    db.simulatorAttempts[user.id].unshift(attempt);
    appendUserActivity(user, `Menyelesaikan simulasi "${scenario.title}" (skor ${totalScore}/100).`);
    saveDb(db);
    res.json({ attempt, badges: computeBadges(db, user.id) });
  });
  app.post("/api/admin/simulator", authenticate, requireRoles("admin"), (req, res) => {
    const db = loadDb();
    const body = req.body || {};
    if (!body.title || !body.situation) {
      return res.status(400).json({ error: "Judul dan situasi skenario wajib diisi." });
    }
    const level = body.level === 2 ? 2 : body.level === 3 ? 3 : 1;
    const scenario = {
      id: `sim-${crypto2.randomUUID().slice(0, 8)}`,
      order: db.simulatorScenarios.length + 1,
      level,
      levelLabel: level === 1 ? "Pemula" : level === 2 ? "Menengah" : "Lanjutan",
      title: String(body.title).trim(),
      category: String(body.category || "Pencegahan Bullying").trim(),
      backdrop: ["classroom", "courtyard", "digital", "counseling"].includes(body.backdrop) ? body.backdrop : "courtyard",
      characters: [
        { name: String(body.victimName || "Raka"), role: "Teman terdampak", gender: body.victimGender === "female" ? "female" : "male" },
        { name: "Kamu", role: "Saksi", gender: "female" }
      ],
      situation: String(body.situation).trim(),
      question: String(body.question || "Apa tindakan paling aman yang akan kamu pilih?").trim(),
      status: body.status === "draft" ? "draft" : "published",
      options: Array.isArray(body.options) && body.options.length >= 3 ? body.options : db.simulatorScenarios[0].options
    };
    db.simulatorScenarios.push(scenario);
    appendAudit(db, req.user, "content", "Tambah Skenario Simulator", scenario.title, `Level ${scenario.level}`);
    saveDb(db);
    res.status(201).json({ scenario });
  });
  app.patch("/api/admin/simulator/:id", authenticate, requireRoles("admin"), (req, res) => {
    const db = loadDb();
    const sc = db.simulatorScenarios.find((s) => s.id === req.params.id);
    if (!sc) return res.status(404).json({ error: "Skenario tidak ditemukan." });
    const body = req.body || {};
    if (typeof body.title === "string") sc.title = body.title.trim();
    if (typeof body.category === "string") sc.category = body.category.trim();
    if (typeof body.situation === "string") sc.situation = body.situation.trim();
    if (typeof body.question === "string") sc.question = body.question.trim();
    if (body.level === 1 || body.level === 2 || body.level === 3) {
      sc.level = body.level;
      sc.levelLabel = body.level === 1 ? "Pemula" : body.level === 2 ? "Menengah" : "Lanjutan";
    }
    if (body.status === "draft" || body.status === "published") sc.status = body.status;
    if (Array.isArray(body.options) && body.options.length >= 3) sc.options = body.options;
    appendAudit(db, req.user, "content", "Edit Skenario Simulator", sc.title, `Level ${sc.level}, Status: ${sc.status}`);
    saveDb(db);
    res.json({ scenario: sc });
  });
  app.delete("/api/admin/simulator/:id", authenticate, requireRoles("admin"), (req, res) => {
    const db = loadDb();
    const idx = db.simulatorScenarios.findIndex((s) => s.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Skenario tidak ditemukan." });
    const [removed] = db.simulatorScenarios.splice(idx, 1);
    appendAudit(db, req.user, "content", "Hapus Skenario Simulator", removed.title, "Skenario dihapus.");
    saveDb(db);
    res.json({ ok: true });
  });
  app.post("/api/materials/:id/toggle-complete", authenticate, (req, res) => {
    const db = loadDb();
    const user = req.user;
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
  app.post("/api/admin/materials", authenticate, requireRoles("admin"), (req, res) => {
    try {
      const db = loadDb();
      const body = req.body || {};
      if (!body.title) return res.status(400).json({ error: "Judul materi wajib diisi." });
      let fileUrl;
      let fileName;
      if (body.pdfBase64 && body.pdfName) {
        const saved = saveBase64Upload("pdf", String(body.pdfName), String(body.pdfBase64));
        fileUrl = saved.url;
        fileName = String(body.pdfName);
      }
      let imageUrl;
      if (body.imageBase64 && body.imageName) {
        const saved = saveBase64Upload("thumbnail", String(body.imageName), String(body.imageBase64));
        imageUrl = saved.url;
      }
      const mat = {
        id: `mat-${crypto2.randomUUID().slice(0, 8)}`,
        order: Number(body.order || db.materials.length + 1),
        title: String(body.title).trim(),
        category: String(body.category || "Umum").trim(),
        description: String(body.description || "").trim(),
        content: String(body.content || "").trim(),
        mandatory: Boolean(body.mandatory),
        audience: Array.isArray(body.audience) && body.audience.length > 0 ? body.audience : ["siswa", "calon_agen", "agen", "guru_bk", "admin"],
        fileUrl,
        fileName,
        imageUrl,
        status: body.status === "draft" ? "draft" : "published",
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      db.materials.push(mat);
      appendAudit(db, req.user, "content", "Tambah Materi", mat.title, `Status: ${mat.status}`);
      saveDb(db);
      res.status(201).json({ material: mat });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : "Gagal menambah materi." });
    }
  });
  app.patch("/api/admin/materials/:id", authenticate, requireRoles("admin"), (req, res) => {
    const db = loadDb();
    const mat = db.materials.find((m) => m.id === req.params.id);
    if (!mat) return res.status(404).json({ error: "Materi tidak ditemukan." });
    const body = req.body || {};
    if (typeof body.title === "string") mat.title = body.title.trim();
    if (typeof body.category === "string") mat.category = body.category.trim();
    if (typeof body.description === "string") mat.description = body.description.trim();
    if (typeof body.content === "string") mat.content = body.content.trim();
    if (typeof body.mandatory === "boolean") mat.mandatory = body.mandatory;
    if (typeof body.order === "number") mat.order = body.order;
    if (body.status === "draft" || body.status === "published") mat.status = body.status;
    appendAudit(db, req.user, "content", "Edit Materi", mat.title, `Status: ${mat.status}`);
    saveDb(db);
    res.json({ material: mat });
  });
  app.delete("/api/admin/materials/:id", authenticate, requireRoles("admin"), (req, res) => {
    const db = loadDb();
    const idx = db.materials.findIndex((m) => m.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Materi tidak ditemukan." });
    const [removed] = db.materials.splice(idx, 1);
    deleteUploadIfLocal(removed.fileUrl);
    deleteUploadIfLocal(removed.imageUrl);
    appendAudit(db, req.user, "content", "Hapus Materi", removed.title, "Materi dihapus.");
    saveDb(db);
    res.json({ ok: true });
  });
  app.post("/api/quizzes/:id/submit", authenticate, (req, res) => {
    const db = loadDb();
    const user = req.user;
    const quiz = db.quizzes.find((q) => q.id === req.params.id);
    if (!quiz) return res.status(404).json({ error: "Kuis tidak ditemukan." });
    const answers = Array.isArray(req.body?.answers) ? req.body.answers : [];
    let score = 0;
    let maxScore = 0;
    const feedback = quiz.questions.map((q, idx) => {
      maxScore += q.points;
      const correct = Number(answers[idx]) === q.correctIndex;
      if (correct) score += q.points;
      return { questionId: q.id, correct, correctIndex: q.correctIndex, explanation: q.explanation };
    });
    const pct = maxScore > 0 ? Math.round(score / maxScore * 100) : 100;
    const passed = pct >= quiz.passingScore;
    if (!db.quizResults[user.id]) db.quizResults[user.id] = {};
    db.quizResults[user.id][quiz.id] = { score: pct, maxScore: 100, passed, completedAt: (/* @__PURE__ */ new Date()).toISOString() };
    appendUserActivity(user, `Mengerjakan kuis "${quiz.title}" dengan skor ${pct}/100.`);
    saveDb(db);
    res.json({ score: pct, passed, feedback });
  });
  app.post("/api/admin/quizzes", authenticate, requireRoles("admin"), (req, res) => {
    const db = loadDb();
    const body = req.body || {};
    if (!body.title) return res.status(400).json({ error: "Judul kuis wajib diisi." });
    const quiz = {
      id: `quiz-${crypto2.randomUUID().slice(0, 8)}`,
      title: String(body.title).trim(),
      category: String(body.category || "Umum").trim(),
      description: String(body.description || "").trim(),
      timeLimitMin: Number(body.timeLimitMin || 10),
      passingScore: Number(body.passingScore || 70),
      status: body.status === "draft" ? "draft" : "published",
      questions: Array.isArray(body.questions) ? body.questions : []
    };
    db.quizzes.push(quiz);
    appendAudit(db, req.user, "content", "Tambah Kuis", quiz.title, `${quiz.questions.length} soal`);
    saveDb(db);
    res.status(201).json({ quiz });
  });
  app.patch("/api/admin/quizzes/:id", authenticate, requireRoles("admin"), (req, res) => {
    const db = loadDb();
    const quiz = db.quizzes.find((q) => q.id === req.params.id);
    if (!quiz) return res.status(404).json({ error: "Kuis tidak ditemukan." });
    const body = req.body || {};
    if (typeof body.title === "string") quiz.title = body.title.trim();
    if (typeof body.category === "string") quiz.category = body.category.trim();
    if (typeof body.description === "string") quiz.description = body.description.trim();
    if (typeof body.timeLimitMin === "number") quiz.timeLimitMin = body.timeLimitMin;
    if (typeof body.passingScore === "number") quiz.passingScore = body.passingScore;
    if (body.status === "draft" || body.status === "published") quiz.status = body.status;
    if (Array.isArray(body.questions)) quiz.questions = body.questions;
    appendAudit(db, req.user, "content", "Edit Kuis", quiz.title, `${quiz.questions.length} soal, Status: ${quiz.status}`);
    saveDb(db);
    res.json({ quiz });
  });
  app.delete("/api/admin/quizzes/:id", authenticate, requireRoles("admin"), (req, res) => {
    const db = loadDb();
    const idx = db.quizzes.findIndex((q) => q.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Kuis tidak ditemukan." });
    const [removed] = db.quizzes.splice(idx, 1);
    appendAudit(db, req.user, "content", "Hapus Kuis", removed.title, "Kuis dihapus.");
    saveDb(db);
    res.json({ ok: true });
  });
  app.post("/api/peer-connect", authenticate, (req, res) => {
    const db = loadDb();
    const user = req.user;
    const { agentId, topic, message, urgency } = req.body || {};
    if (!topic || !message) {
      return res.status(400).json({ error: "Topik dan pesan wajib diisi." });
    }
    const agent = db.users.find((u) => u.id === agentId && u.role === "agen");
    const pc = {
      id: `pc-${crypto2.randomUUID().slice(0, 8)}`,
      studentId: user.id,
      studentName: user.fullName,
      studentClass: user.classOrPosition,
      agentId: agent?.id,
      agentName: agent?.fullName || "Agen Tersedia",
      topic: String(topic).trim().slice(0, 120),
      message: String(message).trim().slice(0, 1e3),
      urgency: ["rendah", "sedang", "tinggi"].includes(urgency) ? urgency : "sedang",
      status: "pending",
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.peerConnectRequests.unshift(pc);
    appendUserActivity(user, `Mengirim permintaan Peer Connect: "${pc.topic}".`);
    saveDb(db);
    res.status(201).json({ request: pc });
  });
  app.patch("/api/peer-connect/:id", authenticate, requireRoles("agen", "guru_bk", "admin"), (req, res) => {
    const db = loadDb();
    const item = db.peerConnectRequests.find((r) => r.id === req.params.id);
    if (!item) return res.status(404).json({ error: "Permintaan tidak ditemukan." });
    const { status, agentReply } = req.body || {};
    if (["pending", "accepted", "completed", "escalated_bk"].includes(status)) item.status = status;
    if (typeof agentReply === "string") item.agentReply = agentReply.trim().slice(0, 1e3);
    if (!item.agentId && req.user.role === "agen") {
      item.agentId = req.user.id;
      item.agentName = req.user.fullName;
    }
    item.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    appendUserActivity(req.user, `Memperbarui Peer Connect (${item.status}) untuk "${item.topic}".`);
    if (status === "escalated_bk") {
      db.notifications.unshift({
        id: `notif-${crypto2.randomUUID().slice(0, 8)}`,
        title: "Eskalasi Kasus dari Agen Peer Support",
        body: `Permintaan "${item.topic}" memerlukan peninjauan Guru BK.`,
        targetRoles: ["guru_bk", "admin"],
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        readBy: []
      });
    }
    saveDb(db);
    res.json({ request: item });
  });
  app.post("/api/reports", authenticate, (req, res) => {
    const db = loadDb();
    const user = req.user;
    const { category, location, incidentDate, description, urgency, isAnonymous } = req.body || {};
    if (!category || !description) {
      return res.status(400).json({ error: "Kategori dan kronologi kejadian wajib diisi." });
    }
    const seq = String(db.reports.length + 1).padStart(3, "0");
    const report = {
      id: `rep-${crypto2.randomUUID().slice(0, 8)}`,
      code: `PSL-2026-${seq}`,
      reporterId: user.id,
      reporterName: isAnonymous ? "Pelapor Anonim" : user.fullName,
      isAnonymous: Boolean(isAnonymous),
      category: String(category).trim(),
      location: String(location || "Area Sekolah").trim(),
      incidentDate: String(incidentDate || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)),
      description: String(description).trim().slice(0, 2e3),
      urgency: ["rendah", "sedang", "tinggi", "darurat"].includes(urgency) ? urgency : "sedang",
      status: "baru",
      bkNotes: [],
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.reports.unshift(report);
    appendUserActivity(user, `Mengirim laporan aman (${report.code}).`);
    db.notifications.unshift({
      id: `notif-${crypto2.randomUUID().slice(0, 8)}`,
      title: `Laporan Baru ${report.code}`,
      body: `Kategori: ${report.category} \xB7 Prioritas: ${report.urgency}.`,
      targetRoles: ["guru_bk", "admin"],
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      readBy: []
    });
    saveDb(db);
    res.status(201).json({ report });
  });
  app.get("/api/reports/sensitive", authenticate, requireRoles("guru_bk", "admin"), (req, res) => {
    const db = loadDb();
    appendAudit(db, req.user, "report", "Akses Data Laporan Sensitif", "Reporting Center", "Meninjau daftar laporan siswa sesuai kewenangan.");
    saveDb(db);
    res.json({ reports: db.reports });
  });
  app.patch("/api/reports/:id", authenticate, requireRoles("guru_bk", "admin"), (req, res) => {
    const db = loadDb();
    const report = db.reports.find((r) => r.id === req.params.id);
    if (!report) return res.status(404).json({ error: "Laporan tidak ditemukan." });
    const { status, note } = req.body || {};
    if (["baru", "ditinjau", "pendampingan", "selesai"].includes(status)) report.status = status;
    report.assignedBkId = req.user.id;
    report.assignedBkName = req.user.fullName;
    if (typeof note === "string" && note.trim()) {
      report.bkNotes.push({
        id: `note-${crypto2.randomUUID().slice(0, 8)}`,
        authorName: req.user.fullName,
        note: note.trim().slice(0, 1e3),
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      });
    }
    report.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    appendAudit(db, req.user, "report", "Tindak Lanjut Laporan", report.code, `Status diperbarui ke "${report.status}".`);
    saveDb(db);
    res.json({ report });
  });
  app.post("/api/admin/whatsapp-contacts", authenticate, requireRoles("admin"), (req, res) => {
    const db = loadDb();
    const body = req.body || {};
    const phone = sanitizePhone(body.phone);
    if (!body.name || !phone) {
      return res.status(400).json({ error: "Nama dan nomor WhatsApp wajib diisi." });
    }
    const roleType = body.roleType === "agen" ? "agen" : "guru_bk";
    if (body.isPrimary) {
      for (const c of db.whatsappContacts) {
        if (c.roleType === roleType) c.isPrimary = false;
      }
    }
    const contact = {
      id: `wa-${crypto2.randomUUID().slice(0, 8)}`,
      roleType,
      userId: body.userId ? String(body.userId) : void 0,
      name: String(body.name).trim(),
      titleOrClass: String(body.titleOrClass || (roleType === "guru_bk" ? "Guru BK" : "Agen Peer Support")).trim(),
      phone,
      defaultMessage: String(
        body.defaultMessage || (roleType === "guru_bk" ? "Halo, Bapak/Ibu Guru BK. Saya ingin meminta bantuan atau berkonsultasi mengenai suatu permasalahan di sekolah. Apakah saya bisa berbicara dengan Bapak/Ibu?" : "Halo, saya ingin meminta dukungan teman sebaya. Apakah kamu tersedia untuk berbicara?")
      ).trim(),
      isPrimary: Boolean(body.isPrimary),
      active: body.active !== false,
      available: body.available !== false,
      genderAvatar: body.genderAvatar === "male" ? "male" : "female",
      officeHours: body.officeHours ? String(body.officeHours).trim() : void 0
    };
    db.whatsappContacts.push(contact);
    appendAudit(db, req.user, "whatsapp", "Tambah Kontak WhatsApp", contact.name, `${roleType} \xB7 ${phone}`);
    saveDb(db);
    res.status(201).json({ contact });
  });
  app.patch("/api/admin/whatsapp-contacts/:id", authenticate, requireRoles("admin"), (req, res) => {
    const db = loadDb();
    const contact = db.whatsappContacts.find((c) => c.id === req.params.id);
    if (!contact) return res.status(404).json({ error: "Kontak tidak ditemukan." });
    const body = req.body || {};
    if (typeof body.name === "string") contact.name = body.name.trim();
    if (typeof body.titleOrClass === "string") contact.titleOrClass = body.titleOrClass.trim();
    if (typeof body.phone === "string") {
      const normalized = sanitizePhone(body.phone);
      if (!normalized) return res.status(400).json({ error: "Nomor WhatsApp tidak valid." });
      contact.phone = normalized;
    }
    if (typeof body.defaultMessage === "string") contact.defaultMessage = body.defaultMessage.trim();
    if (typeof body.officeHours === "string") contact.officeHours = body.officeHours.trim();
    if (typeof body.active === "boolean") contact.active = body.active;
    if (typeof body.available === "boolean") contact.available = body.available;
    if (body.genderAvatar === "male" || body.genderAvatar === "female") contact.genderAvatar = body.genderAvatar;
    if (body.isPrimary === true) {
      for (const c of db.whatsappContacts) {
        if (c.roleType === contact.roleType) c.isPrimary = false;
      }
      contact.isPrimary = true;
    } else if (body.isPrimary === false) {
      contact.isPrimary = false;
    }
    appendAudit(db, req.user, "whatsapp", "Edit Kontak WhatsApp", contact.name, `Aktif: ${contact.active}, Utama: ${contact.isPrimary}`);
    saveDb(db);
    res.json({ contact });
  });
  app.delete("/api/admin/whatsapp-contacts/:id", authenticate, requireRoles("admin"), (req, res) => {
    const db = loadDb();
    const idx = db.whatsappContacts.findIndex((c) => c.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Kontak tidak ditemukan." });
    const [removed] = db.whatsappContacts.splice(idx, 1);
    appendAudit(db, req.user, "whatsapp", "Hapus Kontak WhatsApp", removed.name, removed.phone);
    saveDb(db);
    res.json({ ok: true });
  });
  app.post("/api/notifications/:id/read", authenticate, (req, res) => {
    const db = loadDb();
    const notif = db.notifications.find((n) => n.id === req.params.id);
    if (notif && !notif.readBy.includes(req.user.id)) {
      notif.readBy.push(req.user.id);
      saveDb(db);
    }
    res.json({ ok: true });
  });
  app.post("/api/admin/notifications", authenticate, requireRoles("admin"), (req, res) => {
    const db = loadDb();
    const { title, body, targetRoles } = req.body || {};
    if (!title || !body) return res.status(400).json({ error: "Judul dan isi notifikasi wajib diisi." });
    const notif = {
      id: `notif-${crypto2.randomUUID().slice(0, 8)}`,
      title: String(title).trim(),
      body: String(body).trim(),
      targetRoles: Array.isArray(targetRoles) && targetRoles.length > 0 ? targetRoles : ["siswa", "calon_agen", "agen", "guru_bk", "admin"],
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      readBy: []
    };
    db.notifications.unshift(notif);
    appendAudit(db, req.user, "settings", "Kirim Notifikasi", notif.title, `Target: ${notif.targetRoles.join(", ")}`);
    saveDb(db);
    res.status(201).json({ notification: notif });
  });
  app.get("/api/admin/overview", authenticate, requireRoles("admin", "guru_bk"), (req, res) => {
    const db = loadDb();
    const isAdmin = req.user.role === "admin";
    const roleCounts = db.users.reduce((acc, u) => {
      acc[u.role] = (acc[u.role] || 0) + 1;
      return acc;
    }, {});
    const allAttempts = Object.values(db.simulatorAttempts).flat();
    const avgSimScore = allAttempts.length ? Math.round(allAttempts.reduce((s, a) => s + a.score, 0) / allAttempts.length) : 0;
    const totalViews = db.edustories.reduce((s, e) => s + e.views, 0);
    const reportsByStatus = db.reports.reduce((acc, r) => {
      acc[r.status] = (acc[r.status] || 0) + 1;
      return acc;
    }, {});
    const reportsByCategory = db.reports.reduce((acc, r) => {
      acc[r.category] = (acc[r.category] || 0) + 1;
      return acc;
    }, {});
    const studentStoryProgress = db.users.filter((u) => u.role === "siswa" || u.role === "calon_agen" || u.role === "agen").map((u) => {
      const prog = db.storyProgress[u.id] || {};
      const completed = Object.values(prog).filter((p) => p.completed).length;
      const attempts = db.simulatorAttempts[u.id] || [];
      return {
        userId: u.id,
        fullName: u.fullName,
        role: u.role,
        classOrPosition: u.classOrPosition,
        completedStories: completed,
        totalStories: db.edustories.filter((s) => s.status === "published" && s.active).length,
        simulatorCount: attempts.length,
        avgScore: attempts.length ? Math.round(attempts.reduce((a, b) => a + b.score, 0) / attempts.length) : 0
      };
    });
    res.json({
      stats: {
        totalUsers: db.users.length,
        activeUsers: db.users.filter((u) => u.status === "active").length,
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
        pendingPeerConnect: db.peerConnectRequests.filter((p) => p.status === "pending").length,
        pendingResets: db.passwordResetRequests.filter((r) => r.status === "pending").length
      },
      studentStoryProgress,
      users: isAdmin ? db.users.map(toPublicUser) : void 0,
      roleMatrix: db.roleMatrix,
      auditLogs: isAdmin ? db.auditLogs.slice(0, 120) : [],
      resetRequests: isAdmin ? db.passwordResetRequests : [],
      settings: db.settings
    });
  });
  app.post("/api/admin/users", authenticate, requireRoles("admin"), (req, res) => {
    const db = loadDb();
    const body = req.body || {};
    const fullName = String(body.fullName || "").trim();
    const nisNip = String(body.nisNip || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const username = String(body.username || "").trim().toLowerCase();
    const password = String(body.password || "");
    const role = String(body.role || "siswa");
    const classOrPosition = String(body.classOrPosition || "").trim();
    const whatsapp = sanitizePhone(body.whatsapp || "");
    const status = body.status === "inactive" ? "inactive" : "active";
    const genderAvatar = isValidGender(body.genderAvatar) ? body.genderAvatar : "female";
    if (!fullName || !username || !isValidRole(role)) {
      return res.status(400).json({ error: "Nama lengkap, username, dan peran wajib valid." });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password awal minimal 6 karakter." });
    }
    if (db.users.some((u) => u.username.toLowerCase() === username || email && u.email.toLowerCase() === email)) {
      return res.status(409).json({ error: "Username atau email sudah terdaftar." });
    }
    const { salt, hash } = hashPassword(password);
    const newUser = {
      id: `u-${crypto2.randomUUID().slice(0, 8)}`,
      fullName,
      displayName: fullName.split(" ")[0] || fullName,
      nisNip: nisNip || `ID-${Date.now().toString().slice(-5)}`,
      email: email || `${username}@pesuling.sch.id`,
      username,
      role,
      classOrPosition: classOrPosition || (role === "guru_bk" ? "Guru BK" : role === "admin" ? "Administrator" : "Kelas"),
      whatsapp: whatsapp || void 0,
      status,
      genderAvatar,
      agentAvailable: role === "agen" ? true : void 0,
      passwordHash: hash,
      passwordSalt: salt,
      hasPassword: true,
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      activityLog: [{ id: `act-${crypto2.randomUUID().slice(0, 6)}`, text: "Akun dibuat oleh Administrator.", timestamp: (/* @__PURE__ */ new Date()).toISOString() }]
    };
    db.users.unshift(newUser);
    appendAudit(db, req.user, "user", "Tambah Pengguna", `${fullName} (${username})`, `Peran: ${role}`);
    saveDb(db);
    res.status(201).json({ user: toPublicUser(newUser) });
  });
  app.post("/api/admin/users/import-csv", authenticate, requireRoles("admin"), (req, res) => {
    const db = loadDb();
    const rows = Array.isArray(req.body?.rows) ? req.body.rows : [];
    if (rows.length === 0) {
      return res.status(400).json({ error: "Tidak ada baris CSV untuk diimpor." });
    }
    let created = 0;
    const skipped = [];
    for (const raw of rows.slice(0, 200)) {
      const fullName = String(raw.fullName || "").trim();
      const username = String(raw.username || "").trim().toLowerCase();
      const email = String(raw.email || `${username}@pesuling.sch.id`).trim().toLowerCase();
      const password = String(raw.password || "").trim();
      const role = isValidRole(String(raw.role || "siswa").trim().toLowerCase()) ? String(raw.role).trim().toLowerCase() : "siswa";
      if (!fullName || !username || password.length < 6) {
        skipped.push(username || fullName || "Baris tidak lengkap");
        continue;
      }
      if (db.users.some((u) => u.username.toLowerCase() === username || u.email.toLowerCase() === email)) {
        skipped.push(`${username} (duplikat)`);
        continue;
      }
      const { salt, hash } = hashPassword(password);
      db.users.unshift({
        id: `u-${crypto2.randomUUID().slice(0, 8)}`,
        fullName,
        displayName: fullName.split(" ")[0] || fullName,
        nisNip: String(raw.nisNip || `ID-${crypto2.randomUUID().slice(0, 5)}`).trim(),
        email,
        username,
        role,
        classOrPosition: String(raw.classOrPosition || "Kelas").trim(),
        whatsapp: sanitizePhone(raw.whatsapp || "") || void 0,
        status: String(raw.status || "active").trim().toLowerCase() === "inactive" ? "inactive" : "active",
        genderAvatar: String(raw.genderAvatar || "female").toLowerCase() === "male" ? "male" : "female",
        agentAvailable: role === "agen" ? true : void 0,
        passwordHash: hash,
        passwordSalt: salt,
        hasPassword: true,
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        activityLog: [{ id: `act-${crypto2.randomUUID().slice(0, 6)}`, text: "Diimpor massal melalui CSV oleh Admin.", timestamp: (/* @__PURE__ */ new Date()).toISOString() }]
      });
      created += 1;
    }
    appendAudit(db, req.user, "user", "Impor CSV Pengguna", `${created} akun`, `Dilewati: ${skipped.length}`);
    saveDb(db);
    res.json({ created, skipped });
  });
  app.patch("/api/admin/users/:id", authenticate, requireRoles("admin"), (req, res) => {
    const db = loadDb();
    const target = db.users.find((u) => u.id === req.params.id);
    if (!target) return res.status(404).json({ error: "Pengguna tidak ditemukan." });
    const body = req.body || {};
    if (typeof body.fullName === "string" && body.fullName.trim()) target.fullName = body.fullName.trim();
    if (typeof body.displayName === "string" && body.displayName.trim()) target.displayName = body.displayName.trim();
    if (typeof body.nisNip === "string") target.nisNip = body.nisNip.trim();
    if (typeof body.email === "string" && body.email.trim()) target.email = body.email.trim().toLowerCase();
    if (typeof body.username === "string" && body.username.trim()) {
      const nextU = body.username.trim().toLowerCase();
      if (db.users.some((u) => u.id !== target.id && u.username.toLowerCase() === nextU)) {
        return res.status(409).json({ error: "Username sudah dipakai akun lain." });
      }
      target.username = nextU;
    }
    if (typeof body.classOrPosition === "string") target.classOrPosition = body.classOrPosition.trim();
    if (typeof body.whatsapp === "string") target.whatsapp = sanitizePhone(body.whatsapp) || void 0;
    if (body.role && isValidRole(body.role)) target.role = body.role;
    if (body.genderAvatar && isValidGender(body.genderAvatar)) target.genderAvatar = body.genderAvatar;
    if (typeof body.agentAvailable === "boolean") target.agentAvailable = body.agentAvailable;
    if (typeof body.specialty === "string") target.specialty = body.specialty.trim();
    if (typeof body.officeHours === "string") target.officeHours = body.officeHours.trim();
    if (body.status === "active" || body.status === "inactive") {
      if (target.id === req.user.id && body.status === "inactive") {
        return res.status(400).json({ error: "Anda tidak dapat menonaktifkan akun Anda sendiri." });
      }
      target.status = body.status;
      if (body.status === "inactive") {
        db.sessions = db.sessions.filter((s) => s.userId !== target.id);
      }
    }
    appendAudit(db, req.user, "user", "Edit Pengguna", `${target.fullName} (${target.username})`, `Peran: ${target.role}, Status: ${target.status}`);
    saveDb(db);
    res.json({ user: toPublicUser(target) });
  });
  app.post("/api/admin/users/:id/reset-password", authenticate, requireRoles("admin"), (req, res) => {
    const db = loadDb();
    const target = db.users.find((u) => u.id === req.params.id);
    if (!target) return res.status(404).json({ error: "Pengguna tidak ditemukan." });
    const newPassword = String(req.body?.newPassword || "");
    if (newPassword.length < 6) return res.status(400).json({ error: "Password baru minimal 6 karakter." });
    const { salt, hash } = hashPassword(newPassword);
    target.passwordSalt = salt;
    target.passwordHash = hash;
    target.hasPassword = true;
    db.sessions = db.sessions.filter((s) => s.userId !== target.id);
    appendUserActivity(target, "Password direset oleh Administrator.");
    appendAudit(db, req.user, "user", "Reset Password", `${target.fullName} (${target.username})`, "Password baru dihash dan sesi lama dihentikan.");
    saveDb(db);
    res.json({ ok: true });
  });
  app.delete("/api/admin/users/:id", authenticate, requireRoles("admin"), (req, res) => {
    const db = loadDb();
    const idx = db.users.findIndex((u) => u.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Pengguna tidak ditemukan." });
    if (db.users[idx].id === req.user.id) {
      return res.status(400).json({ error: "Tidak dapat menghapus akun yang sedang digunakan." });
    }
    const [removed] = db.users.splice(idx, 1);
    db.sessions = db.sessions.filter((s) => s.userId !== removed.id);
    deleteUploadIfLocal(removed.photoUrl);
    appendAudit(db, req.user, "user", "Hapus Pengguna", `${removed.fullName} (${removed.username})`, `Peran terakhir: ${removed.role}`);
    saveDb(db);
    res.json({ ok: true });
  });
  app.patch("/api/admin/reset-requests/:id", authenticate, requireRoles("admin"), (req, res) => {
    const db = loadDb();
    const item = db.passwordResetRequests.find((r) => r.id === req.params.id);
    if (!item) return res.status(404).json({ error: "Permintaan tidak ditemukan." });
    item.status = "resolved";
    appendAudit(db, req.user, "user", "Tandai Reset Selesai", item.identifier, "Permintaan reset password telah ditangani.");
    saveDb(db);
    res.json({ request: item });
  });
  app.patch("/api/admin/settings", authenticate, requireRoles("admin"), (req, res) => {
    const db = loadDb();
    const body = req.body || {};
    const fields = [
      "appName",
      "schoolName",
      "tagline",
      "welcomeMessage",
      "safetyDisclaimer",
      "whatsappBkBannerTitle",
      "whatsappBkBannerBody",
      "whatsappAgentBannerTitle",
      "whatsappAgentBannerBody"
    ];
    for (const f of fields) {
      if (typeof body[f] === "string") {
        db.settings[f] = body[f].trim();
      }
    }
    if (typeof body.enablePublicResetRequest === "boolean") {
      db.settings.enablePublicResetRequest = body.enablePublicResetRequest;
    }
    appendAudit(db, req.user, "settings", "Perbarui Pengaturan Website", db.settings.schoolName, "Konfigurasi utama website diperbarui.");
    saveDb(db);
    res.json({ settings: db.settings });
  });
  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path2.resolve(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path2.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`PESULING server running on http://0.0.0.0:${PORT}`);
  });
}
startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
