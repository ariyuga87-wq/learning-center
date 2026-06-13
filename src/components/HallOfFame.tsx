import React, { useState, useEffect } from 'react';
import { TabmusakeDB, getCategoryOfMaterial, calculateCategoryXp } from '../services/db';
import { 
  Trophy, Sparkles, Flame, Play, Tv, Cpu, Award, Zap, 
  Crown, ShieldCheck, ChevronRight, ChevronLeft, GraduationCap, Clock 
} from 'lucide-react';

interface Champion {
  categoryName: string;
  categoryLabel: string;
  fullName: string;
  kelas: string;
  nis: string;
  scoreDisplay: string;
  achievementTitle: string;
  avatarSeed: string;
  badgeName: string;
}

export default function HallOfFame() {
  const [champions, setChampions] = useState<Champion[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isTvMode, setIsTvMode] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState('Juni 2026');

  // Load champions data dynamically from DB gamification state
  useEffect(() => {
    const gamification = TabmusakeDB.getGamification();
    const materials = TabmusakeDB.getMaterials();

    // 1. Top XP
    const sortedByXp = [...gamification].sort((a, b) => b.xp - a.xp);
    const topXpSiswa = sortedByXp[0] || { fullName: 'Budi Raharjo', kelas: 'XI TAB-1', nis: '240501', xp: 450 };

    // 2. Top Quiz Score
    // Sum total quiz scores
    const topQuizSiswa = [...gamification].map(g => {
      let totalScore = 0;
      if (g.quizScores) {
        Object.values(g.quizScores).forEach(sc => {
          totalScore += Number(sc) || 0;
        });
      } else {
        // Fallback for preseeded
        totalScore = g.completedQuizzes.length * 85;
      }
      return { ...g, totalQuizScore: totalScore };
    }).sort((a, b) => b.totalQuizScore - a.totalQuizScore)[0] || { fullName: 'Cantika Septiani', kelas: 'XII TAB-3', nis: '240503', totalQuizScore: 255 };

    // 3. Top Learning Streak
    // Calculated based on completed activities count as a proxy for streak
    const topStreakSiswa = [...gamification].map(g => {
      const activeFactor = g.completedSubMaterials.length + g.completedVideos.length + g.completedQuizzes.length;
      const calculatedStreak = Math.max(5, activeFactor + 2);
      return { ...g, streak: calculatedStreak };
    }).sort((a, b) => b.streak - a.streak)[0] || { fullName: 'Cantika Septiani', kelas: 'XII TAB-3', nis: '240503', streak: 15 };

    // 4. Competency Masters (Hydraulic, Engine, Electrical, Measuring, Powertrain)
    const computeBestForCategory = (catKey: 'HYDRAULIC' | 'ENGINE' | 'ELECTRICAL' | 'MEASURING' | 'POWER_UNDER') => {
      return [...gamification].map(g => {
        const catMap = calculateCategoryXp(g, materials);
        return { ...g, catXp: catMap[catKey] };
      }).sort((a, b) => b.catXp - a.catXp)[0];
    };

    const bestHydraulic = computeBestForCategory('HYDRAULIC') || { fullName: 'Cantika Septiani', kelas: 'XII TAB-3', nis: '240503', catXp: 300 };
    const bestEngine = computeBestForCategory('ENGINE') || { fullName: 'Cantika Septiani', kelas: 'XII TAB-3', nis: '240503', catXp: 400 };
    const bestElectrical = computeBestForCategory('ELECTRICAL') || { fullName: 'Budi Raharjo', kelas: 'XI TAB-1', nis: '240501', catXp: 280 };
    const bestMeasuring = computeBestForCategory('MEASURING') || { fullName: 'Budi Raharjo', kelas: 'XI TAB-1', nis: '240501', catXp: 320 };
    const bestPowerUnder = computeBestForCategory('POWER_UNDER') || { fullName: 'Cantika Septiani', kelas: 'XII TAB-3', nis: '240503', catXp: 260 };

    const generatedChampions: Champion[] = [
      {
        categoryName: 'Top XP Cumulative',
        categoryLabel: '👑 Bintang Utama Akumulasi XP',
        fullName: topXpSiswa.fullName,
        kelas: topXpSiswa.kelas || 'XI TAB-1',
        nis: topXpSiswa.nis || '240501',
        scoreDisplay: `${topXpSiswa.xp} Total XP`,
        achievementTitle: 'Konsistensi Belajar & Eksplorasi Teori Mandiri Teraktif',
        avatarSeed: 'xp',
        badgeName: 'Heavy Equipment Champion'
      },
      {
        categoryName: 'Top Quiz Score',
        categoryLabel: '🎯 Evaluasi Teori Terbaik (Top Quiz Score)',
        fullName: topQuizSiswa.fullName,
        kelas: topQuizSiswa.kelas || 'XII TAB-3',
        nis: topQuizSiswa.nis || '240503',
        scoreDisplay: `${topQuizSiswa.totalQuizScore || 255} Poin Kuis`,
        achievementTitle: 'Penguasaan Uji Teori Quizizz & Akurasi Diagnostik Tertinggi',
        avatarSeed: 'quiz',
        badgeName: 'Troubleshooting Master'
      },
      {
        categoryName: 'Top Learning Streak',
        categoryLabel: '🔥 Ketahanan Belajar Rumah (Top Learning Streak)',
        fullName: topStreakSiswa.fullName,
        kelas: topStreakSiswa.kelas || 'XII TAB-3',
        nis: topStreakSiswa.nis || '240503',
        scoreDisplay: `${topStreakSiswa.streak || 15} Hari Beruntun`,
        achievementTitle: 'Budaya Belajar Mandiri di Rumah & Penggunaan HP Paling Produktif',
        avatarSeed: 'streak',
        badgeName: 'Maintenance Explorer'
      },
      {
        categoryName: 'Top Hydraulic Expert',
        categoryLabel: '💧 Top Hydraulic Expert',
        fullName: bestHydraulic.fullName,
        kelas: bestHydraulic.kelas || 'XII TAB-3',
        nis: bestHydraulic.nis || '240503',
        scoreDisplay: `${bestHydraulic.catXp || 300} Hydraulic XP`,
        achievementTitle: 'Spesialis Katup Sistem Kontrol Aliran Oli & Aktuator Hidrolik',
        avatarSeed: 'hyd',
        badgeName: 'Hydraulic Specialist'
      },
      {
        categoryName: 'Top Engine Expert',
        categoryLabel: '⚙️ Top Engine Expert',
        fullName: bestEngine.fullName,
        kelas: bestEngine.kelas || 'XII TAB-3',
        nis: bestEngine.nis || '240503',
        scoreDisplay: `${bestEngine.catXp || 400} Engine XP`,
        achievementTitle: 'Ahli Komponen Internal & Sistem Suplai Bahan Bakar Diesel Engine Common Rail',
        avatarSeed: 'eng',
        badgeName: 'Engine Specialist'
      },
      {
        categoryName: 'Top Electrical Expert',
        categoryLabel: '⚡ Top Electrical Expert',
        fullName: bestElectrical.fullName,
        kelas: bestElectrical.kelas || 'XI TAB-1',
        nis: bestElectrical.nis || '240501',
        scoreDisplay: `${bestElectrical.catXp || 280} Electrical XP`,
        achievementTitle: 'Master Diagnosis Sirkuit Pengisian Baterai, Starting, & Wiring Harness',
        avatarSeed: 'ele',
        badgeName: 'Electrical Expert'
      },
      {
        categoryName: 'Top Measuring Expert',
        categoryLabel: '📐 Top Measuring Expert',
        fullName: bestMeasuring.fullName,
        kelas: bestMeasuring.kelas || 'XI TAB-1',
        nis: bestMeasuring.nis || '240501',
        scoreDisplay: `${bestMeasuring.catXp || 320} Measuring XP`,
        achievementTitle: 'Pakar Kalibrasi Micrometer, Jangka Sorong, Dial Indicator & Bore Gauge',
        avatarSeed: 'meas',
        badgeName: 'Rookie Mechanic'
      },
      {
        categoryName: 'Top Powertrain & Undercarriage Expert',
        categoryLabel: '🚜 Top Powertrain & Undercarriage Expert',
        fullName: bestPowerUnder.fullName,
        kelas: bestPowerUnder.kelas || 'XII TAB-3',
        nis: bestPowerUnder.nis || '240503',
        scoreDisplay: `${bestPowerUnder.catXp || 260} Powertrain XP`,
        achievementTitle: 'Analisis Keausan Rantai crawler track sasis, Final Drive, & Torqflow Transmission',
        avatarSeed: 'power',
        badgeName: 'Operator Ready'
      }
    ];

    setChampions(generatedChampions);
  }, []);

  // TV Slideshow effect
  useEffect(() => {
    if (!isTvMode || champions.length === 0) return;

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % champions.length);
    }, 6000);

    return () => clearInterval(timer);
  }, [isTvMode, champions.length]);

  if (champions.length === 0) return null;

  const currentChamp = champions[activeIndex];

  return (
    <div className="bg-zinc-950 border border-zinc-805 rounded-2xl p-5 md:p-8 space-y-8 relative overflow-hidden" id="hall-of-fame-display-screen">
      
      {/* Background radial gold glow */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-gradient-to-bl from-amber-500/5 to-transparent pointer-events-none rounded-full blur-3xl"></div>
      
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-850 pb-5 z-10 relative">
        <div className="space-y-1.5 text-left">
          <div className="flex items-center gap-2">
            <span className="p-1 px-2.5 bg-yellow-500 text-black text-[10px] font-black rounded uppercase tracking-wider">PRESTASI BULANAN</span>
            <Crown className="h-4 w-4 text-yellow-500 animate-pulse" />
          </div>
          <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight">Hall of Fame Taruna TAB</h2>
          <p className="text-xs text-zinc-400">Apresiasi khusus siswa berprestasi tinggi dalam literasi rumah, pemulihan screen time produktif, dan penguasaan sub-kompetensi.</p>
        </div>

        {/* Action Controls for Casting and Selection */}
        <div className="flex flex-wrap items-center gap-2.5">
          <select 
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-xs text-white font-bold outline-none cursor-pointer focus:border-yellow-500"
          >
            <option value="Juni 2026">Juni 2026 (Aktif)</option>
            <option value="Mei 2026">Mei 2026</option>
            <option value="April 2026">April 2026</option>
          </select>

          <button
            onClick={() => setIsTvMode(!isTvMode)}
            className={`flex items-center gap-1.5 p-2 px-4 rounded-lg text-xs font-black uppercase tracking-wider transition cursor-pointer ${
              isTvMode 
                ? 'bg-yellow-500 text-black shadow-md font-bold' 
                : 'bg-zinc-900 text-zinc-300 hover:text-white border border-zinc-800'
            }`}
          >
            <Tv className="h-4 w-4" />
            {isTvMode ? '📺 Mode TV Aktif (Autoplay)' : '📺 Aktifkan Cast Mode TV'}
          </button>
        </div>
      </div>

      {/* Main Champion Showcase Shield Area - High visibility for Cast / workshop TV screens */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-zinc-900/20 border border-zinc-850 p-6 md:p-8 rounded-2xl relative">
        
        {/* Left Side: Avatar and giant badge of achievement */}
        <div className="lg:col-span-4 flex flex-col items-center justify-center text-center space-y-4">
          <div className="relative">
            {/* Rotating golden outer ring */}
            <div className={`absolute -inset-4 rounded-full border-2 border-dashed border-yellow-500/30 -z-0 ${isTvMode ? 'animate-spin-slow' : ''}`}></div>
            <div className="absolute -inset-2 rounded-full bg-gradient-to-b from-yellow-500/10 to-transparent blur-md -z-10"></div>
            
            {/* Avatar inside industrial badge shape */}
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-3xl border-4 border-yellow-500 bg-zinc-950 flex items-center justify-center relative shadow-2xl overflow-hidden z-10">
              <span className="font-extrabold text-white text-5xl uppercase tracking-tighter col-span-1 drop-shadow-md select-none">
                {currentChamp.fullName.substring(0, 2)}
              </span>
              {/* Bottom crown shield */}
              <div className="absolute bottom-0 inset-x-0 bg-yellow-500 text-black font-black text-[11px] p-1 uppercase tracking-widest leading-none text-center">
                CHAMPION
              </div>
            </div>
          </div>

          <div className="pt-2 z-10">
            <p className="text-[11px] text-yellow-500 font-mono tracking-widest uppercase font-extrabold">{currentChamp.badgeName}</p>
            <p className="text-[10px] text-zinc-500">Kategori: {currentChamp.categoryName}</p>
          </div>
        </div>

        {/* Right Side: Major Title, detailed accomplishments */}
        <div className="lg:col-span-8 text-left space-y-5">
          <div className="space-y-1">
            <h3 className="text-sm md:text-base font-black uppercase text-yellow-500 tracking-wider flex items-center gap-1.5 animate-pulse">
              <Trophy className="h-4.5 w-4.5 text-yellow-500" />
              {currentChamp.categoryLabel}
            </h3>
            <h2 className="text-2xl md:text-4xl font-extrabold text-white tracking-tight uppercase leading-none mt-2">
              {currentChamp.fullName}
            </h2>
            <div className="flex items-center gap-3 pt-1 text-sm text-zinc-400 font-semibold">
              <span className="bg-zinc-900 border border-zinc-800 p-1 px-2.5 rounded text-white text-xs">{currentChamp.kelas}</span>
              <span>NIS: <strong className="text-zinc-300 font-mono">{currentChamp.nis}</strong></span>
              <span className="text-yellow-500">•</span>
              <span className="text-yellow-500 font-mono tracking-wide font-black uppercase">{currentChamp.scoreDisplay}</span>
            </div>
          </div>

          {/* Golden Badge and Description */}
          <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-4 md:p-5 space-y-3 relative overflow-hidden">
            <Crown className="absolute right-3 top-3 h-16 w-16 text-yellow-500/5 -z-0" />
            <h4 className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-1.5 z-10 relative">
              <Award className="h-4 w-4 text-emerald-400" />
              Prestasi Kehormatan Jurusan
            </h4>
            <p className="text-xs md:text-sm text-zinc-350 leading-relaxed font-medium mt-1 z-10 relative">
              "{currentChamp.achievementTitle}. Menunjukkan dedikasi melampaui jam bengkel praktek standar untuk mengasah kompetensi mandiri di rumah."
            </p>
          </div>

          {/* Verification note */}
          <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-mono">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            Terverifikasi oleh SOP Pembimbing: Ari Yuga Aswara, M.Pd
          </div>
        </div>
      </div>

      {/* Slide Navigation Dots / Interactive selection */}
      <div className="flex flex-wrap items-center justify-between gap-4 z-10 relative border-t border-zinc-900 pt-4">
        {/* Previous and Next buttons */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveIndex((prev) => (prev === 0 ? champions.length - 1 : prev - 1))}
            className="p-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-white rounded-lg transition cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-xs font-mono text-zinc-500 px-2">
            {activeIndex + 1} / {champions.length} Kategori
          </span>
          <button
            onClick={() => setActiveIndex((prev) => (prev + 1) % champions.length)}
            className="p-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-white rounded-lg transition cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Carousel indicators */}
        <div className="flex gap-1.5">
          {champions.map((_, idx) => (
            <button
              key={idx}
              onClick={() => {
                setActiveIndex(idx);
                setIsTvMode(false); // pause on click
              }}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                activeIndex === idx ? 'w-5 bg-yellow-500' : 'w-2 bg-zinc-850 hover:bg-zinc-700'
              }`}
              title={champions[idx].categoryName}
            />
          ))}
        </div>

        {/* Playback rate hint */}
        {isTvMode && (
          <div className="text-[10px] text-yellow-500 font-mono flex items-center gap-1.5 animate-pulse">
            <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full"></span>
            TV Casting ticker active (Akan bergeser tiap 6 detik)
          </div>
        )}
      </div>

    </div>
  );
}
