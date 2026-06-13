import { UserAccount, Material, IssuedCertificate, SkillPassport, SystemAnalytics, UserStatus } from '../types';
import { INITIAL_COURSES, INITIAL_BADGES } from '../data/courses';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged, User } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, collection, onSnapshot, writeBatch, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId); /* CRITICAL: The app will break without this line */
export const auth = getAuth(app);

// Anonymous auth transparently in background with no popup
signInAnonymously(auth)
  .then(() => {
    console.log("Firebase Anonymous Authentication Succeeded.");
  })
  .catch((err) => {
    console.error("Firebase Anonymous Authentication Failed:", err);
  });

// Validate Connection
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
testConnection();

// Firestore Error Logger / Handler
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Pre-seeded accounts
const PRESEEDED_USERS: UserAccount[] = [
  {
    id: 'user_admin_1',
    email: 'admin@tabmusake.id',
    fullName: 'Admin TABMUSAKE V2',
    role: 'ADMIN',
    status: 'ACTIVE',
    registrationDate: '2026-05-01',
    password: 'admin123'
  },
  {
    id: 'user_guru_1',
    email: 'guru@tabmusake.id',
    fullName: 'Ari Yuga Aswara, M.Pd',
    role: 'GURU',
    status: 'ACTIVE',
    registrationDate: '2026-05-10',
    password: 'guru123'
  },
  {
    id: 'user_siswa_1',
    email: 'budi@tabmusake.id',
    fullName: 'Budi Raharjo',
    role: 'SISWA',
    status: 'ACTIVE',
    nis: '240501',
    kelas: 'XI TAB-1',
    jurusan: 'Teknik Alat Berat',
    registrationDate: '2026-06-01',
    password: 'student123'
  },
  {
    id: 'user_siswa_2',
    email: 'ahmad@tabmusake.id',
    fullName: 'Ahmad Faisal',
    role: 'SISWA',
    status: 'PENDING',
    nis: '240502',
    kelas: 'X TAB-2',
    jurusan: 'Teknik Alat Berat',
    registrationDate: '2026-06-10',
    password: 'ahmad123'
  },
  {
    id: 'user_siswa_3',
    email: 'cantika@tabmusake.id',
    fullName: 'Cantika Septiani',
    role: 'SISWA',
    status: 'ACTIVE',
    nis: '240503',
    kelas: 'XII TAB-3',
    jurusan: 'Teknik Alat Berat',
    registrationDate: '2026-05-15',
    password: 'cantika123'
  }
];

export interface StudentGamification {
  userId: string;
  fullName: string;
  nis: string;
  kelas: string;
  xp: number;
  completedSubMaterials: string[];
  completedVideos: string[];
  completedQuizzes: string[];
  quizScores?: Record<string, number>;
  dailyActivity?: {
    date: string;
    readCount: number;
    videoCount: number;
    quizCount: number;
    simCount: number;
    bonusClaimed: boolean;
  };
  unlockedBadgeIds: string[];
  lastActiveDate: string;
}

export interface QuizizzSubmission {
  id: string;
  userId: string;
  studentName: string;
  studentNis: string;
  studentClass: string;
  subMaterialId: string;
  subMaterialTitle: string;
  score: number;
  uploadedScreenshot?: string;
  pledgeChecked: boolean;
  submittedAt: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewedBy?: string;
  reviewedAt?: string;
  notes?: string;
}

const PRESEEDED_QUIZ_SUBMISSIONS: QuizizzSubmission[] = [
  {
    id: 'qsub_1',
    userId: 'user_siswa_1',
    studentName: 'Budi Raharjo',
    studentNis: '240501',
    studentClass: 'XI TAB-1',
    subMaterialId: 'sub_common_tools',
    subMaterialTitle: 'Kunci Pas, Ring, Soket & Torsi (Common Tools)',
    score: 85,
    uploadedScreenshot: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="150" height="80"><rect width="100%" height="100%" fill="%232c1a4d"/><text x="10" y="30" fill="%23fff" font-family="sans-serif" font-size="10" font-weight="bold">QUIZIZZ SUMMARY</text><text x="10" y="55" fill="%23a855f7" font-family="sans-serif" font-size="14" font-weight="bold">SKOR: 8,500 pts</text></svg>',
    pledgeChecked: true,
    submittedAt: '2026-06-10 14:35',
    status: 'APPROVED',
    reviewedBy: 'Ari Yuga Aswara, M.Pd',
    reviewedAt: '2026-06-11 09:00',
    notes: 'Skor terverifikasi sesuai tangkapan layar. Pertahankan kejujuran!'
  },
  {
    id: 'qsub_2',
    userId: 'user_siswa_3',
    studentName: 'Cantika Septiani',
    studentNis: '240503',
    studentClass: 'XII TAB-3',
    subMaterialId: 'sub_special_tools',
    subMaterialTitle: 'Special Service Tools (SST) & Penarik (Puller)',
    score: 95,
    uploadedScreenshot: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="150" height="80"><rect width="100%" height="100%" fill="%232c1a4d"/><text x="10" y="30" fill="%23fff" font-family="sans-serif" font-size="10" font-weight="bold">QUIZIZZ SUMMARY</text><text x="10" y="55" fill="%23a855f7" font-family="sans-serif" font-size="14" font-weight="bold">SKOR: 9,500 pts</text></svg>',
    pledgeChecked: true,
    submittedAt: '2026-06-11 11:15',
    status: 'PENDING'
  }
];

const PRESEEDED_GAMIFICATION: StudentGamification[] = [
  {
    userId: 'user_siswa_1',
    fullName: 'Budi Raharjo',
    nis: '240501',
    kelas: 'XI TAB-1',
    xp: 450,
    completedSubMaterials: ['sub_common_tools', 'sub_special_tools', 'sub_vernier_caliper'],
    completedVideos: ['sub_common_tools', 'sub_vernier_caliper'],
    completedQuizzes: ['sub_common_tools'],
    unlockedBadgeIds: ['rookie_mechanic', 'safety_warrior', 'maintenance_explorer'],
    lastActiveDate: '2026-06-11'
  },
  {
    userId: 'user_siswa_3',
    fullName: 'Cantika Septiani',
    nis: '240503',
    kelas: 'XII TAB-3',
    xp: 880,
    completedSubMaterials: [
      'sub_common_tools',
      'sub_special_tools',
      'sub_vernier_caliper',
      'sub_micrometer',
      'sub_dial_gauge',
      'sub_dial_bore_gauge',
      'sub_bolt_nut',
      'sub_bearing'
    ],
    completedVideos: ['sub_common_tools', 'sub_special_tools', 'sub_vernier_caliper', 'sub_micrometer'],
    completedQuizzes: ['sub_common_tools', 'sub_special_tools', 'sub_vernier_caliper'],
    unlockedBadgeIds: ['rookie_mechanic', 'safety_warrior', 'maintenance_explorer', 'hydraulic_specialist', 'electrical_expert', 'engine_specialist'],
    lastActiveDate: '2026-06-10'
  }
];

const PRESEEDED_CERTIFICATES: IssuedCertificate[] = [
  {
    id: 'cert_1',
    studentId: 'user_siswa_1',
    studentName: 'Budi Raharjo',
    studentNis: '240501',
    studentClass: 'XI TAB-1',
    materialId: 'mat_tools',
    materialTitle: 'Peralatan Bengkel Alat Berat (Tools)',
    serialNumber: 'CERT/TAB/2026/001',
    dateIssued: '2026-06-05',
    verificationCode: 'VERIFY-BUDI-1102',
    digitalSignature: 'Ari Yuga Aswara, M.Pd',
  }
];

const PRESEEDED_ANALYTICS: SystemAnalytics = {
  dailyVisits: [
    { date: '06-05', pv: 42, uv: 12 },
    { date: '06-06', pv: 55, uv: 15 },
    { date: '06-07', pv: 48, uv: 14 },
    { date: '06-08', pv: 85, uv: 22 },
    { date: '06-09', pv: 110, uv: 28 },
    { date: '06-10', pv: 95, uv: 25 },
    { date: '06-11', pv: 125, uv: 32 }
  ],
  weeklyVisits: [
    { title: 'Minggu 1', count: 280 },
    { title: 'Minggu 2', count: 420 },
    { title: 'Minggu 3', count: 390 },
    { title: 'Minggu 4', count: 560 }
  ],
  monthlyVisits: [
    { month: 'Jan', count: 850 },
    { month: 'Feb', count: 980 },
    { month: 'Mar', count: 1200 },
    { month: 'Apr', count: 1450 },
    { month: 'Mei', count: 1900 },
    { month: 'Jun', count: 2250 }
  ],
  totalLogins: 432,
  popularMaterials: [
    { title: 'Peralatan Bengkel Alat Berat (Tools)', views: 184 },
    { title: 'Sistem Mesin Diesel Alat Berat', views: 142 },
    { title: 'Sistem Hidrolik Alat Berat', views: 115 },
    { title: 'Kesehatan & Keselamatan Kerja (K3LH)', views: 98 }
  ],
  unpopularMaterials: [
    { title: 'Membaca Buku Suku Cadang (Partbook)', views: 12 },
    { title: 'Gambar Teknik Otomotif', views: 24 },
    { title: 'Powertrain & Undercarriage', views: 32 }
  ],
  dailyLearningActivity: [
    { date: '06-05', itemsCompleted: 4 },
    { date: '06-06', itemsCompleted: 8 },
    { date: '06-07', itemsCompleted: 3 },
    { date: '06-08', itemsCompleted: 15 },
    { date: '06-09', itemsCompleted: 19 },
    { date: '06-10', itemsCompleted: 12 },
    { date: '06-11', itemsCompleted: 24 }
  ]
};

// STORAGE HELPERS
const getStored = <T>(key: string, backup: T): T => {
  const data = localStorage.getItem(`tabmusake_${key}`);
  if (!data) {
    localStorage.setItem(`tabmusake_${key}`, JSON.stringify(backup));
    return backup;
  }
  return JSON.parse(data) as T;
};

const setStored = <T>(key: string, data: T): void => {
  localStorage.setItem(`tabmusake_${key}`, JSON.stringify(data));
};

export function getCategoryOfMaterial(mat: Material | { groupName: string; title: string }): 'HYDRAULIC' | 'ENGINE' | 'ELECTRICAL' | 'MEASURING' | 'POWER_UNDER' | 'OTHER' {
  const gn = mat.groupName.toUpperCase();
  const title = mat.title.toUpperCase();
  if (gn.includes('HYDRAULIC') || title.includes('HIDROLIK') || title.includes('HYDRAULIC')) {
    return 'HYDRAULIC';
  }
  if (gn.includes('ENGINE') || title.includes('MESIN') || title.includes('ENGINE') || title.includes('DIESEL')) {
    return 'ENGINE';
  }
  if (gn.includes('ELECTRICAL') || title.includes('KELISTRIKAN') || title.includes('ELECTRICAL')) {
    return 'ELECTRICAL';
  }
  if (gn.includes('TOOLS') || gn.includes('MEASURE') || gn.includes('MEASURING') || title.includes('ALAT UKUR') || title.includes('MEASURE') || title.includes('TOOLS') || title.includes('INSTRUMEN')) {
    return 'MEASURING';
  }
  if (gn.includes('POWERTRAIN') || gn.includes('UNDERCARRIAGE') || title.includes('POWERTRAIN') || title.includes('UNDERCARRIAGE') || title.includes('TRANSMISI')) {
    return 'POWER_UNDER';
  }
  return 'OTHER';
}

export function calculateCategoryXp(gam: StudentGamification, materials: Material[]) {
  const xpMap = {
    HYDRAULIC: 0,
    ENGINE: 0,
    ELECTRICAL: 0,
    MEASURING: 0,
    POWER_UNDER: 0,
    OTHER: 0
  };

  materials.forEach(mat => {
    const cat = getCategoryOfMaterial(mat);
    mat.subMaterials.forEach(sm => {
      if (gam.completedSubMaterials.includes(sm.id)) {
        xpMap[cat] += sm.xpReward || 30;
      }
      if (gam.completedVideos.includes(sm.id)) {
        xpMap[cat] += sm.xpReward || 30;
      }
      if (gam.completedQuizzes.includes(sm.id)) {
        const scoreBonus = gam.quizScores?.[sm.id] || 0;
        xpMap[cat] += ((sm.xpReward || 30) * 2) + scoreBonus;
      }
    });
  });

  return xpMap;
}

export class TabmusakeDB {
  static onDataChangeListeners: (() => void)[] = [];
  static onSyncStatusChange: ((status: 'idle' | 'syncing' | 'error' | 'success', message?: string) => void)[] = [];
  static syncStatus: 'idle' | 'syncing' | 'error' | 'success' = 'success';
  static lastSyncTime: string | null = new Date().toISOString();

  static subscribeDataChange(cb: () => void) {
    this.onDataChangeListeners.push(cb);
    return () => {
      this.onDataChangeListeners = this.onDataChangeListeners.filter(x => x !== cb);
    };
  }

  static notifyDataChange() {
    this.onDataChangeListeners.forEach(cb => {
      try { cb(); } catch (e) { console.error(e); }
    });
  }

  static subscribeSyncStatus(cb: (status: 'idle' | 'syncing' | 'error' | 'success', message?: string) => void) {
    this.onSyncStatusChange.push(cb);
    cb(this.syncStatus, `Firebase Koneksi Aktif (Real-time).`);
    return () => {
      this.onSyncStatusChange = this.onSyncStatusChange.filter(x => x !== cb);
    };
  }

  static notifySyncStatus(status: 'idle' | 'syncing' | 'error' | 'success', message?: string) {
    this.syncStatus = status;
    this.onSyncStatusChange.forEach(cb => cb(status, message));
  }

  static getSyncStatus() {
    return { syncStatus: this.syncStatus, lastSyncTime: this.lastSyncTime };
  }

  static initAuth(
    onAuthSuccess?: (user: User, token: string) => void,
    onAuthFailure?: () => void
  ) {
    return onAuthStateChanged(auth, async (user: User | null) => {
      if (user) {
        if (onAuthSuccess) onAuthSuccess(user, user.uid);
      } else {
        if (onAuthFailure) onAuthFailure();
      }
    });
  }

  // Purely cloud mock compatibility for Sheets UI parameters (returns fallback or static)
  static getSpreadsheetId() { return "firebase_cloud_db"; }
  static setSharedSpreadsheetId(id: string) {}
  static async googleSignIn() { return null; }
  static async logout() {}
  static async syncWithSheets() { return true; }
  static async pullAllFromSheets() { return true; }
  static async pushAllToSheets() { return true; }

  // USERS PERSISTENCE
  static getUsers(): UserAccount[] {
    return getStored<UserAccount[]>('users', PRESEEDED_USERS);
  }

  static saveUsers(users: UserAccount[]): void {
    setStored('users', users);
    this.notifyDataChange();
    
    // Save to Firestore individually
    users.forEach(async (u) => {
      try {
        await setDoc(doc(db, 'users', u.id), u);
      } catch (err) {
        console.error("Firestore user sync error", err);
      }
    });
  }

  // MATERIALS PERSISTENCE
  static getMaterials(): Material[] {
    return getStored<Material[]>('materials', INITIAL_COURSES);
  }

  static saveMaterials(materials: Material[]): void {
    setStored('materials', materials);
    this.notifyDataChange();
  }

  // GAMIFICATION PERSISTENCE
  static getGamification(): StudentGamification[] {
    return getStored<StudentGamification[]>('gamification', PRESEEDED_GAMIFICATION);
  }

  static saveGamification(gam: StudentGamification[]): void {
    setStored('gamification', gam);
    this.notifyDataChange();

    // Save to Firestore individually
    gam.forEach(async (g) => {
      try {
        await setDoc(doc(db, 'gamification', g.userId), g);
      } catch (err) {
        console.error("Firestore gamification sync error", err);
      }
    });
  }

  // CERTIFICATES PERSISTENCE
  static getCertificates(): IssuedCertificate[] {
    return getStored<IssuedCertificate[]>('certificates', PRESEEDED_CERTIFICATES);
  }

  static saveCertificates(certs: IssuedCertificate[]): void {
    setStored('certificates', certs);
    this.notifyDataChange();

    // Save to Firestore individually
    certs.forEach(async (c) => {
      try {
        await setDoc(doc(db, 'certificates', c.id), c);
      } catch (err) {
        console.error("Firestore certificate sync error", err);
      }
    });
  }

  // ANALYTICS PERSISTENCE
  static getAnalytics(): SystemAnalytics {
    return getStored<SystemAnalytics>('analytics', PRESEEDED_ANALYTICS);
  }

  static saveAnalytics(analytics: SystemAnalytics): void {
    setStored('analytics', analytics);
    this.notifyDataChange();

    try {
      setDoc(doc(db, 'analytics', 'system_analytics'), analytics);
    } catch (err) {
      console.error("Firestore analytics sync error", err);
    }
  }

  // REGISTER USER
  static registerStudent(params: {
    fullName: string;
    email: string;
    nis: string;
    kelas: string;
    jurusan: string;
    password?: string;
  }): { success: boolean; message: string } {
    const users = this.getUsers();
    
    if (users.some(u => u.email.toLowerCase() === params.email.toLowerCase())) {
      return { success: false, message: 'Email sudah terdaftar di sistem.' };
    }

    if (users.some(u => u.nis === params.nis)) {
      return { success: false, message: 'NIS sudah terdaftar. Silakan hubungi admin.' };
    }

    const newUser: UserAccount = {
      id: `user_${Date.now()}`,
      email: params.email,
      fullName: params.fullName,
      role: 'SISWA',
      status: 'PENDING',
      nis: params.nis,
      kelas: params.kelas,
      jurusan: params.jurusan,
      registrationDate: new Date().toISOString().split('T')[0],
      password: params.password || 'siswa123'
    };

    users.push(newUser);
    this.saveUsers(users);

    const analytics = this.getAnalytics();
    if (analytics.dailyVisits.length > 0) {
      analytics.dailyVisits[analytics.dailyVisits.length - 1].pv += 1;
      this.saveAnalytics(analytics);
    }

    return { success: true, message: 'Registrasi berhasil! Status akun Anda: Menunggu Verifikasi Admin.' };
  }

  // VERIFY ACCOUNT FOR ADMIN
  static setStudentStatus(userId: string, status: UserStatus): void {
    const users = this.getUsers();
    const idx = users.findIndex(u => u.id === userId);
    if (idx !== -1) {
      users[idx].status = status;
      this.saveUsers(users);

      if (status === 'ACTIVE' && users[idx].role === 'SISWA') {
        const gam = this.getGamification();
        if (!gam.some(g => g.userId === userId)) {
          gam.push({
            userId,
            fullName: users[idx].fullName,
            nis: users[idx].nis || '',
            kelas: users[idx].kelas || '',
            xp: 0,
            completedSubMaterials: [],
            completedVideos: [],
            completedQuizzes: [],
            unlockedBadgeIds: [],
            lastActiveDate: new Date().toISOString().split('T')[0]
          });
          this.saveGamification(gam);
        }
      }
    }
  }

  // COMPLETE MODULE ACTIONS
  static completeAction(
    userId: string,
    subMaterialId: string,
    actionType: 'READ_DOC' | 'WATCH_VIDEO' | 'SUBMIT_QUIZ',
    score?: number
  ): { xpIncrement: number; newBadges: string[] } {
    const gam = this.getGamification();
    let record = gam.find(g => g.userId === userId);
    const users = this.getUsers();
    const userObj = users.find(u => u.id === userId);

    if (!record && userObj) {
      record = {
        userId,
        fullName: userObj.fullName,
        nis: userObj.nis || '',
        kelas: userObj.kelas || '',
        xp: 0,
        completedSubMaterials: [],
        completedVideos: [],
        completedQuizzes: [],
        quizScores: {},
        unlockedBadgeIds: [],
        lastActiveDate: new Date().toISOString().split('T')[0]
      };
      gam.push(record);
    }

    if (!record) return { xpIncrement: 0, newBadges: [] };

    let xpReward = 40;
    const materials = this.getMaterials();
    for (const mat of materials) {
      const foundSub = mat.subMaterials.find(sm => sm.id === subMaterialId);
      if (foundSub) {
        xpReward = foundSub.xpReward || 40;
        break;
      }
    }

    let xpToAdd = 0;
    const todayStr = new Date().toISOString().split('T')[0];

    if (!record.dailyActivity || record.dailyActivity.date !== todayStr) {
      record.dailyActivity = {
        date: todayStr,
        readCount: 0,
        videoCount: 0,
        quizCount: 0,
        simCount: 0,
        bonusClaimed: false
      };
    }
    
    if (actionType === 'READ_DOC') {
      if (!record.completedSubMaterials.includes(subMaterialId)) {
        record.completedSubMaterials.push(subMaterialId);
        xpToAdd += xpReward;
      }
      record.dailyActivity.readCount = Math.max(record.dailyActivity.readCount, 1);
    } else if (actionType === 'WATCH_VIDEO') {
      if (!record.completedVideos.includes(subMaterialId)) {
        record.completedVideos.push(subMaterialId);
        xpToAdd += xpReward;
      }
      record.dailyActivity.videoCount = Math.max(record.dailyActivity.videoCount, 1);
    } else if (actionType === 'SUBMIT_QUIZ') {
      if (!record.completedQuizzes.includes(subMaterialId)) {
        record.completedQuizzes.push(subMaterialId);
        record.quizScores = record.quizScores || {};
        let scoreBonus = 0;
        if (score !== undefined) {
          record.quizScores[subMaterialId] = score;
          scoreBonus = Math.round(score);
        }
        xpToAdd += (xpReward * 2) + scoreBonus;
      } else if (score !== undefined) {
        record.quizScores = record.quizScores || {};
        const oldScore = record.quizScores[subMaterialId] || 0;
        if (score > oldScore) {
          record.quizScores[subMaterialId] = score;
          const scoreDiff = Math.round(score - oldScore);
          xpToAdd += scoreDiff;
        }
      }
      record.dailyActivity.quizCount = Math.max(record.dailyActivity.quizCount, 1);
    }

    record.xp += xpToAdd;
    record.lastActiveDate = todayStr;

    const currentBadges = record.unlockedBadgeIds;
    const newlyUnlocked: string[] = [];

    INITIAL_BADGES.forEach(badge => {
      if (!currentBadges.includes(badge.id) && record!.xp >= badge.xpThreshold) {
        currentBadges.push(badge.id);
        newlyUnlocked.push(badge.title);
      }
    });

    record.unlockedBadgeIds = currentBadges;
    this.saveGamification(gam);

    const analytics = this.getAnalytics();
    const today = todayStr.slice(5);
    const actIdx = analytics.dailyLearningActivity.findIndex(a => a.date === today);
    if (actIdx !== -1) {
      analytics.dailyLearningActivity[actIdx].itemsCompleted += 1;
    } else {
      analytics.dailyLearningActivity.push({ date: today, itemsCompleted: 1 });
    }
    this.saveAnalytics(analytics);

    return { xpIncrement: xpToAdd, newBadges: newlyUnlocked };
  }

  // COMPLETE SIMULATION
  static completeSimulation(userId: string): { xpIncrement: number } {
    const gam = this.getGamification();
    let record = gam.find(g => g.userId === userId);
    if (!record) return { xpIncrement: 0 };

    const todayStr = new Date().toISOString().split('T')[0];
    if (!record.dailyActivity || record.dailyActivity.date !== todayStr) {
      record.dailyActivity = {
        date: todayStr,
        readCount: 0,
        videoCount: 0,
        quizCount: 0,
        simCount: 0,
        bonusClaimed: false
      };
    }
    
    record.dailyActivity.simCount = Math.max(record.dailyActivity.simCount, 1);
    const xpIncrement = 25;
    record.xp += xpIncrement;
    record.lastActiveDate = todayStr;
    this.saveGamification(gam);
    
    return { xpIncrement };
  }

  // CLAIM DAILY CHALLENGE
  static claimDailyBonus(userId: string): { success: boolean; xpIncrement: number } {
    const gam = this.getGamification();
    let record = gam.find(g => g.userId === userId);
    if (!record || !record.dailyActivity) return { success: false, xpIncrement: 0 };

    if (
      record.dailyActivity.readCount >= 1 &&
      record.dailyActivity.videoCount >= 1 &&
      record.dailyActivity.quizCount >= 1 &&
      record.dailyActivity.simCount >= 1 &&
      !record.dailyActivity.bonusClaimed
    ) {
      record.dailyActivity.bonusClaimed = true;
      const xpIncrement = 50;
      record.xp += xpIncrement;
      this.saveGamification(gam);
      return { success: true, xpIncrement };
    }
    return { success: false, xpIncrement: 0 };
  }

  // CLAIM CERTIFICATE
  static claimCertificate(userId: string, materialId: string): { success: boolean; certificate?: IssuedCertificate; message: string } {
    const student = this.getUsers().find(u => u.id === userId);
    const material = this.getMaterials().find(m => m.id === materialId);
    if (!student || !material) {
      return { success: false, message: 'Siswa atau materi tidak ditemukan.' };
    }

    const gam = this.getGamification().find(g => g.userId === userId);
    if (!gam) {
      return { success: false, message: 'Data belajar untuk siswa ini belum terekam.' };
    }

    const subIds = material.subMaterials.map(sm => sm.id);
    const docsDone = subIds.every(id => gam.completedSubMaterials.includes(id));
    const videosDone = subIds.filter(id => material.subMaterials.find(sm => sm.id === id)?.linkVideo).every(id => gam.completedVideos.includes(id));
    const quizzesDone = subIds.filter(id => material.subMaterials.find(sm => sm.id === id)?.linkQuizizz).every(id => gam.completedQuizzes.includes(id));

    if (!docsDone || !videosDone || !quizzesDone) {
      return {
        success: false,
        message: 'Syarat belum terpenuhi. Semua berkas pdf, video visual, dan game quizizz wajib diselesaikan.'
      };
    }

    const certs = this.getCertificates();
    const existingCert = certs.find(c => c.studentId === userId && c.materialId === materialId);
    if (existingCert) {
      return { success: true, certificate: existingCert, message: 'Sertifikat sudah diklaim sebelumnya.' };
    }

    const certNum = `CERT/TAB/${new Date().getFullYear()}/0${certs.length + 1}`;
    const newCert: IssuedCertificate = {
      id: `cert_${Date.now()}`,
      studentId: userId,
      studentName: student.fullName,
      studentNis: student.nis || '',
      studentClass: student.kelas || '',
      materialId: materialId,
      materialTitle: material.title,
      serialNumber: certNum,
      dateIssued: new Date().toISOString().split('T')[0],
      verificationCode: `VERIFY-${student.fullName.substring(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
      digitalSignature: 'Ari Yuga Aswara, M.Pd'
    };

    certs.push(newCert);
    this.saveCertificates(certs);

    gam.xp += 100;
    this.saveGamification(this.getGamification().map(g => g.userId === userId ? gam : g));

    return { success: true, certificate: newCert, message: 'Selamat! Sertifikat digital Anda berhasil diterbitkan (+100 XP).' };
  }

  // QUIZIZZ SUBMISSIONS MANAGEMENT
  static getQuizizzSubmissions(): QuizizzSubmission[] {
    return getStored<QuizizzSubmission[]>('quiz_submissions', PRESEEDED_QUIZ_SUBMISSIONS);
  }

  static saveQuizizzSubmissions(subs: QuizizzSubmission[]): void {
    setStored('quiz_submissions', subs);
    
    // Save to Firestore individually
    subs.forEach(async (s) => {
      try {
        await setDoc(doc(db, 'quiz_submissions', s.id), s);
      } catch (err) {
        console.error("Firestore submission sync error", err);
      }
    });
  }

  static submitQuizizzScore(params: {
    userId: string;
    subMaterialId: string;
    score: number;
    screenshot?: string;
    pledgeChecked: boolean;
  }): { success: boolean; message: string; submission: QuizizzSubmission } {
    const user = this.getUsers().find(u => u.id === params.userId);
    const materials = this.getMaterials();
    
    let subTitle = params.subMaterialId;
    for (const mat of materials) {
      const foundSub = mat.subMaterials.find(sm => sm.id === params.subMaterialId);
      if (foundSub) {
        subTitle = foundSub.title;
        break;
      }
    }

    const subs = this.getQuizizzSubmissions();
    const filteredSubs = subs.filter(s => !(s.userId === params.userId && s.subMaterialId === params.subMaterialId));

    const newSub: QuizizzSubmission = {
      id: `quizsub_${Date.now()}`,
      userId: params.userId,
      studentName: user ? user.fullName : 'Siswa',
      studentNis: user?.nis || '',
      studentClass: user?.kelas || '',
      subMaterialId: params.subMaterialId,
      subMaterialTitle: subTitle,
      score: params.score,
      uploadedScreenshot: params.screenshot,
      pledgeChecked: params.pledgeChecked,
      submittedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'PENDING'
    };

    filteredSubs.push(newSub);
    this.saveQuizizzSubmissions(filteredSubs);

    return { 
      success: true, 
      message: 'Bukti pengerjaan Quizizz & Pakta Integritas berhasil disubmit untuk audit Guru! XP akan otomatis ditambahkan setelah Guru memverifikasi.', 
      submission: newSub 
    };
  }

  static reviewQuizizzSubmission(
    submissionId: string, 
    status: 'APPROVED' | 'REJECTED', 
    notes?: string, 
    reviewerName?: string
  ): { success: boolean; xpIncrement: number } {
    const subs = this.getQuizizzSubmissions();
    const subIdx = subs.findIndex(s => s.id === submissionId);
    if (subIdx === -1) return { success: false, xpIncrement: 0 };

    const submission = subs[subIdx];
    submission.status = status;
    submission.notes = notes;
    submission.reviewedBy = reviewerName;
    submission.reviewedAt = new Date().toISOString().replace('T', ' ').substring(0, 16);
    this.saveQuizizzSubmissions(subs);

    let xpIncrement = 0;
    if (status === 'APPROVED') {
      const res = this.completeAction(submission.userId, submission.subMaterialId, 'SUBMIT_QUIZ', submission.score);
      xpIncrement = res.xpIncrement;
    } else if (status === 'REJECTED') {
      const gam = this.getGamification();
      const record = gam.find(g => g.userId === submission.userId);
      if (record) {
        record.completedQuizzes = record.completedQuizzes.filter(id => id !== submission.subMaterialId);
        if (record.quizScores) {
          delete record.quizScores[submission.subMaterialId];
        }
        this.saveGamification(gam);
      }
    }

    return { success: true, xpIncrement };
  }

  // GET STUDENT PASSPORT INFO
  static getStudentPassport(userId: string): SkillPassport | null {
    const student = this.getUsers().find(u => u.id === userId && u.role === 'SISWA');
    if (!student) return null;

    const gam = this.getGamification().find(g => g.userId === userId);

    const skillsList: { 
      groupName: string; 
      subMaterialTitle: string; 
      completedAt: string; 
      xpEarned: number; 
      score?: number; 
      status?: 'PENDING' | 'APPROVED' | 'REJECTED' 
    }[] = [];
    const allMaterials = this.getMaterials();

    if (gam) {
      const subs = this.getQuizizzSubmissions();
      allMaterials.forEach(m => {
        m.subMaterials.forEach(sm => {
          const isCompleted = (gam.completedSubMaterials || []).includes(sm.id) || 
                              (gam.completedVideos || []).includes(sm.id) || 
                              (gam.completedQuizzes || []).includes(sm.id);
          if (isCompleted) {
            const quizScore = gam.quizScores?.[sm.id];
            const quizSub = subs.find(s => s.userId === userId && s.subMaterialId === sm.id);

            skillsList.push({
              groupName: m.groupName,
              subMaterialTitle: sm.title,
              completedAt: gam.lastActiveDate,
              xpEarned: sm.xpReward,
              score: quizScore,
              status: quizSub ? quizSub.status : undefined
            });
          }
        });
      });
    }

    const earnedBadgesList = (gam?.unlockedBadgeIds || []).map(bId => {
      const badgeObj = INITIAL_BADGES.find(ib => ib.id === bId);
      return {
        id: bId,
        title: badgeObj ? badgeObj.title : bId,
        unlockedAt: gam ? gam.lastActiveDate : new Date().toISOString().split('T')[0]
      };
    });

    return {
      id: `passport_${userId}`,
      studentId: userId,
      fullName: student.fullName,
      nis: student.nis || '',
      kelas: student.kelas || '',
      jurusan: student.jurusan || '',
      skills: skillsList,
      earnedBadges: earnedBadgesList,
      verificationCode: `PASS-VER-${student.nis}-${new Date().getFullYear()}`
    };
  }
}

// REAL-TIME FIRESTORE EVENT LISTENERS
let listenersActive = false;

async function seedDataIfFirestoreEmpty() {
  try {
    const batch = writeBatch(db);
    
    // Seed Users
    PRESEEDED_USERS.forEach(u => {
      batch.set(doc(db, 'users', u.id), u);
    });
    
    // Seed Gamification
    PRESEEDED_GAMIFICATION.forEach(g => {
      batch.set(doc(db, 'gamification', g.userId), g);
    });
    
    // Seed Quiz Submissions
    PRESEEDED_QUIZ_SUBMISSIONS.forEach(q => {
      batch.set(doc(db, 'quiz_submissions', q.id), q);
    });
    
    // Seed Certificates
    PRESEEDED_CERTIFICATES.forEach(c => {
      batch.set(doc(db, 'certificates', c.id), c);
    });
    
    // Seed Analytics
    batch.set(doc(db, 'analytics', 'system_analytics'), PRESEEDED_ANALYTICS);
    
    await batch.commit();
    console.log("Preseeded data successfully initialized on Firestore!");
    TabmusakeDB.notifySyncStatus('success', 'Firebase Synced (Auto-seeded).');
  } catch (err) {
    console.error("Failed to seed initial Firestore data:", err);
  }
}

function setupRealtimeListeners() {
  if (listenersActive) return;
  listenersActive = true;

  // 1. Users Listener
  onSnapshot(collection(db, 'users'), (snapshot) => {
    const list: any[] = [];
    snapshot.forEach((doc) => {
      list.push(doc.data());
    });
    if (list.length > 0) {
      setStored('users', list);
      TabmusakeDB.notifyDataChange();
    } else {
      // First time initialization
      seedDataIfFirestoreEmpty();
    }
  }, (error) => {
    console.warn("Firestore users listener error", error);
  });

  // 2. Gamification Listener
  onSnapshot(collection(db, 'gamification'), (snapshot) => {
    const list: any[] = [];
    snapshot.forEach((doc) => {
      list.push(doc.data());
    });
    if (list.length > 0) {
      setStored('gamification', list);
      TabmusakeDB.notifyDataChange();
    }
  }, (error) => {
    console.warn("Firestore gamification listener error", error);
  });

  // 3. Quiz Submissions Listener
  onSnapshot(collection(db, 'quiz_submissions'), (snapshot) => {
    const list: any[] = [];
    snapshot.forEach((doc) => {
      list.push(doc.data());
    });
    if (list.length > 0) {
      setStored('quiz_submissions', list);
      TabmusakeDB.notifyDataChange();
    }
  }, (error) => {
    console.warn("Firestore quiz_submissions listener error", error);
  });

  // 4. Certificates Listener
  onSnapshot(collection(db, 'certificates'), (snapshot) => {
    const list: any[] = [];
    snapshot.forEach((doc) => {
      list.push(doc.data());
    });
    if (list.length > 0) {
      setStored('certificates', list);
      TabmusakeDB.notifyDataChange();
    }
  }, (error) => {
    console.warn("Firestore certificates listener error", error);
  });

  // 5. Analytics Listener
  onSnapshot(collection(db, 'analytics'), (snapshot) => {
    snapshot.forEach((doc) => {
      if (doc.id === 'system_analytics') {
        setStored('analytics', doc.data());
        TabmusakeDB.notifyDataChange();
      }
    });
  }, (error) => {
    console.warn("Firestore analytics listener error", error);
  });
}

// Auto bootstrap connection listeners when auth triggers
onAuthStateChanged(auth, (user) => {
  if (user) {
    setupRealtimeListeners();
  }
});
