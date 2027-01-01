export type UserRole = 'siswa' | 'calon_agen' | 'agen' | 'guru_bk' | 'admin';

export type GenderAvatar = 'female' | 'male';

export interface PublicUser {
  id: string;
  fullName: string;
  displayName: string;
  nisNip: string;
  email: string;
  username: string;
  role: UserRole;
  classOrPosition: string;
  whatsapp?: string;
  status: 'active' | 'inactive';
  genderAvatar: GenderAvatar;
  photoUrl?: string;
  agentAvailable?: boolean;
  bio?: string;
  specialty?: string;
  officeHours?: string;
  createdAt: string;
  lastLoginAt?: string;
  customAnimationUrl?: string;
  customAnimationType?: 'image' | 'video';
  activityLog: { id: string; text: string; timestamp: string }[];
}

export type MoodKey =
  | 'happy'
  | 'excited'
  | 'calm'
  | 'okay'
  | 'sad'
  | 'angry'
  | 'anxious'
  | 'confused';

export interface MoodEntry {
  id: string;
  mood: MoodKey;
  emoji: string;
  label: string;
  note?: string;
  createdAt: string;
}

export interface EduStoryScene {
  id: string;
  sceneNumber: number;
  title: string;
  backdrop: 'classroom' | 'courtyard' | 'digital' | 'counseling';
  durationSec: number;
  narration: string;
  speaker: string;
  speakerGender: GenderAvatar;
  dialogue: string;
  subtitle: string;
  mood: 'neutral' | 'sad' | 'worried' | 'supportive' | 'happy' | 'brave';
  secondaryCharacter?: {
    name: string;
    gender: GenderAvatar;
    mood: 'neutral' | 'sad' | 'worried' | 'supportive' | 'happy' | 'brave';
  };
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  points: number;
}

export interface EduStory {
  id: string;
  order: number;
  title: string;
  category: string;
  theme: string;
  summary: string;
  durationLabel: string;
  durationSeconds: number;
  thumbnailUrl: string;
  videoUrl?: string;
  subtitleUrl?: string;
  subtitleText?: string;
  mandatory: boolean;
  status: 'published' | 'draft';
  active: boolean;
  views: number;
  moralMessage: string;
  learningPoints: string[];
  narrationFull: string;
  characters: { name: string; role: string; gender: GenderAvatar }[];
  scenes: EduStoryScene[];
  quizQuestions: QuizQuestion[];
  updatedAt: string;
}

export interface StoryProgress {
  storyId: string;
  watchedSeconds: number;
  completed: boolean;
  quizScore?: number;
  quizPassed?: boolean;
  lastWatchedAt: string;
}

export interface SimulatorOption {
  id: 'A' | 'B' | 'C' | 'D';
  label: string;
  quality: 'best' | 'good' | 'risky' | 'harmful';
  scoreDelta: number;
  feedbackTitle: string;
  feedback: string;
  safeRecommendation: string;
  branchCharacter: string;
  branchGender: GenderAvatar;
  branchDialogue: string;
  branchOutcome: string;
  followUpQuestion: string;
  followUpOptions: {
    id: string;
    label: string;
    scoreDelta: number;
    reaction: string;
  }[];
}

export interface SimulatorScenario {
  id: string;
  order: number;
  level: 1 | 2 | 3;
  levelLabel: 'Pemula' | 'Menengah' | 'Lanjutan';
  title: string;
  category: string;
  backdrop: 'classroom' | 'courtyard' | 'digital' | 'counseling';
  characters: { name: string; role: string; gender: GenderAvatar }[];
  situation: string;
  question: string;
  status: 'published' | 'draft';
  options: SimulatorOption[];
}

export interface SimulatorAttempt {
  id: string;
  scenarioId: string;
  scenarioTitle: string;
  level: 1 | 2 | 3;
  firstChoiceId: string;
  firstChoiceQuality: 'best' | 'good' | 'risky' | 'harmful';
  followUpChoiceId: string;
  score: number;
  maxScore: number;
  badgeEarned?: string;
  completedAt: string;
}

export interface LearningMaterial {
  id: string;
  order: number;
  title: string;
  category: string;
  description: string;
  content: string;
  mandatory: boolean;
  audience: UserRole[];
  fileUrl?: string;
  fileName?: string;
  imageUrl?: string;
  status: 'published' | 'draft';
  createdAt: string;
}

export interface QuizItem {
  id: string;
  title: string;
  category: string;
  description: string;
  timeLimitMin: number;
  passingScore: number;
  status: 'published' | 'draft';
  questions: QuizQuestion[];
}

export interface WhatsAppContact {
  id: string;
  roleType: 'guru_bk' | 'agen';
  userId?: string;
  name: string;
  titleOrClass: string;
  phone: string;
  defaultMessage: string;
  isPrimary: boolean;
  active: boolean;
  available: boolean;
  photoUrl?: string;
  genderAvatar: GenderAvatar;
  officeHours?: string;
}

export interface PeerConnectRequest {
  id: string;
  studentId: string;
  studentName: string;
  studentClass: string;
  agentId?: string;
  agentName?: string;
  topic: string;
  message: string;
  urgency: 'rendah' | 'sedang' | 'tinggi';
  status: 'pending' | 'accepted' | 'completed' | 'escalated_bk';
  agentReply?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BullyingReport {
  id: string;
  code: string;
  reporterId: string;
  reporterName: string;
  isAnonymous: boolean;
  category: string;
  location: string;
  incidentDate: string;
  description: string;
  urgency: 'rendah' | 'sedang' | 'tinggi' | 'darurat';
  status: 'baru' | 'ditinjau' | 'pendampingan' | 'selesai';
  assignedBkId?: string;
  assignedBkName?: string;
  bkNotes: { id: string; authorName: string; note: string; createdAt: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface PasswordResetRequest {
  id: string;
  identifier: string;
  note: string;
  status: 'pending' | 'resolved';
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  target: string;
  category: 'auth' | 'user' | 'content' | 'video' | 'report' | 'whatsapp' | 'settings';
  details: string;
  createdAt: string;
}

export interface WebsiteSettings {
  appName: string;
  schoolName: string;
  tagline: string;
  welcomeMessage: string;
  safetyDisclaimer: string;
  whatsappBkBannerTitle: string;
  whatsappBkBannerBody: string;
  whatsappAgentBannerTitle: string;
  whatsappAgentBannerBody: string;
  enablePublicResetRequest: boolean;
  mascotFemaleUrl?: string;
  mascotMaleUrl?: string;
  mascotFemaleName?: string;
  mascotMaleName?: string;
  siteIconUrl?: string;
  homeAnimationUrl?: string;
  homeAnimationType?: 'image' | 'video';
  homeAnimationLabel?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  targetRoles: UserRole[];
  createdAt: string;
  readBy: string[];
}

export interface BootstrapStatus {
  needsAdminSetup: boolean;
  envPasscodeConfigured: boolean;
  schoolName: string;
  appName: string;
  tagline: string;
  mascotFemaleUrl?: string;
  mascotMaleUrl?: string;
  mascotFemaleName?: string;
  mascotMaleName?: string;
  siteIconUrl?: string;
}

export interface RolePermissionMatrixItem {
  role: UserRole;
  label: string;
  description: string;
  permissions: string[];
}

export interface StudentDashboardSummary {
  completedStories: number;
  totalStories: number;
  storyProgressMap: Record<string, StoryProgress>;
  simulatorAttempts: SimulatorAttempt[];
  quizScores: Record<string, { score: number; maxScore: number; passed: boolean; completedAt: string }>;
  completedMaterials: string[];
  badges: { id: string; title: string; description: string; earnedAt: string }[];
  recentActivity: { id: string; label: string; timestamp: string }[];
  moodLogs?: MoodEntry[];
}
