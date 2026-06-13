import React, { useState, useEffect } from 'react';
import { TabmusakeDB, getCategoryOfMaterial, calculateCategoryXp } from '../services/db';
import { UserAccount, Material, SubMaterial, IssuedCertificate, SkillPassport } from '../types';
import { Award, BookOpen, Clock, ExternalLink, FileText, GraduationCap, Play, ShieldAlert, Sparkles, Trophy, Video, CheckCircle, ChevronDown, ChevronUp, Check, ShieldCheck, Download, Printer, Flame, TrendingUp, Briefcase, Compass, Heart, Lock, AlertTriangle, ArrowRight } from 'lucide-react';
import { INITIAL_COURSES, INITIAL_BADGES } from '../data/courses';
import CareerCenter from './CareerCenter';
import ModulViewer from './ModulViewer';
import HallOfFame from './HallOfFame';
import SheetsSyncWidget from './SheetsSyncWidget';

// Classification utility for Siswa competencies progress
export function getSubMaterialGroup(sm: SubMaterial, mat: Material): 'Safety' | 'Common Tools' | 'Measuring Tools' | 'Engine' | 'Hydraulic' | 'Electrical' | 'Powertrain' | 'Undercarriage' | 'Other' {
  const gn = mat.groupName.toUpperCase();
  const title = mat.title.toUpperCase();
  const smId = sm.id.toLowerCase();
  const smTitle = sm.title.toUpperCase();

  if (gn.includes('K3') || gn.includes('SAFETY') || title.includes('K3') || title.includes('SAFETY')) {
    return 'Safety';
  }
  if (smId.includes('common_tools') || smTitle.includes('COMMON TOOLS') || smTitle.includes('PERPAKAS') || smTitle.includes('COMMON')) {
    return 'Common Tools';
  }
  if (gn.includes('TOOLS') || gn.includes('MEASUR') || title.includes('ALAT UKUR') || title.includes('MEASUR') || smTitle.includes('CALIPER') || smTitle.includes('MICROMETER') || smTitle.includes('GAUGE') || smTitle.includes('AVOMETER') || smTitle.includes('MULTITESTER') || smTitle.includes('SST')) {
    return 'Measuring Tools';
  }
  if (gn.includes('HYDRAULIC') || title.includes('HIDROLIK') || title.includes('HYDRAULIC')) {
    return 'Hydraulic';
  }
  if (gn.includes('ENGINE') || title.includes('MESIN') || title.includes('ENGINE') || title.includes('DIESEL')) {
    return 'Engine';
  }
  if (gn.includes('ELECTRICAL') || title.includes('KELISTRIKAN') || title.includes('ELECTRICAL')) {
    return 'Electrical';
  }
  if (gn.includes('POWER') || title.includes('POWER') || title.includes('TRANSMISI') || smTitle.includes('GEAR') || smTitle.includes('CLUTCH')) {
    return 'Powertrain';
  }
  if (gn.includes('UNDER') || title.includes('UNDERCARRIAGE') || smTitle.includes('TRACK') || smTitle.includes('CRAWLER') || smTitle.includes('SPOCKET')) {
    return 'Undercarriage';
  }
  return 'Other';
}

// Curriculum sequential level thresholds
export function getMaterialLevel(matId: string): number {
  if (matId === 'mat_k3lh' || matId === 'mat_tools') {
    return 1;
  }
  if (matId === 'mat_basic_elements' || matId === 'mat_partbook' || matId === 'mat_gambar_teknik') {
    return 2;
  }
  if (matId === 'mat_remove_install' || matId === 'mat_maintenance' || matId === 'mat_product_knowledge' || matId === 'mat_hydraulic') {
    return 3;
  }
  return 4; // Defaults to Advanced level 4
}

interface SiswaPanelProps {
  currentUser: UserAccount;
  onOpenCertificate: (cert: IssuedCertificate) => void;
  onOpenPassport: (passport: SkillPassport) => void;
}

export default function SiswaPanel({ currentUser, onOpenCertificate, onOpenPassport }: SiswaPanelProps) {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [gamData, setGamData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'BELAJAR' | 'KARIR' | 'HALL_OF_FAME'>('BELAJAR');
  const [motiveTab, setMotiveTab] = useState<'KARIR_LINK' | 'ARI_LETTER'>('KARIR_LINK');
  const [selectedMatId, setSelectedMatId] = useState<string | null>('mat_tools'); // Expand tools by default
  const [certificates, setCertificates] = useState<IssuedCertificate[]>([]);

  // Modul viewer modal triggers
  const [viewerActiveSub, setViewerActiveSub] = useState<SubMaterial | null>(null);
  const [viewerActionType, setViewerActionType] = useState<'READ_DOC' | 'WATCH_VIDEO' | 'SUBMIT_QUIZ' | null>(null);

  // Toast / Achievement visual state
  const [flyPoints, setFlyPoints] = useState<number | null>(null);
  const [flyBadge, setFlyBadge] = useState<string | null>(null);
  const [alertMsg, setAlertMsg] = useState<string | null>(null);

  useEffect(() => {
    // Reload state
    setMaterials(TabmusakeDB.getMaterials());
    setCertificates(TabmusakeDB.getCertificates());
    
    const allGam = TabmusakeDB.getGamification();
    let record = allGam.find(g => g.userId === currentUser.id);
    if (!record) {
      // Lazy init student metrics
      record = {
        userId: currentUser.id,
        fullName: currentUser.fullName,
        nis: currentUser.nis || '',
        kelas: currentUser.kelas || '',
        xp: 0,
        completedSubMaterials: [],
        completedVideos: [],
        completedQuizzes: [],
        unlockedBadgeIds: [],
        lastActiveDate: new Date().toISOString().split('T')[0]
      };
      allGam.push(record);
      TabmusakeDB.saveGamification(allGam);
    }
    setGamData(record);
  }, [currentUser.id]);

  const triggerFlyNotification = (points: number, badges: string[]) => {
    setFlyPoints(points);
    if (badges.length > 0) {
      setFlyBadge(badges[0]);
    }
    setTimeout(() => {
      setFlyPoints(null);
      setFlyBadge(null);
    }, 4500);
  };

  const handleCompleteAction = (subId: string, action: 'READ_DOC' | 'WATCH_VIDEO' | 'SUBMIT_QUIZ', score?: number) => {
    const res = TabmusakeDB.completeAction(currentUser.id, subId, action, score);
    
    // Refresh student states
    const mine = TabmusakeDB.getGamification().find(g => g.userId === currentUser.id);
    setGamData(mine);
    
    if (res.xpIncrement > 0) {
      triggerFlyNotification(res.xpIncrement, res.newBadges);
    }
  };

  const handleCompleteSimulation = () => {
    const res = TabmusakeDB.completeSimulation(currentUser.id);
    const mine = TabmusakeDB.getGamification().find(g => g.userId === currentUser.id);
    setGamData(mine);
    if (res.xpIncrement > 0) {
      triggerFlyNotification(res.xpIncrement, []);
    }
  };

  const handleClaimDailyBonus = () => {
    const res = TabmusakeDB.claimDailyBonus(currentUser.id);
    if (res.success && res.xpIncrement > 0) {
      const mine = TabmusakeDB.getGamification().find(g => g.userId === currentUser.id);
      setGamData(mine);
      triggerFlyNotification(res.xpIncrement, []);
      setAlertMsg('💥 Engine Boost! Anda berhasil mengklaim +50 XP Bonus Tantangan Harian!');
      setTimeout(() => setAlertMsg(null), 4000);
    }
  };

  const handleClaimCert = (materialId: string) => {
    const res = TabmusakeDB.claimCertificate(currentUser.id, materialId);
    if (res.success && res.certificate) {
      // Re-trigger visual XP rewards
      triggerFlyNotification(100, []);
      setCertificates(TabmusakeDB.getCertificates());
      
      // Update local student gamification state
      const mine = TabmusakeDB.getGamification().find(g => g.userId === currentUser.id);
      setGamData(mine);

      setAlertMsg(`Selamat! Sertifikat digital Anda berhasil diterbitkan! Nomor Seri: ${res.certificate.serialNumber}`);
      setTimeout(() => setAlertMsg(null), 5000);
    } else {
      alert(res.message);
    }
  };

  const handlePrintPassport = () => {
    const passObj = TabmusakeDB.getStudentPassport(currentUser.id);
    if (passObj) {
      onOpenPassport(passObj);
    }
  };

  const checkMaterialStatus = (mat: Material) => {
    if (!gamData) return { docs: false, videos: false, quizzes: false, total: false };
    const subIds = mat.subMaterials.map(sm => sm.id);
    if (subIds.length === 0) return { docs: true, videos: true, quizzes: true, total: true };

    const docsDone = subIds.every(id => gamData.completedSubMaterials.includes(id));
    
    const videosExpected = mat.subMaterials.filter(sm => sm.linkVideo).map(sm => sm.id);
    const videosDone = videosExpected.every(id => gamData.completedVideos.includes(id));

    const quizzesExpected = mat.subMaterials.filter(sm => sm.linkQuizizz).map(sm => sm.id);
    const quizzesDone = quizzesExpected.every(id => gamData.completedQuizzes.includes(id));

    return {
      docs: docsDone,
      videos: videosDone,
      quizzes: quizzesDone,
      total: docsDone && videosDone && quizzesDone
    };
  };

  const getProgressPercentage = (mat: Material) => {
    if (!gamData) return 0;
    let totalTasks = 0;
    let completedTasks = 0;

    mat.subMaterials.forEach(sub => {
      // PDF moduler reading task
      totalTasks++;
      if (gamData.completedSubMaterials.includes(sub.id)) {
        completedTasks++;
      }

      // Video watching task (only if link video exists)
      if (sub.linkVideo) {
        totalTasks++;
        if (gamData.completedVideos.includes(sub.id)) {
          completedTasks++;
        }
      }

      // Quizizz gaming task (only if link quiz exists)
      if (sub.linkQuizizz) {
        totalTasks++;
        if (gamData.completedQuizzes.includes(sub.id)) {
          completedTasks++;
        }
      }
    });

    if (totalTasks === 0) return 0;
    return Math.round((completedTasks / totalTasks) * 100);
  };

  // Compute school ranking
  const getStudentRank = () => {
    const sorted = TabmusakeDB.getGamification().sort((a,b) => b.xp - a.xp);
    const myIdx = sorted.findIndex(g => g.userId === currentUser.id);
    return myIdx !== -1 ? myIdx + 1 : '-';
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const daily = gamData?.dailyActivity?.date === todayStr ? gamData.dailyActivity : {
    date: todayStr,
    readCount: 0,
    videoCount: 0,
    quizCount: 0,
    simCount: 0,
    claimedBonus: false
  };

  const missionsDone = (daily.readCount >= 1 ? 1 : 0) + (daily.videoCount >= 1 ? 1 : 0) + (daily.quizCount >= 1 ? 1 : 0) + (daily.simCount >= 1 ? 1 : 0);
  const maxMissions = 4;
  const canClaimBonus = missionsDone === maxMissions && !daily.claimedBonus;

  // Level sequential calculation helpers
  const isLevelCompleted = (lvlNum: number): boolean => {
    if (lvlNum <= 1) return true;
    const levelMats = materials.filter(m => getMaterialLevel(m.id) === (lvlNum - 1));
    if (levelMats.length === 0) return true;
    return levelMats.every(m => {
      const pm = getProgressPercentage(m);
      return pm === 100;
    });
  };

  const getLevelProgress = (lvlNum: number): number => {
    const levelMats = materials.filter(m => getMaterialLevel(m.id) === lvlNum);
    if (levelMats.length === 0) return 100;
    let totalPct = 0;
    levelMats.forEach(m => {
      totalPct += getProgressPercentage(m);
    });
    return Math.round(totalPct / levelMats.length);
  };

  const competencyData = (() => {
    const COMPETENCY_GROUPS = [
      'Safety',
      'Common Tools',
      'Measuring Tools',
      'Engine',
      'Hydraulic',
      'Electrical',
      'Powertrain',
      'Undercarriage'
    ] as const;

    const counts: Record<string, { total: number; completed: number }> = {};
    COMPETENCY_GROUPS.forEach(g => {
      counts[g] = { total: 0, completed: 0 };
    });

    materials.forEach(mat => {
      mat.subMaterials.forEach(sm => {
        const group = getSubMaterialGroup(sm, mat);
        if (group !== 'Other') {
          counts[group].total += 1;
          if (gamData?.completedSubMaterials?.includes(sm.id)) {
            counts[group].completed += 1;
          }
          if (sm.linkVideo) {
            counts[group].total += 1;
            if (gamData?.completedVideos?.includes(sm.id)) {
              counts[group].completed += 1;
            }
          }
          if (sm.linkQuizizz) {
            counts[group].total += 1;
            if (gamData?.completedQuizzes?.includes(sm.id)) {
              counts[group].completed += 1;
            }
          }
        }
      });
    });

    return COMPETENCY_GROUPS.map(g => {
      const c = counts[g];
      const percent = c.total > 0 ? Math.round((c.completed / c.total) * 100) : 0;
      
      let tier = "Belum Memulai";
      let colorClass = "from-zinc-900 to-zinc-950 border-zinc-850 text-zinc-500";
      let progressColor = "bg-zinc-700";
      
      if (percent > 0 && percent <= 30) {
        tier = "Novice / Taruna Muda";
        colorClass = "from-amber-950/10 to-amber-900/5 border-amber-900/20 text-amber-500";
        progressColor = "bg-amber-600";
      } else if (percent > 30 && percent <= 70) {
        tier = "Intermediate / Taruna Madya";
        colorClass = "from-yellow-950/10 to-yellow-905/5 border-yellow-500/20 text-yellow-400";
        progressColor = "bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.25)]";
      } else if (percent > 70) {
        tier = "Expert / Taruna Utama";
        colorClass = "from-emerald-950/10 to-emerald-900/5 border-emerald-500/20 text-emerald-400";
        progressColor = "bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.35)]";
      }

      return {
        name: g,
        percent,
        completedCount: c.completed,
        totalCount: c.total,
        tier,
        colorClass,
        progressColor
      };
    });
  })();

  const getCompetencyAdvisory = (compData: any[]) => {
    const sorted = [...compData].sort((a,b) => a.percent - b.percent);
    const lowest = sorted[0];
    const highest = compData.reduce((prev, current) => (prev.percent > current.percent) ? prev : current, compData[0]);

    if (!lowest || (lowest.percent === 0 && highest.percent === 0)) {
      return {
        tag: "KILAS INDIKATOR SISTEM AI",
        text: "🚨 Ayo nyalakan Roda Gigi Kompetensi pertama Anda! Pelajari K3 Kesehatan Kerja atau Peralatan Pas (Common Tools) di Kelas X untuk memulai peninggalan rekor belajar Anda.",
        style: "border-yellow-500/30 bg-yellow-500/5 text-yellow-400"
      };
    }

    if (lowest.percent < 40) {
      return {
        tag: "REKOMENDASI ADVISORY AKADEMIK",
        text: `⚠️ Perhatian Taruna! Roda Gigi Kompetensi [${lowest.name}] Anda masih kritis di level dasar (${lowest.percent}%). Rekrutmen industri menuntut keandalan minimal 70% penguasaan. Segera tuntaskan draf materi atau tonton visual unit ${lowest.name} sekarang!`,
        style: "border-red-500/30 bg-red-500/5 text-rose-450"
      };
    }

    if (lowest.percent >= 70) {
      return {
        tag: "EVALUASI KESIAPAN UT-SOBAT MAGANG",
        text: "🏆 Luar biasa Taruna Berprestasi! Semua 8 roda gigi pokok kompetensi dasar Anda di atas 70%. Anda telah terverifikasi secara logis sasis dan mesin untuk bersaing memperebutkan beasiswa kerja di United Tractors Utama!",
        style: "border-emerald-500/30 bg-emerald-500/5 text-emerald-400"
      };
    }

    return {
      tag: "ADVISORY STRATEGIS BELAJAR MAJU",
      text: `⚡ Peningkatan Bagus! Fokuskan ulasan simulasi/pdf Anda khusus pada kompetensi [${lowest.name}] (${lowest.percent}%) untuk mengejar status Taruna Utama. Bidang kebanggaan Anda saat ini adalah [${highest.name}] dengan skor prima (${highest.percent}%).`,
      style: "border-yellow-500/30 bg-yellow-500/5 text-zinc-300"
    };
  };

  const advisory = getCompetencyAdvisory(competencyData);

  return (
    <div className="space-y-6 md:space-y-8" id="siswa-studying-module">
      
      {/* Visual float feedback toasts */}
      {flyPoints !== null && (
        <div className="fixed top-16 right-4 z-50 bg-yellow-500 border-2 border-dashed border-black p-4 rounded-xl shadow-xl flex items-center gap-3 animate-bounce">
          <Sparkles className="h-5 w-5 text-black" />
          <div>
            <p className="font-black text-black text-sm uppercase leading-none mb-0.5">Kompetensi Diperoleh!</p>
            <p className="font-mono font-black text-black text-xl">+{flyPoints} XP REWARD</p>
            {flyBadge && <p className="text-[10px] text-zinc-900 bg-white/40 font-bold p-0.5 rounded px-1.5 uppercase mt-1">Unlocked: {flyBadge}</p>}
          </div>
        </div>
      )}

      {alertMsg && (
        <div className="fixed bottom-16 left-4 right-4 md:left-auto md:right-4 z-55 bg-emerald-700 border border-emerald-600 p-4 rounded-xl text-white shadow-2xl max-w-sm flex items-center gap-3 animate-in fade-in slide-in-from-bottom duration-300">
          <ShieldCheck className="h-6 w-6 text-emerald-300" />
          <p className="text-xs font-semibold leading-relaxed">{alertMsg}</p>
        </div>
      )}

      {/* Main Top Student Profile card block */}
      {gamData && (
        <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 md:p-6 shadow-md relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="absolute right-0 top-0 h-full w-24 bg-gradient-to-l from-yellow-500/5 to-transparent pointer-events-none"></div>
          
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4.5 z-10">
            {/* Industrial Avatar badge placeholder */}
            <div className="w-16 h-16 rounded-xl border-3 border-yellow-500 bg-zinc-900 flex items-center justify-center relative shadow-md">
              <span className="font-black text-white text-xl uppercase tracking-tighter">
                {currentUser.fullName.substring(0,2)}
              </span>
              <div className="absolute -bottom-1 -right-1 bg-yellow-500 text-black font-mono font-black text-[9px] p-0.5 px-1.5 rounded uppercase tracking-widest leading-none">
                SMK
              </div>
            </div>

            <div className="space-y-1">
              <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight">{currentUser.fullName}</h2>
              <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                <span>NIS: <strong className="text-white font-mono">{currentUser.nis}</strong></span>
                <span>Kelas: <strong className="text-white">{currentUser.kelas}</strong></span>
                <span>Jurusan: <strong className="text-white">{currentUser.jurusan}</strong></span>
              </div>
            </div>
          </div>

          {/* Gamification progress bars and ranking dials */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 md:gap-6 z-10">
            
            <div className="bg-zinc-900 border border-zinc-850 p-3 rounded-xl min-w-[110px] text-center">
              <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider mb-1">Akumulasi XP</p>
              <p className="text-xl font-black text-yellow-500 font-mono tracking-tight">{gamData.xp} <span className="text-xs text-zinc-400">XP</span></p>
            </div>

            <div className="bg-zinc-900 border border-zinc-850 p-3 rounded-xl min-w-[110px] text-center">
              <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider mb-1">Peringkat Sekolah</p>
              <p className="text-xl font-black text-white font-mono tracking-tight flex items-center justify-center gap-1">
                <Trophy className="h-4 w-4 text-yellow-500" />
                Rank #{getStudentRank()}
              </p>
            </div>

            <button
              onClick={handlePrintPassport}
              className="flex items-center justify-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-black font-black text-xs uppercase tracking-wider p-3 px-4 rounded-xl shadow-md transition cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              Cetak Skill Passport
            </button>

          </div>

        </div>
      )}

      {/* Cloud Google Sheets Synchronization Control Hub */}
      <SheetsSyncWidget />

      {/* Primary Dashboard Selector Navigation bar */}
      <div className="flex items-center gap-4 border-b border-zinc-850 pb-1">
        <button
          onClick={() => setActiveTab('BELAJAR')}
          className={`pb-3 text-sm md:text-base font-black uppercase tracking-tight relative cursor-pointer ${
            activeTab === 'BELAJAR' ? 'text-yellow-500 border-b-3 border-yellow-500' : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          Sirkuit Pembelajaran
        </button>
        <button
          onClick={() => setActiveTab('HALL_OF_FAME')}
          className={`pb-3 text-sm md:text-base font-black uppercase tracking-tight relative cursor-pointer ${
            activeTab === 'HALL_OF_FAME' ? 'text-yellow-500 border-b-3 border-yellow-500' : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          🏆 Hall of Fame
        </button>
        <button
          onClick={() => setActiveTab('KARIR')}
          className={`pb-3 text-sm md:text-base font-black uppercase tracking-tight relative cursor-pointer ${
            activeTab === 'KARIR' ? 'text-yellow-500 border-b-3 border-yellow-500' : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          Menu Karir & Psikotes
        </button>
      </div>

      {/* CORE DISPLAY CONTAINER */}
      {activeTab === 'BELAJAR' && (
        <div className="space-y-8">
          
          {/* LEADERBOARD & HEAVY EQUIPMENT MOTIVATION DASHBOARD GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* COLUMN 1: INTERACTIVE LEADERBOARD */}
            <div className="lg:col-span-5 bg-gradient-to-b from-zinc-900 to-zinc-950 border border-zinc-800 rounded-2xl p-5 flex flex-col justify-between shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                <Trophy className="h-40 w-40 text-yellow-500" />
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-850 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-1 px-1.5 bg-yellow-500/10 rounded-lg border border-yellow-500/25">
                      <Trophy className="h-5 w-5 text-yellow-500 animate-pulse" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-white uppercase tracking-wider">The Champion Board</h4>
                      <p className="text-[10px] text-zinc-500">Peringkat Kompetensi Siswa TAB</p>
                    </div>
                  </div>
                  <span className="text-[10px] bg-yellow-500 text-black font-black px-2 py-0.5 rounded uppercase tracking-wide">TAB CHAMPIONS</span>
                </div>

                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                  {TabmusakeDB.getGamification()
                    .sort((a, b) => b.xp - a.xp)
                    .map((item, index) => {
                      const isMe = item.userId === currentUser.id;
                      const rank = index + 1;
                      let badgeBg = 'bg-zinc-850 text-zinc-400';
                      let rankSymbol: any = `0${rank}`;
                      if (rank === 1) {
                        badgeBg = 'bg-yellow-500 text-black font-black ring-2 ring-yellow-400/20';
                        rankSymbol = '🥇';
                      } else if (rank === 2) {
                        badgeBg = 'bg-zinc-300 text-black font-black';
                        rankSymbol = '🥈';
                      } else if (rank === 3) {
                        badgeBg = 'bg-amber-700 text-white font-black';
                        rankSymbol = '🥉';
                      }

                      return (
                        <div
                          key={item.userId}
                          className={`flex items-center justify-between p-3 rounded-xl transition-all border ${
                            isMe 
                              ? 'bg-yellow-500/10 border-yellow-500/40 ring-1 ring-yellow-500/20' 
                              : 'bg-zinc-950/40 border-zinc-900 hover:border-zinc-850'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs shrink-0 font-mono ${badgeBg}`}>
                              {rankSymbol}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className={`text-xs font-bold truncate ${isMe ? 'text-yellow-400 font-extrabold' : 'text-zinc-200'}`}>
                                  {item.fullName}
                                </span>
                                {isMe && (
                                  <span className="text-[8px] bg-yellow-500 text-black font-mono font-black rounded-sm px-1 leading-none uppercase">Anda</span>
                                )}
                              </div>
                              <p className="text-[10px] text-zinc-500 truncate">{item.kelas} · {item.nis || 'Siswa'}</p>
                            </div>
                          </div>
                          
                          <div className="text-right shrink-0">
                            <span className="text-xs font-mono font-black text-yellow-500 block">{item.xp} <span className="text-[9px] text-zinc-500">XP</span></span>
                            <span className="text-[8px] text-zinc-500 font-bold uppercase block">{item.completedSubMaterials?.length || 0} Modul Lulus</span>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-900 mt-4 text-center">
                <p className="text-[10px] text-zinc-500">
                  🏆 Selesaikan kuis slide modul digital & tonton visual demo kerja untuk menimbun XP kompetensi Anda serta memuncaki papan peringkat!
                </p>
              </div>
            </div>

            {/* COLUMN 2: HEAVY EQUIPMENT CAREER CONNECTION & FUTURE MOTIVATION HUB */}
            <div className="lg:col-span-7 bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-col justify-between shadow-lg relative overflow-hidden">
              <div className="space-y-4">
                
                {/* Motivation Tab Header selectors */}
                <div className="flex flex-wrap items-center gap-2 border-b border-zinc-800 pb-3">
                  <button
                    onClick={() => setMotiveTab('KARIR_LINK')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition cursor-pointer ${
                      motiveTab === 'KARIR_LINK' 
                        ? 'bg-yellow-500 text-black shadow-md' 
                        : 'bg-zinc-950 text-zinc-400 hover:text-white border border-zinc-850'
                    }`}
                  >
                    <Briefcase className="h-3.5 w-3.5" />
                    Motivasi & Karir
                  </button>
                  <button
                    onClick={() => setMotiveTab('ARI_LETTER')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition cursor-pointer ${
                      motiveTab === 'ARI_LETTER' 
                        ? 'bg-yellow-500 text-black shadow-md' 
                        : 'bg-zinc-950 text-zinc-400 hover:text-white border border-zinc-850'
                    }`}
                  >
                    <Heart className="h-3.5 w-3.5 animate-pulse text-rose-500" />
                    Pesan Pak Ari
                  </button>
                </div>

                {/* TAB CONTENT 1: MOTIVASI & KARIR */}
                {motiveTab === 'KARIR_LINK' && (
                  <div className="space-y-3.5 animate-in fade-in zoom-in-95 duration-200 text-left">
                    <div className="bg-zinc-950/40 border border-zinc-850 p-4 rounded-xl space-y-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-base">🚜</span>
                        <h5 className="font-extrabold text-white text-xs uppercase tracking-wide">
                          MASA DEPANMU DITENTUKAN OLEH APA YANG KAMU PELAJARI HARI INI
                        </h5>
                      </div>
                      <p className="text-zinc-400 text-[11px] leading-relaxed">
                        Perusahaan alat berat membutuhkan teknisi yang kompeten, bukan hanya yang memiliki nilai rapor tinggi. Kuasai sasis, engine, hidrolik, dan kelistrikan untuk membuka lebih banyak peluang kerja.
                      </p>
                    </div>

                    <div className="bg-zinc-950/40 border border-zinc-850 p-4 rounded-xl space-y-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-base">🏭</span>
                        <h5 className="font-extrabold text-white text-xs uppercase tracking-wide">
                          SIAP KERJA DENGAN STANDAR INDUSTRI
                        </h5>
                      </div>
                      <p className="text-zinc-400 text-[11px] leading-relaxed">
                        Disiplin, K3, dan keterampilan praktik adalah modal utama untuk masuk dunia kerja profesional.
                      </p>
                    </div>

                    <div className="bg-zinc-950/40 border border-zinc-850 p-4 rounded-xl space-y-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-base">💰</span>
                        <h5 className="font-extrabold text-white text-xs uppercase tracking-wide">
                          KEAHLIAN ADALAH ASET BERHARGA
                        </h5>
                      </div>
                      <p className="text-zinc-400 text-[11px] leading-relaxed">
                        Semakin banyak kompetensi yang kamu kuasai, semakin besar peluang mendapatkan karier dan penghasilan yang lebih baik.
                      </p>
                    </div>

                    <div className="bg-zinc-950/40 border border-zinc-850 p-4 rounded-xl space-y-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-base">🎯</span>
                        <h5 className="font-extrabold text-white text-xs uppercase tracking-wide">
                          BELAJAR SEKARANG, PETIK HASILNYA NANTI
                        </h5>
                      </div>
                      <p className="text-zinc-400 text-[11px] leading-relaxed">
                        Jangan hanya belajar untuk ujian. Belajarlah untuk menjadi teknisi andal yang siap bersaing di industri alat berat nasional.
                      </p>
                    </div>
                  </div>
                )}

                {/* TAB CONTENT 2: LETTER FROM TEACHER */}
                {motiveTab === 'ARI_LETTER' && (
                  <div className="space-y-4 text-xs text-zinc-300 leading-relaxed text-left animate-in fade-in zoom-in-95 duration-200">
                    <p className="italic bg-zinc-950/50 p-4 border-l-2 border-yellow-500 rounded-r text-zinc-300 font-medium">
                      "Suatu hari nanti kalian akan berdiri di depan alat berat yang nilainya miliaran rupiah. Saat itu yang dicari bukan nilai rapor kalian, tetapi kemampuan kalian mendiagnosis masalah, bekerja dengan aman, dan menyelesaikan pekerjaan dengan benar. Karena itu, manfaatkan setiap kesempatan belajar yang ada hari ini."
                    </p>
                    <p className="text-zinc-400">
                      Tidak ada kompetensi yang lahir dari keberuntungan. Semua berawal dari kebiasaan belajar yang konsisten. Sedikit demi sedikit, materi demi materi, hingga akhirnya kalian siap memasuki dunia industri dengan percaya diri.
                    </p>
                    <div className="flex items-center gap-2.5 border-t border-zinc-850 pt-3 shrink-0">
                      <div className="w-8 h-8 rounded-full bg-yellow-500 flex items-center justify-center font-black text-xs text-black font-mono">
                        AY
                      </div>
                      <div>
                        <span className="text-xs font-black text-white block">Ari Yuga Aswara, M.Pd.</span>
                        <span className="text-[10px] text-zinc-500 block">Ketua Program Keahlian Teknik Alat Berat</span>
                      </div>
                    </div>
                  </div>
                )}

              </div>

              <div className="pt-4 border-t border-zinc-900 mt-4 flex items-center justify-between">
                <span className="text-[9px] text-zinc-500 font-mono">STATUS PLATFORM: KOMPETENSI MANDIRI 100% ONLINE</span>
                <span className="text-[10px] text-yellow-500 font-black uppercase tracking-wider flex items-center gap-1">
                  Belajar Sekarang Tanpa Paksaan 🚀
                </span>
              </div>

            </div>

          </div>

          <div id="kelas-x-syllabus" className="pt-2"></div>
          
          {/* Kelas X Syllabus Block */}
          <div className="space-y-4">
            <div className="border-l-4 border-yellow-500 pl-2">
              <h3 className="text-base md:text-lg font-black text-white uppercase tracking-tight">KELAS X - DASAR TEKNIK ALAT BERAT</h3>
              <p className="text-xs text-zinc-500">Materi pengenalan perkakas bengkel, kesehatan industrial K3, elemen struktur bodi, dan pengetahuan produk alat berat Komatsu.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {materials
                .filter(m => m.category === 'KELAS X')
                .map(mat => {
                  const isExpanded = selectedMatId === mat.id;
                  const stat = checkMaterialStatus(mat);
                  const isCertified = certificates.some(c => c.studentId === currentUser.id && c.materialId === mat.id);
                  const lvlNum = getMaterialLevel(mat.id);
                  const isLocked = !isLevelCompleted(lvlNum);
                  const prevLevelProgress = lvlNum <= 1 ? 100 : getLevelProgress(lvlNum - 1);

                  return (
                    <div 
                      key={mat.id} 
                      className={`bg-zinc-950 border rounded-xl overflow-hidden shadow-sm transition ${
                        isLocked 
                          ? 'border-zinc-900 opacity-60' 
                          : isExpanded 
                            ? 'border-zinc-700 ring-1 ring-zinc-700' 
                            : 'border-zinc-850 hover:border-zinc-700'
                      }`}
                    >
                      
                      {/* Topic Title bar heading */}
                      <div 
                        onClick={() => {
                          if (!isLocked) {
                            setSelectedMatId(isExpanded ? null : mat.id);
                          }
                        }}
                        className={`p-4 bg-zinc-900 border-b border-zinc-850 flex items-center justify-between select-none ${isLocked ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                      >
                        <div className="space-y-1.5 flex-1 pr-4">
                          <span className="text-[9px] font-black text-yellow-500 tracking-wider uppercase font-mono">{mat.groupName}</span>
                          <div className="flex items-center gap-1.5">
                            {isLocked && <Lock className="h-3.5 w-3.5 text-zinc-500 shrink-0" />}
                            <h4 className="font-extrabold text-white text-sm md:text-base tracking-tight leading-snug">{mat.title}</h4>
                          </div>
                          
                          {isLocked ? (
                            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wide">
                              🔒 Terkunci (Selesaikan Level {lvlNum - 1} Terlebih Dahulu) · Level {lvlNum - 1} selesai {prevLevelProgress}%
                            </p>
                          ) : (
                            <div className="flex items-center gap-2 pt-1 max-w-[240px]">
                              <div className="h-1 flex-grow bg-zinc-800 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-yellow-500 rounded-full transition-all duration-500" 
                                  style={{ width: `${getProgressPercentage(mat)}%` }} 
                                />
                              </div>
                              <span className="text-[10px] font-mono font-bold text-zinc-400">{getProgressPercentage(mat)}%</span>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          {isLocked ? (
                            <span className="p-1 px-2 border border-zinc-800 bg-zinc-950 text-zinc-500 font-bold font-mono text-[9px] uppercase tracking-wider rounded">
                              LOCKED
                            </span>
                          ) : stat.total ? (
                            <span className="flex items-center gap-1 p-1 px-2.5 bg-emerald-500/10 border border-emerald-500/25 rounded-full font-black text-[9px] uppercase text-emerald-500 tracking-wider">
                              <Check className="h-3 w-3" /> PASSED
                            </span>
                          ) : (
                            <span className="text-[10px] text-zinc-500 font-mono">
                              {mat.subMaterials.length} Topik
                            </span>
                          )}

                          {!isLocked && (isExpanded ? <ChevronUp className="h-4 w-4 text-zinc-400" /> : <ChevronDown className="h-4 w-4 text-zinc-400" />)}
                        </div>
                      </div>

                      {/* Expanded syllabus detail view drawer */}
                      {isExpanded && (
                        <div className="p-4 bg-zinc-950 space-y-4">
                          <p className="text-xs text-zinc-400 leading-snug">{mat.description}</p>
                          
                          {/* Submaterials details blocks */}
                          <div className="space-y-3 pt-2">
                            {mat.subMaterials.map(sub => {
                              const isRead = gamData?.completedSubMaterials.includes(sub.id);
                              const isWatched = gamData?.completedVideos.includes(sub.id);
                              const isQuizzed = gamData?.completedQuizzes.includes(sub.id);
                              
                              return (
                                <div key={sub.id} className="bg-zinc-900 border border-zinc-850 rounded-xl p-3.5 space-y-3 hover:border-zinc-800 transition">
                                  <div className="flex justify-between items-start gap-4">
                                    <div className="space-y-0.5">
                                      <h5 className="font-extrabold text-sm text-zinc-200">{sub.title}</h5>
                                      <p className="text-xs text-zinc-400 leading-snug">{sub.description}</p>
                                    </div>
                                    <span className="p-0.5 px-2 bg-yellow-500/10 border border-yellow-500/20 rounded font-mono text-[9px] font-black text-yellow-500 uppercase tracking-widest block whitespace-nowrap">
                                      +{sub.xpReward} XP
                                    </span>
                                  </div>

                                  {/* Interaction Action list buttons row */}
                                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-1 border-t border-zinc-850">
                                    
                                    {/* Action PDF */}
                                    <button
                                      onClick={() => {
                                        setViewerActiveSub(sub);
                                        setViewerActionType('READ_DOC');
                                      }}
                                      className={`flex items-center justify-center gap-1.5 p-2 rounded-lg text-xs font-semibold cursor-pointer transition ${
                                        isRead ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-zinc-850 hover:bg-zinc-800 text-white'
                                      }`}
                                    >
                                      <FileText className={`h-3.5 w-3.5 ${isRead ? 'text-emerald-400' : 'text-yellow-500'}`} />
                                      {isRead ? 'Materi Dibaca' : 'Mulai Baca Modul'}
                                    </button>

                                    {/* Action Youtube Video */}
                                    <button
                                      onClick={() => {
                                        setViewerActiveSub(sub);
                                        setViewerActionType('WATCH_VIDEO');
                                      }}
                                      className={`flex items-center justify-center gap-1.5 p-2 rounded-lg text-xs font-semibold cursor-pointer transition ${
                                        isWatched ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-500 hover:bg-red-500/20'
                                      }`}
                                    >
                                      <Video className={`h-3.5 w-3.5 ${isWatched ? 'text-emerald-400' : 'text-red-500'}`} />
                                      {isWatched ? 'Video Selesai' : 'Mulai Tonton Video'}
                                    </button>

                                    {/* Action Quizizz */}
                                    <button
                                      onClick={() => {
                                        setViewerActiveSub(sub);
                                        setViewerActionType('SUBMIT_QUIZ');
                                      }}
                                      className={`flex items-center justify-center gap-1.5 p-2 rounded-lg text-xs font-semibold cursor-pointer transition ${
                                        isQuizzed ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-purple-500/10 text-purple-400 hover:bg-purple-500/20'
                                      }`}
                                    >
                                      <Play className={`h-3.5 w-3.5 ${isQuizzed ? 'text-emerald-400' : 'text-purple-400'}`} />
                                      {isQuizzed ? 'Selesai Quizizz' : 'Kuis Game Quizizz'}
                                    </button>

                                    {/* Action Simulation or 3D view model */}
                                    {(sub.linkSimulasi || sub.linkModel3D) && (
                                      <a
                                        href={sub.linkSimulasi || sub.linkModel3D}
                                        target="_blank"
                                        rel="noreferrer"
                                        onClick={handleCompleteSimulation}
                                        className="flex items-center justify-center gap-1.5 p-2 bg-yellow-500 hover:bg-yellow-400 text-black font-extrabold text-xs rounded-lg transition-colors cursor-pointer"
                                      >
                                        <GraduationCap className="h-3.5 w-3.5" />
                                        {sub.linkSimulasi ? 'Mulai Simulasi' : 'Lihat Model 3D'}
                                        <ExternalLink className="h-2.5 w-2.5" />
                                      </a>
                                    )}

                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Target claim buttons */}
                          <div className="pt-4 border-t border-zinc-900 flex justify-between items-center bg-zinc-900/15 p-3 rounded-xl">
                            <div>
                              <p className="text-xs font-bold text-white uppercase tracking-tight">Klaim Sertifikat Digital Pokok</p>
                              <p className="text-[10px] text-zinc-500">Selesaikan seluruh unit pdf, kuis dan video pendukung di atas.</p>
                            </div>

                            {isCertified ? (
                              <button
                                onClick={() => {
                                  const cObj = certificates.find(c => c.studentId === currentUser.id && c.materialId === mat.id);
                                  if (cObj) onOpenCertificate(cObj);
                                }}
                                className="flex items-center gap-1 bg-zinc-950 hover:bg-zinc-850 p-2 px-4 rounded-lg text-xs font-black uppercase text-yellow-500 border border-yellow-500/30 cursor-pointer"
                              >
                                <Award className="h-4 w-4" /> Buka Cetakan Sertifikat
                              </button>
                            ) : (
                              <button
                                onClick={() => handleClaimCert(mat.id)}
                                disabled={!stat.total}
                                className={`flex items-center gap-1.5 p-2.5 px-5 rounded-lg text-xs font-black uppercase tracking-wider transition cursor-pointer ${
                                  stat.total ? 'bg-yellow-500 hover:bg-yellow-400 text-black shadow-lg' : 'bg-zinc-850 text-zinc-500 pointer-events-none'
                                }`}
                              >
                                <Award className="h-4 w-4" /> Klaim Sertifikat
                              </button>
                            )}
                          </div>

                        </div>
                      )}

                    </div>
                  );
                })}
            </div>
          </div>

          {/* Kelas XI-XII Syllabus Block */}
          <div className="space-y-4">
            <div className="border-l-4 border-yellow-500 pl-2">
              <h3 className="text-base md:text-lg font-black text-white uppercase tracking-tight">KELAS XI & XII - DIAGNOSTIK & SPESIALISASI BERAT</h3>
              <p className="text-xs text-zinc-500">Kapasitas tinggi: mesin diesel common rail, penumatik hidrolik presisi beban tinggi, starting-charging elektrik, powertrain roda baja crawler, pengemudian forklift/loader, dsn 8 langkah troubleshooting.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {materials
                .filter(m => m.category === 'KELAS XI-XII')
                .map(mat => {
                  const isExpanded = selectedMatId === mat.id;
                  const stat = checkMaterialStatus(mat);
                  const isCertified = certificates.some(c => c.studentId === currentUser.id && c.materialId === mat.id);
                  const lvlNum = getMaterialLevel(mat.id);
                  const isLocked = !isLevelCompleted(lvlNum);
                  const prevLevelProgress = lvlNum <= 1 ? 100 : getLevelProgress(lvlNum - 1);

                  return (
                    <div 
                      key={mat.id} 
                      className={`bg-zinc-950 border rounded-xl overflow-hidden shadow-sm transition ${
                        isLocked 
                          ? 'border-zinc-900 opacity-60' 
                          : isExpanded 
                            ? 'border-zinc-700 ring-1 ring-zinc-700' 
                            : 'border-zinc-850 hover:border-zinc-700'
                      }`}
                    >
                      
                      {/* Topic Title bar */}
                      <div 
                        onClick={() => {
                          if (!isLocked) {
                            setSelectedMatId(isExpanded ? null : mat.id);
                          }
                        }}
                        className={`p-4 bg-zinc-900 border-b border-zinc-850 flex items-center justify-between select-none ${isLocked ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                      >
                        <div className="space-y-1.5 flex-1 pr-4">
                          <span className="text-[9px] font-black text-yellow-500 tracking-wider uppercase font-mono">{mat.groupName}</span>
                          <div className="flex items-center gap-1.5">
                            {isLocked && <Lock className="h-3.5 w-3.5 text-zinc-500 shrink-0" />}
                            <h4 className="font-extrabold text-white text-sm md:text-base tracking-tight leading-snug">{mat.title}</h4>
                          </div>
                          
                          {isLocked ? (
                            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wide">
                              🔒 Terkunci (Selesaikan Level {lvlNum - 1} Terlebih Dahulu) · Level {lvlNum - 1} selesai {prevLevelProgress}%
                            </p>
                          ) : (
                            <div className="flex items-center gap-2 pt-1.5 max-w-[240px]">
                              <div className="h-1 flex-grow bg-zinc-800 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-yellow-500 rounded-full transition-all duration-500" 
                                  style={{ width: `${getProgressPercentage(mat)}%` }} 
                                />
                              </div>
                              <span className="text-[10px] font-mono font-bold text-zinc-400">{getProgressPercentage(mat)}%</span>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          {isLocked ? (
                            <span className="p-1 px-2 border border-zinc-800 bg-zinc-950 text-zinc-500 font-bold font-mono text-[9px] uppercase tracking-wider rounded">
                              LOCKED
                            </span>
                          ) : stat.total ? (
                            <span className="flex items-center gap-1 p-1 px-2.5 bg-emerald-500/10 border border-emerald-500/25 rounded-full font-black text-[9px] uppercase text-emerald-500 tracking-wider">
                              <Check className="h-3 w-3" /> PASSED
                            </span>
                          ) : (
                            <span className="text-[10px] text-zinc-500 font-mono">
                              {mat.subMaterials.length} Topik
                            </span>
                          )}

                          {!isLocked && (isExpanded ? <ChevronUp className="h-4 w-4 text-zinc-400" /> : <ChevronDown className="h-4 w-4 text-zinc-400" />)}
                        </div>
                      </div>

                      {/* Expand Syllabus drawer body */}
                      {isExpanded && (
                        <div className="p-4 bg-zinc-950 space-y-4">
                          <p className="text-xs text-zinc-400 leading-snug">{mat.description}</p>
                          
                          <div className="space-y-3 pt-2">
                            {mat.subMaterials.map(sub => {
                              const isRead = gamData?.completedSubMaterials.includes(sub.id);
                              const isWatched = gamData?.completedVideos.includes(sub.id);
                              const isQuizzed = gamData?.completedQuizzes.includes(sub.id);
                              
                              return (
                                <div key={sub.id} className="bg-zinc-900 border border-zinc-850 rounded-xl p-3.5 space-y-3 hover:border-zinc-800 transition">
                                  <div className="flex justify-between items-start gap-4">
                                    <div className="space-y-0.5">
                                      <h5 className="font-extrabold text-sm text-zinc-200">{sub.title}</h5>
                                      <p className="text-xs text-zinc-400 leading-snug">{sub.description}</p>
                                    </div>
                                    <span className="p-0.5 px-2 bg-yellow-500/10 border border-yellow-500/20 rounded font-mono text-[9px] font-black text-yellow-500 uppercase tracking-widest block whitespace-nowrap">
                                      +{sub.xpReward} XP
                                    </span>
                                  </div>

                                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-1 border-t border-zinc-850">
                                    
                                    <button
                                      onClick={() => {
                                        setViewerActiveSub(sub);
                                        setViewerActionType('READ_DOC');
                                      }}
                                      className={`flex items-center justify-center gap-1.5 p-2 rounded-lg text-xs font-semibold cursor-pointer transition ${
                                        isRead ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-zinc-850 hover:bg-zinc-800 text-white'
                                      }`}
                                    >
                                      <FileText className={`h-3.5 w-3.5 ${isRead ? 'text-emerald-400' : 'text-yellow-500'}`} />
                                      {isRead ? 'Materi Dibaca' : 'Mulai Baca Modul'}
                                    </button>

                                    <button
                                      onClick={() => {
                                        setViewerActiveSub(sub);
                                        setViewerActionType('WATCH_VIDEO');
                                      }}
                                      className={`flex items-center justify-center gap-1.5 p-2 rounded-lg text-xs font-semibold cursor-pointer transition ${
                                        isWatched ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-500 hover:bg-red-500/20'
                                      }`}
                                    >
                                      <Video className={`h-3.5 w-3.5 ${isWatched ? 'text-emerald-400' : 'text-red-500'}`} />
                                      {isWatched ? 'Video Selesai' : 'Mulai Tonton Video'}
                                    </button>

                                    <button
                                      onClick={() => {
                                        setViewerActiveSub(sub);
                                        setViewerActionType('SUBMIT_QUIZ');
                                      }}
                                      className={`flex items-center justify-center gap-1.5 p-2 rounded-lg text-xs font-semibold cursor-pointer transition ${
                                        isQuizzed ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-purple-500/10 text-purple-400 hover:bg-purple-500/20'
                                      }`}
                                    >
                                      <Play className={`h-3.5 w-3.5 ${isQuizzed ? 'text-emerald-450' : 'text-purple-400'}`} />
                                      {isQuizzed ? 'Selesai Quizizz' : 'Kuis Game Quizizz'}
                                    </button>

                                    {(sub.linkSimulasi || sub.linkModel3D) && (
                                      <a
                                        href={sub.linkSimulasi || sub.linkModel3D}
                                        target="_blank"
                                        rel="noreferrer"
                                        onClick={handleCompleteSimulation}
                                        className="flex items-center justify-center gap-1.5 p-2 bg-yellow-500 hover:bg-yellow-400 text-black font-extrabold text-xs rounded-lg transition-colors cursor-pointer"
                                      >
                                        <GraduationCap className="h-3.5 w-3.5" />
                                        {sub.linkSimulasi ? 'Mulai Simulasi' : 'Lihat Model 3D'}
                                        <ExternalLink className="h-2.5 w-2.5" />
                                      </a>
                                    )}

                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Certificate Claim */}
                          <div className="pt-4 border-t border-zinc-900 flex justify-between items-center bg-zinc-900/15 p-3 rounded-xl">
                            <div>
                              <p className="text-xs font-bold text-white uppercase tracking-tight">Klaim Sertifikat Digital Pokok</p>
                              <p className="text-[10px] text-zinc-500">Selesaikan seluruh unit pdf, kuis dan video pendukung di atas.</p>
                            </div>

                            {isCertified ? (
                              <button
                                onClick={() => {
                                  const cObj = certificates.find(c => c.studentId === currentUser.id && c.materialId === mat.id);
                                  if (cObj) onOpenCertificate(cObj);
                                }}
                                className="flex items-center gap-1 bg-zinc-950 hover:bg-zinc-850 p-2 px-4 rounded-lg text-xs font-black uppercase text-yellow-500 border border-yellow-500/30 cursor-pointer"
                              >
                                <Award className="h-4 w-4" /> Buka Cetakan Sertifikat
                              </button>
                            ) : (
                              <button
                                onClick={() => handleClaimCert(mat.id)}
                                disabled={!stat.total}
                                className={`flex items-center gap-1.5 p-2.5 px-5 rounded-lg text-xs font-black uppercase tracking-wider transition cursor-pointer ${
                                  stat.total ? 'bg-yellow-500 hover:bg-yellow-400 text-black shadow-lg' : 'bg-zinc-850 text-zinc-500 pointer-events-none'
                                }`}
                              >
                                <Award className="h-4 w-4" /> Klaim Sertifikat
                              </button>
                            )}
                          </div>

                        </div>
                      )}

                    </div>
                  );
                })}
            </div>
          </div>

        </div>
      )}

      {activeTab === 'HALL_OF_FAME' && (
        <HallOfFame />
      )}

      {activeTab === 'KARIR' && (
        <CareerCenter userRole="SISWA" />
      )}

      {viewerActiveSub && viewerActionType && (
        <ModulViewer
          userId={currentUser.id}
          subMaterial={viewerActiveSub}
          actionType={viewerActionType}
          onComplete={(score) => {
            handleCompleteAction(viewerActiveSub.id, viewerActionType, score);
            setViewerActiveSub(null);
            setViewerActionType(null);
          }}
          onClose={() => {
            setViewerActiveSub(null);
            setViewerActionType(null);
          }}
        />
      )}

    </div>
  );
}
