import React, { useState, useEffect } from 'react';
import { TabmusakeDB, StudentGamification } from '../services/db';
import { UserAccount, Material, SubMaterial } from '../types';
import { BookOpen, GraduationCap, Trophy, BarChart3, Plus, Trash2, Edit, ExternalLink, Printer, CheckCircle, Video, FileText, Play, Briefcase, ShieldCheck, AlertTriangle } from 'lucide-react';
import { INITIAL_BADGES } from '../data/courses';
import CareerCenter from './CareerCenter';
import SheetsSyncWidget from './SheetsSyncWidget';

export default function GuruPanel({
  currentUser,
  onOpenPassport
}: {
  currentUser: UserAccount;
  onOpenPassport: (passport: any) => void;
}) {
  const [materials, setMaterials] = useState<Material[]>(TabmusakeDB.getMaterials());
  const [gamification, setGamification] = useState<StudentGamification[]>(TabmusakeDB.getGamification());
  const [activeTab, setActiveTab] = useState<'SYLLABUS' | 'PROGRESS' | 'LEADERBOARD' | 'KARIR' | 'AUDIT'>('SYLLABUS');
  const [submissions, setSubmissions] = useState(TabmusakeDB.getQuizizzSubmissions());
  const [auditNotes, setAuditNotes] = useState<Record<string, string>>({});

  useEffect(() => {
    const unsub = TabmusakeDB.subscribeDataChange(() => {
      setMaterials(TabmusakeDB.getMaterials());
      setGamification(TabmusakeDB.getGamification());
      setSubmissions(TabmusakeDB.getQuizizzSubmissions());
    });
    return unsub;
  }, []);

  // Modal builder state for subMaterials
  const [showAddSubModal, setShowAddSubModal] = useState(false);
  const [selectedParentId, setSelectedParentId] = useState('');
  const [subTitle, setSubTitle] = useState('');
  const [subDesc, setSubDesc] = useState('');
  const [mediaPdf, setMediaPdf] = useState('');
  const [mediaVideo, setMediaVideo] = useState('');
  const [mediaQuiz, setMediaQuiz] = useState('');
  const [mediaJobsheet, setMediaJobsheet] = useState('');
  const [mediaSimulasi, setMediaSimulasi] = useState('');
  const [media3d, setMedia3d] = useState('');
  const [rewardXp, setRewardXp] = useState(40);

  // Modal editor state for subMaterials
  const [showEditSubModal, setShowEditSubModal] = useState(false);
  const [selectedSubId, setSelectedSubId] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPdf, setEditPdf] = useState('');
  const [editVideo, setEditVideo] = useState('');
  const [editQuiz, setEditQuiz] = useState('');
  const [editJobsheet, setEditJobsheet] = useState('');
  const [editSimulasi, setEditSimulasi] = useState('');
  const [edit3d, setEdit3d] = useState('');
  const [editXp, setEditXp] = useState(40);

  // Print report state
  const [printStudentId, setPrintStudentId] = useState<string | null>(null);

  const triggerEditSubModal = (parentId: string, sub: SubMaterial) => {
    setSelectedParentId(parentId);
    setSelectedSubId(sub.id);
    setEditTitle(sub.title);
    setEditDesc(sub.description || '');
    setEditPdf(sub.linkPdf || '');
    setEditVideo(sub.linkVideo || '');
    setEditQuiz(sub.linkQuizizz || '');
    setEditJobsheet(sub.linkJobsheet || '');
    setEditSimulasi(sub.linkSimulasi || '');
    setEdit3d(sub.linkModel3D || '');
    setEditXp(sub.xpReward || 40);
    setShowEditSubModal(true);
  };

  const handleEditSub = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedParentId || !selectedSubId || !editTitle) return;

    const updated = materials.map(m => {
      if (m.id === selectedParentId) {
        return {
          ...m,
          subMaterials: m.subMaterials.map(sm => {
            if (sm.id === selectedSubId) {
              return {
                ...sm,
                title: editTitle,
                description: editDesc,
                linkPdf: editPdf || undefined,
                linkVideo: editVideo || undefined,
                linkQuizizz: editQuiz || undefined,
                linkJobsheet: editJobsheet || undefined,
                linkSimulasi: editSimulasi || undefined,
                linkModel3D: edit3d || undefined,
                xpReward: Number(editXp) || 40
              };
            }
            return sm;
          })
        };
      }
      return m;
    });

    TabmusakeDB.saveMaterials(updated);
    setMaterials(updated);
    setShowEditSubModal(false);
  };

  const handleAddSub = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedParentId || !subTitle) return;

    const newSub: SubMaterial = {
      id: `sub_${Date.now()}`,
      title: subTitle,
      description: subDesc,
      linkPdf: mediaPdf || undefined,
      linkVideo: mediaVideo || undefined,
      linkQuizizz: mediaQuiz || undefined,
      linkJobsheet: mediaJobsheet || undefined,
      linkSimulasi: mediaSimulasi || undefined,
      linkModel3D: media3d || undefined,
      xpReward: Number(rewardXp) || 40
    };

    const updated = materials.map(m => {
      if (m.id === selectedParentId) {
        return {
          ...m,
          subMaterials: [...m.subMaterials, newSub]
        };
      }
      return m;
    });

    TabmusakeDB.saveMaterials(updated);
    setMaterials(updated);

    // Clear and close
    setSubTitle('');
    setSubDesc('');
    setMediaPdf('');
    setMediaVideo('');
    setMediaQuiz('');
    setMediaJobsheet('');
    setMediaSimulasi('');
    setMedia3d('');
    setRewardXp(40);
    setShowAddSubModal(false);
  };

  const handleDeleteSub = (parentId: string, subId: string) => {
    if (confirm('Hapus sub-materi ini?')) {
      const updated = materials.map(m => {
        if (m.id === parentId) {
          return {
            ...m,
            subMaterials: m.subMaterials.filter(sm => sm.id !== subId)
          };
        }
        return m;
      });

      TabmusakeDB.saveMaterials(updated);
      setMaterials(updated);
    }
  };

  const triggerAddSubModal = (parentId: string) => {
    setSelectedParentId(parentId);
    setShowAddSubModal(true);
  };

  // Sort leaderboards
  const schoolLeaderboard = [...gamification].sort((a, b) => b.xp - a.xp);

  // Print function
  const handlePrintReport = (studentId: string) => {
    const passportObj = TabmusakeDB.getStudentPassport(studentId);
    if (passportObj) {
      onOpenPassport(passportObj);
    }
  };

  return (
    <div className="space-y-8" id="guru-dashboard-module">
      
      {/* Welcome Banner */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-yellow-500 text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
            <GraduationCap className="h-4 w-4" />
            Instructor Portal
          </div>
          <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight">Portal Pengajar & Konsul Akademik</h2>
          <p className="text-xs md:text-sm text-zinc-400">Selamat datang, Rekan Pengamat <strong className="text-white">{currentUser.fullName}</strong>. Pantau kesiapan teknis, perbaharui silabus, dan cetak transkrip laporan.</p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-zinc-900 border border-zinc-850 rounded-lg p-1 flex-wrap gap-1">
          <button
            onClick={() => setActiveTab('SYLLABUS')}
            className={`flex items-center gap-1.5 p-1.5 px-3 rounded text-xs font-bold transition cursor-pointer ${activeTab === 'SYLLABUS' ? 'bg-yellow-500 text-black' : 'text-zinc-400 hover:text-white'}`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Kelola Silabus
          </button>
          <button
            onClick={() => setActiveTab('PROGRESS')}
            className={`flex items-center gap-1.5 p-1.5 px-3 rounded text-xs font-bold transition cursor-pointer ${activeTab === 'PROGRESS' ? 'bg-yellow-500 text-black' : 'text-zinc-400 hover:text-white'}`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Log Belajar Siswa
          </button>
          <button
            onClick={() => setActiveTab('LEADERBOARD')}
            className={`flex items-center gap-1.5 p-1.5 px-3 rounded text-xs font-bold transition cursor-pointer ${activeTab === 'LEADERBOARD' ? 'bg-yellow-500 text-black' : 'text-zinc-400 hover:text-white'}`}
          >
            <Trophy className="h-3.5 w-3.5" />
            Leaderboard
          </button>
          <button
            onClick={() => setActiveTab('KARIR')}
            className={`flex items-center gap-1.5 p-1.5 px-3 rounded text-xs font-bold transition cursor-pointer ${activeTab === 'KARIR' ? 'bg-yellow-500 text-black' : 'text-zinc-400 hover:text-white'}`}
          >
            <Briefcase className="h-3.5 w-3.5" />
            Kelola Karir & CV
          </button>
          <button
            onClick={() => setActiveTab('AUDIT')}
            className={`flex items-center gap-1.5 p-1.5 px-3 rounded text-xs font-bold transition cursor-pointer ${activeTab === 'AUDIT' ? 'bg-yellow-500 text-black' : 'text-zinc-400 hover:text-white'}`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Audit Skor Quizizz
            {submissions.filter(s => s.status === 'PENDING').length > 0 && (
              <span className="bg-rose-500 text-white text-[9px] px-1 rounded-full animate-pulse ml-0.5 font-mono font-bold">
                {submissions.filter(s => s.status === 'PENDING').length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Cloud Google Sheets Synchronization Control Hub */}
      <SheetsSyncWidget />

      {/* CONTENT TAB: SYLLABUS EDITORS */}
      {activeTab === 'SYLLABUS' && (
        <div className="space-y-6">
          <div className="border-b border-zinc-850 pb-2">
            <h3 className="text-lg font-bold text-white uppercase tracking-tight">Katalog Pembelajaran & Tautan Eksternal</h3>
            <p className="text-xs text-zinc-400">Guru tidak mengupload file. Atur file materi pokok, link Quizizz, video Youtube, simulasi, dan model 3D alat-alat berat di bawah.</p>
          </div>

          <div className="space-y-6">
            {materials.map(mat => (
              <div key={mat.id} className="bg-zinc-950 border border-zinc-850 rounded-xl overflow-hidden shadow-md">
                
                {/* Module Category Title Bar */}
                <div className="bg-zinc-900 p-4 border-b border-zinc-850 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-black tracking-widest text-yellow-500 uppercase">{mat.category} | {mat.groupName}</span>
                    <h4 className="text-base font-extrabold text-white tracking-tight">{mat.title}</h4>
                  </div>
                  <button
                    onClick={() => triggerAddSubModal(mat.id)}
                    className="flex items-center gap-1 bg-yellow-500 hover:bg-yellow-400 text-black py-1.5 px-3.5 rounded-lg text-xs font-bold transition cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah Sub Materi
                  </button>
                </div>

                {/* Sub Materials Table */}
                <div className="p-4 bg-zinc-950">
                  {mat.subMaterials.length > 0 ? (
                    <div className="space-y-3.5">
                      {mat.subMaterials.map(sub => (
                        <div key={sub.id} className="bg-zinc-900 border border-zinc-850 rounded-xl p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4 group">
                          
                          {/* Unit description block */}
                          <div className="space-y-1 md:max-w-md">
                            <h5 className="font-extrabold text-zinc-200 text-sm">{sub.title}</h5>
                            <p className="text-xs text-zinc-400 leading-snug">{sub.description}</p>
                            
                            {/* Visual Icons bar showing configured resources */}
                            <div className="flex flex-wrap gap-2 pt-1.5">
                              {sub.linkPdf && <span className="flex items-center gap-1 p-0.5 px-2 bg-zinc-950 border border-zinc-800 rounded font-mono text-[9px] font-bold text-zinc-400 uppercase tracking-widest"><FileText className="h-3 w-3 text-yellow-500" /> PDF</span>}
                              {sub.linkVideo && <span className="flex items-center gap-1 p-0.5 px-2 bg-zinc-950 border border-zinc-800 rounded font-mono text-[9px] font-bold text-zinc-400 uppercase tracking-widest"><Video className="h-3 w-3 text-red-500" /> Video</span>}
                              {sub.linkQuizizz && <span className="flex items-center gap-1 p-0.5 px-2 bg-zinc-950 border border-zinc-800 rounded font-mono text-[9px] font-bold text-zinc-400 uppercase tracking-widest"><Play className="h-3 w-3 text-purple-400" /> Quiz</span>}
                              {sub.linkSimulasi && <span className="flex items-center gap-1 p-0.5 px-2 bg-zinc-950 border border-zinc-800 rounded font-mono text-[9px] font-bold text-zinc-400 uppercase tracking-widest"><GraduationCap className="h-3 w-3 text-yellow-500" /> Simulasi</span>}
                              {sub.linkModel3D && <span className="flex items-center gap-1 p-0.5 px-2 bg-zinc-950 border border-zinc-800 rounded font-mono text-[9px] font-bold text-zinc-400 uppercase tracking-widest"><GraduationCap className="h-3 w-3 text-emerald-400" /> 3D</span>}
                              <span className="p-0.5 px-2 bg-yellow-500/10 border border-yellow-500/20 rounded font-mono text-[9px] font-black text-yellow-500 uppercase tracking-wider">+{sub.xpReward} XP</span>
                            </div>
                          </div>

                          {/* Options to delete submaterial */}
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => triggerEditSubModal(mat.id, sub)}
                              className="p-2 border border-zinc-800 text-zinc-400 hover:text-yellow-500 hover:bg-zinc-850 rounded-lg transition cursor-pointer"
                              title="Edit Tautan Sub-Materi"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteSub(mat.id, sub.id)}
                              className="p-2 border border-zinc-805 text-zinc-400 hover:text-red-500 hover:bg-zinc-850 rounded-lg transition cursor-pointer"
                              title="Hapus Sub Materi"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <p className="text-xs text-zinc-500 italic">Belum ada rincian sub-materi. Silakan klik tombol hijau untuk mendaftarkan unit sub materi pertama.</p>
                    </div>
                  )}
                </div>

              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONTENT TAB: STUDENT PROGRESS */}
      {activeTab === 'PROGRESS' && (
        <div className="space-y-6">
          <div className="border-b border-zinc-850 pb-2">
            <h3 className="text-lg font-bold text-white uppercase tracking-tight">Catatan Statistik Progress Belajar Siswa</h3>
            <p className="text-xs text-zinc-400">Tabel monitoring tingkat kemajuan, penyelesaian unit, total akumulasi XP, lencana, dan pencetakan transkrip kerja.</p>
          </div>

          <div className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden shadow-inner">
            <table className="w-full text-left text-xs md:text-sm">
              <thead>
                <tr className="bg-zinc-900 border-b border-zinc-850 text-zinc-400 font-bold uppercase tracking-wider text-[10px] md:text-xs">
                  <th className="p-4">Identitas Siswa</th>
                  <th className="p-4">NIS</th>
                  <th className="p-4 text-center">Akumulasi XP</th>
                  <th className="p-4 text-center">Modul Selesai</th>
                  <th className="p-4">Lencana Diperoleh (Badges)</th>
                  <th className="p-4 text-center">Laporan Kerja (Report)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 text-white">
                {gamification.map(student => (
                  <tr key={student.userId} className="hover:bg-zinc-900/30">
                    <td className="p-4">
                      <div className="font-extrabold text-white leading-none mb-1">{student.fullName}</div>
                      <span className="text-[10px] text-zinc-500">Kelas: {student.kelas}</span>
                    </td>
                    <td className="p-4 font-mono text-zinc-400 font-bold">{student.nis}</td>
                    <td className="p-4 text-center">
                      <span className="p-1 px-2.5 bg-yellow-500 text-black text-xs font-black rounded-lg font-mono">
                        {student.xp} XP
                      </span>
                    </td>
                    <td className="p-4 text-center font-mono font-bold text-emerald-400">
                      {student.completedSubMaterials.length} Topik
                    </td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1">
                        {student.unlockedBadgeIds.map(bId => {
                          const bObj = INITIAL_BADGES.find(b => b.id === bId);
                          return (
                            <span key={bId} className="text-[9px] uppercase font-bold bg-zinc-900 border border-zinc-800 p-1 px-2 rounded-md font-mono text-amber-500">
                              {bObj ? bObj.title : bId}
                            </span>
                          );
                        })}
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => handlePrintReport(student.userId)}
                        className="inline-flex items-center gap-1.5 p-1.5 px-3 bg-yellow-500 text-black font-extrabold text-xs uppercase tracking-wider rounded-lg transition cursor-pointer hover:bg-yellow-400"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        Cetak Laporan
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CONTENT TAB: LEADERBOARD */}
      {activeTab === 'LEADERBOARD' && (
        <div className="space-y-6">
          <div className="border-b border-zinc-850 pb-2">
            <h3 className="text-lg font-bold text-white uppercase tracking-tight">Leaderboard Kompetensi Sekolah</h3>
            <p className="text-xs text-zinc-400">Peringkat siswa tergiat berdasarkan perolehan XP sirkuit pembelajaran Teknik Alat Berat TABMUSAKE.</p>
          </div>

          <div className="bg-zinc-950 border border-zinc-855 rounded-xl p-6 max-w-xl mx-auto space-y-4">
            
            <div className="text-center pb-4 border-b border-zinc-900">
              <span className="p-1 px-3 bg-yellow-500/10 border border-yellow-500/25 rounded-full font-black text-yellow-500 uppercase tracking-widest text-[9px]">DIKMEN_SMK_VERIFIED</span>
              <p className="text-xs text-zinc-400 mt-2 font-mono">STANDAR KOMPETENSI KOMATSU ACADEMY</p>
            </div>

            <div className="space-y-2.5">
              {schoolLeaderboard.map((student, rank) => (
                <div 
                  key={student.userId} 
                  className={`flex items-center justify-between p-3.5 rounded-xl border ${
                    rank === 0 ? 'bg-amber-500/10 border-amber-500/30 text-white' :
                    rank === 1 ? 'bg-zinc-800/40 border-zinc-700/30' :
                    rank === 2 ? 'bg-yellow-900/10 border-yellow-800/20' : 'bg-zinc-900/20 border-zinc-850'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-7 h-7 flex items-center justify-center rounded-full font-mono font-black text-xs ${
                      rank === 0 ? 'bg-amber-500 text-black' :
                      rank === 1 ? 'bg-zinc-400 text-black' :
                      rank === 2 ? 'bg-yellow-700 text-white' : 'bg-zinc-850 text-zinc-400'
                    }`}>
                      {rank + 1}
                    </span>
                    <div>
                      <h4 className="font-extrabold text-sm text-white tracking-tight">{student.fullName}</h4>
                      <p className="text-[10px] text-zinc-500">{student.kelas} | NIS {student.nis}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-mono font-black text-yellow-500 text-sm">{student.xp} XP</span>
                    <p className="text-[9px] text-zinc-400 uppercase tracking-wider font-semibold mt-0.5">{student.completedSubMaterials.length} unit passed</p>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      )}

      {/* CONTENT TAB: INTERVIEW PREPS & LAMARAN CV CV ATS */}
      {activeTab === 'KARIR' && (
        <CareerCenter userRole="GURU" />
      )}

      {/* CONTENT TAB: QUIZIZZ SCORE AUDIT QUEUE AND HONESTY ENFORCER */}
      {activeTab === 'AUDIT' && (
        <div className="space-y-6">
          <div className="bg-zinc-900 border border-zinc-850 rounded-xl p-5 md:p-6 text-left">
            <h3 className="font-black text-white uppercase tracking-tight text-base flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-yellow-500" />
              Sirkuit Audit & Konsistensi Kejujuran (Quizizz Audits)
            </h3>
            <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
              Sebagai Guru Mitra Industri, Anda memiliki wewenang penuh untuk memverifikasi kesesuaian nilai kuis yang diupload siswa dengan bukti foto tangkapan layar (screenshot) asli dari aplikasi Quizizz.
            </p>

            {/* Micro Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              <div className="bg-zinc-950 border border-zinc-850 p-4 rounded-xl">
                <span className="text-[10px] uppercase font-mono font-bold text-zinc-500">Menunggu Verifikasi</span>
                <p className="text-2xl font-black text-purple-400 font-mono mt-1">
                  {submissions.filter(s => s.status === 'PENDING').length} <span className="text-xs text-zinc-500">Unit</span>
                </p>
              </div>
              <div className="bg-zinc-950 border border-zinc-850 p-4 rounded-xl">
                <span className="text-[10px] uppercase font-mono font-bold text-zinc-500">Skor Disetujui (Lulus)</span>
                <p className="text-2xl font-black text-emerald-400 font-mono mt-1">
                  {submissions.filter(s => s.status === 'APPROVED').length} <span className="text-xs text-zinc-500">Unit</span>
                </p>
              </div>
              <div className="bg-zinc-950 border border-zinc-850 p-4 rounded-xl">
                <span className="text-[10px] uppercase font-mono font-bold text-zinc-500">Ditolak / Diskualifikasi</span>
                <p className="text-2xl font-black text-rose-400 font-mono mt-1">
                  {submissions.filter(s => s.status === 'REJECTED').length} <span className="text-xs text-zinc-500">Unit</span>
                </p>
              </div>
              <div className="bg-zinc-950 border border-zinc-850 p-4 rounded-xl">
                <span className="text-[10px] uppercase font-mono font-bold text-zinc-500">Rasio Integritas Guru</span>
                <p className="text-2xl font-black text-yellow-500 font-mono mt-1">
                  {submissions.length > 0 
                    ? `${Math.round((submissions.filter(s => s.status === 'APPROVED').length / submissions.length) * 100)}%` 
                    : '100%'}
                </p>
              </div>
            </div>
          </div>

          {/* Submissions List Queue */}
          <div className="bg-zinc-900 border border-zinc-850 rounded-xl overflow-hidden text-left">
            <div className="p-4 bg-zinc-950 border-b border-zinc-850 flex items-center justify-between">
              <h4 className="text-xs uppercase font-extrabold tracking-wider text-zinc-400">Daftar Antrean Audit Quizizz Paspor</h4>
              <span className="text-[10px] font-mono text-zinc-500">Total Pengisian: {submissions.length}</span>
            </div>

            {submissions.length === 0 ? (
              <div className="p-8 text-center bg-zinc-900">
                <AlertTriangle className="h-8 w-8 text-zinc-650 mx-auto mb-2.5" />
                <p className="text-xs text-zinc-500 font-semibold uppercase leading-normal">Belum ada pengisian nilai Quizizz dari siswa.</p>
              </div>
            ) : (
              <div className="divide-y divide-zinc-850">
                {submissions.map((sub) => {
                  const statusColors = {
                    PENDING: 'bg-purple-950/40 text-purple-400 border-purple-900/50',
                    APPROVED: 'bg-emerald-950/40 text-emerald-400 border-emerald-900/50',
                    REJECTED: 'bg-rose-950/40 text-rose-400 border-rose-900/50'
                  };

                  return (
                    <div key={sub.id} className="p-5 md:p-6 space-y-4 hover:bg-zinc-850/20 transition duration-150">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        {/* Taruna and Lesson info */}
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-white text-sm tracking-tight">{sub.studentName}</span>
                            <span className="text-[10px] bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded font-mono uppercase font-bold tracking-wider">
                              {sub.studentClass}
                            </span>
                            <span className="text-[10px] text-zinc-500 font-mono">NIS {sub.studentNis}</span>
                          </div>
                          <p className="text-xs text-yellow-500 font-bold mt-1 uppercase tracking-wide">
                            Unit Kuis: {sub.subMaterialTitle}
                          </p>
                          <span className="text-[10px] text-zinc-500 mt-1 block">Diajukan pada: {sub.submittedAt}</span>
                        </div>

                        {/* Status tag and claimed accuracy */}
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <span className="text-[9px] uppercase font-mono text-zinc-500 block font-bold">Skor Akurasi</span>
                            <span className="text-lg font-mono font-black text-yellow-400">{sub.score}%</span>
                          </div>
                          <div className={`px-2.5 py-1 text-[10px] uppercase font-black tracking-widest rounded-md border font-mono ${statusColors[sub.status]}`}>
                            {sub.status}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 pt-1.5">
                        {/* Column 1: Proof Screenshot */}
                        <div className="bg-zinc-950 border border-zinc-850 p-3 rounded-lg flex flex-col justify-between">
                          <div>
                            <span className="text-[9px] uppercase font-mono font-bold text-zinc-500 block mb-2">Tangkapan Layar Bukti</span>
                            {sub.uploadedScreenshot ? (
                              <div className="relative border border-zinc-850 rounded overflow-hidden h-28 group cursor-pointer bg-zinc-900 flex items-center justify-center">
                                <img 
                                  src={sub.uploadedScreenshot} 
                                  alt="Screenshot Evidence" 
                                  className="w-full h-full object-contain transition group-hover:scale-105" 
                                />
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-[10px] font-bold text-white uppercase tracking-wider">
                                  Buka Foto Penuh
                                </div>
                              </div>
                            ) : (
                              <div className="h-28 border border-zinc-850 border-dashed rounded flex flex-col items-center justify-center bg-zinc-900/40 text-zinc-600">
                                <FileText className="h-6 w-6 mb-1" />
                                <span className="text-[10px]">Tangkapan layar kosong</span>
                              </div>
                            )}
                          </div>
                          <div className="mt-2 text-[9px] text-zinc-500 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full"></span> 
                            {sub.pledgeChecked ? 'Pakta Integritas Terverifikasi' : 'Tanpa Pakta Integritas'}
                          </div>
                        </div>

                        {/* Column 2: Audit Form / Decision */}
                        <div className="lg:col-span-2 bg-zinc-950 border border-zinc-850 p-4 rounded-lg flex flex-col justify-between space-y-4">
                          <div>
                            <span className="text-[9px] uppercase font-mono font-bold text-zinc-500 block mb-1.5">Aksi Penilai & Catatan Lapangan</span>
                            {sub.status === 'PENDING' ? (
                              <div className="space-y-3">
                                <input
                                  type="text"
                                  placeholder="Tulis alasan kelolosan atau penolakan sasis (Contoh: Bukti akurat/Tidak sesuai)"
                                  value={auditNotes[sub.id] || ''}
                                  onChange={(e) => setAuditNotes({ ...auditNotes, [sub.id]: e.target.value })}
                                  className="w-full bg-zinc-900 border border-zinc-800 text-xs rounded-lg p-2.5 text-zinc-300 focus:outline-none focus:border-yellow-500"
                                />
                                <div className="flex flex-wrap gap-2 pt-1">
                                  <button
                                    onClick={() => {
                                      const res = TabmusakeDB.reviewQuizizzSubmission(sub.id, 'APPROVED', auditNotes[sub.id] || 'Bukti akurat, nilai terverifikasi.', currentUser.fullName);
                                      if (res.success) {
                                        setSubmissions(TabmusakeDB.getQuizizzSubmissions());
                                        setGamification(TabmusakeDB.getGamification());
                                      }
                                    }}
                                    className="flex-1 min-w-[120px] p-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[10px] uppercase rounded-lg tracking-wider transition cursor-pointer text-center"
                                  >
                                    Setujui & Luluskan
                                  </button>
                                  <button
                                    onClick={() => {
                                      const res = TabmusakeDB.reviewQuizizzSubmission(sub.id, 'REJECTED', auditNotes[sub.id] || 'Skor ditolak: bukti tangkapan layar tidak valid.', currentUser.fullName);
                                      if (res.success) {
                                        setSubmissions(TabmusakeDB.getQuizizzSubmissions());
                                        setGamification(TabmusakeDB.getGamification());
                                      }
                                    }}
                                    className="flex-1 min-w-[120px] p-2 bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-[10px] uppercase rounded-lg tracking-wider transition cursor-pointer text-center"
                                  >
                                    Tolak Pencapaian
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-1.5 text-xs text-zinc-300 leading-relaxed font-semibold">
                                <div className="flex justify-between border-b border-zinc-800/80 pb-1 mb-1">
                                  <span className="text-zinc-500 text-[10px] uppercase">Evaluator Auditor:</span>
                                  <span className="text-zinc-400 font-mono text-[10px]">{sub.reviewedBy || 'Sistem Otomatis'}</span>
                                </div>
                                <p className="italic text-zinc-400 bg-zinc-900 p-2.5 rounded border border-zinc-850">
                                  "{sub.notes || 'Tidak ada catatan.'}"
                                </p>
                                <span className="text-[9px] text-zinc-500 block text-right mt-1">Selesai pada: {sub.reviewedAt}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL: INPUT NEW SUBMATERIAL */}
      {showAddSubModal && (
        <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <form onSubmit={handleAddSub} className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl w-full max-w-lg space-y-4 my-8 relative">
            <h3 className="font-black text-white uppercase tracking-tight text-lg border-b border-zinc-800 pb-2 flex items-center gap-1.5">
              <BookOpen className="h-5 w-5 text-yellow-500" />
              Sistem Input Sub Materi Pokok
            </h3>

            <div className="space-y-1">
              <label className="text-xs text-amber-500 font-extrabold uppercase">1. Judul Materi Pokok</label>
              <input 
                type="text" 
                value={subTitle} 
                onChange={e => setSubTitle(e.target.value)}
                placeholder="Contoh: Prinsip Dial Gauge & Backlash" 
                required
                className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-sm focus:border-yellow-500 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-zinc-400 font-bold uppercase">2. Deskripsi Ringkas Penjelasan</label>
              <textarea 
                value={subDesc} 
                rows={2}
                onChange={e => setSubDesc(e.target.value)}
                placeholder="Tuliskan petunjuk pembelajaran bagi siswa..."
                className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-xs focus:border-yellow-500 outline-none"
              />
            </div>

            <div className="h-px bg-zinc-800 my-2"></div>

            {/* Link inputs row */}
            <h4 className="text-xs text-yellow-500 font-black uppercase tracking-wider">3. Tautan Materi Belajar (URL Eksternal)</h4>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] text-zinc-400 font-bold uppercase">Link Modul PDF (E-Book)</label>
                <input 
                  type="url" 
                  value={mediaPdf} 
                  onChange={e => setMediaPdf(e.target.value)}
                  placeholder="https://drive.google.com/..." 
                  className="w-full bg-zinc-950 border border-zinc-850 p-2 rounded-lg text-white text-xs focus:border-yellow-500 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-zinc-400 font-bold uppercase">Link Video (YouTube)</label>
                <input 
                  type="url" 
                  value={mediaVideo} 
                  onChange={e => setMediaVideo(e.target.value)}
                  placeholder="https://youtube.com/..." 
                  className="w-full bg-zinc-950 border border-zinc-850 p-2 rounded-lg text-white text-xs focus:border-yellow-500 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-zinc-400 font-bold uppercase">Link Quiz Game (Quizizz)</label>
                <input 
                  type="url" 
                  value={mediaQuiz} 
                  onChange={e => setMediaQuiz(e.target.value)}
                  placeholder="https://quizizz.com/..." 
                  className="w-full bg-zinc-950 border border-zinc-850 p-2 rounded-lg text-white text-xs focus:border-yellow-500 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-zinc-400 font-bold uppercase">Link Jobsheet Praktek</label>
                <input 
                  type="url" 
                  value={mediaJobsheet} 
                  onChange={e => setMediaJobsheet(e.target.value)}
                  placeholder="https://drive.google.com/..." 
                  className="w-full bg-zinc-950 border border-zinc-850 p-2 rounded-lg text-white text-xs focus:border-yellow-500 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-zinc-400 font-bold uppercase">Link Simulasi Eksternal</label>
                <input 
                  type="url" 
                  value={mediaSimulasi} 
                  onChange={e => setMediaSimulasi(e.target.value)}
                  placeholder="https://he-simulators.com/..." 
                  className="w-full bg-zinc-950 border border-zinc-850 p-2 rounded-lg text-white text-xs focus:border-yellow-500 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-zinc-400 font-bold uppercase">Link Model 3D / 360 Viewer</label>
                <input 
                  type="url" 
                  value={media3d} 
                  onChange={e => setMedia3d(e.target.value)}
                  placeholder="https://sketchfab.com/..." 
                  className="w-full bg-zinc-950 border border-zinc-850 p-2 rounded-lg text-white text-xs focus:border-yellow-500 outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-zinc-400 font-bold uppercase">4. XP Reward Reward</label>
              <input 
                type="number" 
                value={rewardXp} 
                onChange={e => setRewardXp(Number(e.target.value))}
                min={10} 
                max={150}
                required
                className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-sm focus:border-yellow-500 outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button 
                type="button" 
                onClick={() => setShowAddSubModal(false)}
                className="p-2 px-4 bg-zinc-950 hover:bg-zinc-850 text-white rounded-lg text-xs font-bold transition cursor-pointer"
              >
                Batal
              </button>
              <button 
                type="submit"
                className="p-2 px-4 bg-yellow-500 text-black hover:bg-yellow-400 rounded-lg text-xs font-black uppercase transition cursor-pointer"
              >
                Masukkan Sub-Silabus
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: EDIT SUBMATERIAL */}
      {showEditSubModal && (
        <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <form onSubmit={handleEditSub} className="bg-zinc-900 border border-zinc-805 p-6 rounded-xl w-full max-w-lg space-y-4 my-8 relative">
            <h3 className="font-black text-white uppercase tracking-tight text-lg border-b border-zinc-800 pb-2 flex items-center gap-1.5 text-yellow-500">
              <Edit className="h-5 w-5 text-yellow-500" />
              Sistem Edit Sub-Materi (Tautan & Informasi)
            </h3>

            <div className="space-y-1">
              <label className="text-xs text-amber-500 font-extrabold uppercase">1. Judul Materi Pokok</label>
              <input 
                type="text" 
                value={editTitle} 
                onChange={e => setEditTitle(e.target.value)}
                placeholder="Contoh: Prinsip Dial Gauge & Backlash" 
                required
                className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-sm focus:border-yellow-500 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-zinc-400 font-bold uppercase">2. Deskripsi Ringkas Penjelasan</label>
              <textarea 
                value={editDesc} 
                rows={2}
                onChange={e => setEditDesc(e.target.value)}
                placeholder="Tuliskan petunjuk pembelajaran bagi siswa..."
                className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-xs focus:border-yellow-500 outline-none"
              />
            </div>

            <div className="h-px bg-zinc-800 my-2"></div>

            {/* Link inputs row */}
            <h4 className="text-xs text-yellow-500 font-black uppercase tracking-wider">3. Edit Tautan Materi Belajar (URL Eksternal)</h4>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] text-zinc-400 font-bold uppercase">Link Modul PDF (Google Drive/E-Book)</label>
                <input 
                  type="url" 
                  value={editPdf} 
                  onChange={e => setEditPdf(e.target.value)}
                  placeholder="https://drive.google.com/..." 
                  className="w-full bg-zinc-950 border border-zinc-850 p-2 rounded-lg text-white text-xs focus:border-yellow-500 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-zinc-400 font-bold uppercase">Link Video (YouTube)</label>
                <input 
                  type="url" 
                  value={editVideo} 
                  onChange={e => setEditVideo(e.target.value)}
                  placeholder="https://youtube.com/..." 
                  className="w-full bg-zinc-950 border border-zinc-850 p-2 rounded-lg text-white text-xs focus:border-yellow-500 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-zinc-400 font-bold uppercase">Link Quiz Game (Quizizz)</label>
                <input 
                  type="url" 
                  value={editQuiz} 
                  onChange={e => setEditQuiz(e.target.value)}
                  placeholder="https://quizizz.com/..." 
                  className="w-full bg-zinc-950 border border-zinc-850 p-2 rounded-lg text-white text-xs focus:border-yellow-500 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-zinc-400 font-bold uppercase">Link Jobsheet Praktek</label>
                <input 
                  type="url" 
                  value={editJobsheet} 
                  onChange={e => setEditJobsheet(e.target.value)}
                  placeholder="https://drive.google.com/..." 
                  className="w-full bg-zinc-950 border border-zinc-850 p-2 rounded-lg text-white text-xs focus:border-yellow-500 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-zinc-400 font-bold uppercase">Link Simulasi Eksternal</label>
                <input 
                  type="url" 
                  value={editSimulasi} 
                  onChange={e => setEditSimulasi(e.target.value)}
                  placeholder="https://he-simulators.com/..." 
                  className="w-full bg-zinc-950 border border-zinc-850 p-2 rounded-lg text-white text-xs focus:border-yellow-500 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-zinc-400 font-bold uppercase">Link Model 3D / 360 Viewer</label>
                <input 
                  type="url" 
                  value={edit3d} 
                  onChange={e => setEdit3d(e.target.value)}
                  placeholder="https://sketchfab.com/..." 
                  className="w-full bg-zinc-950 border border-zinc-850 p-2 rounded-lg text-white text-xs focus:border-yellow-500 outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-zinc-400 font-bold uppercase">4. XP Reward</label>
              <input 
                type="number" 
                value={editXp} 
                onChange={e => setEditXp(Number(e.target.value))}
                min={10} 
                max={150}
                required
                className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-sm focus:border-yellow-500 outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button 
                type="button" 
                onClick={() => setShowEditSubModal(false)}
                className="p-2 px-4 bg-zinc-950 hover:bg-zinc-850 text-white rounded-lg text-xs font-bold transition cursor-pointer"
              >
                Batal
              </button>
              <button 
                type="submit"
                className="p-2 px-4 bg-yellow-500 text-black hover:bg-yellow-400 rounded-lg text-xs font-black uppercase transition cursor-pointer"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
