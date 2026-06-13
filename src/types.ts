export type UserRole = 'ADMIN' | 'GURU' | 'SISWA';

export type UserStatus = 'PENDING' | 'ACTIVE' | 'REJECTED';

export interface UserAccount {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  status: UserStatus;
  nis?: string;
  kelas?: string;
  jurusan?: string;
  registrationDate: string;
  password?: string;
}

export interface SubMaterial {
  id: string;
  title: string;
  description: string;
  coverImage?: string;
  linkPdf?: string;
  linkVideo?: string;
  linkQuizizz?: string;
  linkJobsheet?: string;
  linkSimulasi?: string;
  linkModel3D?: string;
  xpReward: number;
}

export interface Material {
  id: string;
  title: string;
  description: string;
  category: 'KELAS X' | 'KELAS XI-XII';
  groupName: string; // e.g. "TOOLS", "DIESEL ENGINE", "HYDRAULIC"
  subMaterials: SubMaterial[];
}

export interface IssuedCertificate {
  id: string;
  studentId: string;
  studentName: string;
  studentNis: string;
  studentClass: string;
  materialId: string;
  materialTitle: string;
  serialNumber: string;
  dateIssued: string;
  verificationCode: string;
  digitalSignature: string;
}

export interface Badge {
  id: string; // e.g., "rookie_mechanic"
  title: string;
  description: string;
  iconName: string;
  xpThreshold: number;
  unlockedAt?: string;
}

export interface SkillPassport {
  id: string;
  studentId: string;
  fullName: string;
  nis: string;
  kelas: string;
  jurusan: string;
  profilePhoto?: string;
  skills: {
    groupName: string;
    subMaterialTitle: string;
    completedAt: string;
    xpEarned: number;
    score?: number; // optional code test grade
    status?: 'PENDING' | 'APPROVED' | 'REJECTED';
  }[];
  earnedBadges: {
    id: string;
    title: string;
    unlockedAt: string;
  }[];
  verificationCode: string;
}

export interface SystemAnalytics {
  dailyVisits: { date: string; pv: number; uv: number }[];
  weeklyVisits: { title: string; count: number }[];
  monthlyVisits: { month: string; count: number }[];
  totalLogins: number;
  popularMaterials: { title: string; views: number }[];
  unpopularMaterials: { title: string; views: number }[];
  dailyLearningActivity: { date: string; itemsCompleted: number }[];
}
