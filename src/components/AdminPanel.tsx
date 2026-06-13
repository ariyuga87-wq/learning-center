import React, { useState, useEffect } from 'react';
import { TabmusakeDB } from '../services/db';
import { UserAccount, Material, UserStatus, SystemAnalytics } from '../types';
import { Users, BookOpen, Award, FileText, Check, X, ShieldAlert, BarChart3, TrendingUp, Sparkles, Filter, Plus, Trash2 } from 'lucide-react';
import { INITIAL_BADGES } from '../data/courses';
import SheetsSyncWidget from './SheetsSyncWidget';

export default function AdminPanel({
  currentUser,
  onOpenCertificate,
  onOpenPassport
}: {
  currentUser: UserAccount;
  onOpenCertificate: (cert: any) => void;
  onOpenPassport: (passport: any) => void;
}) {
  const [users, setUsers] = useState<UserAccount[]>(TabmusakeDB.getUsers());
  const [materials, setMaterials] = useState<Material[]>(TabmusakeDB.getMaterials());
  const [analytics, setAnalytics] = useState<SystemAnalytics>(TabmusakeDB.getAnalytics());

  useEffect(() => {
    const unsub = TabmusakeDB.subscribeDataChange(() => {
      setUsers(TabmusakeDB.getUsers());
      setMaterials(TabmusakeDB.getMaterials());
      setAnalytics(TabmusakeDB.getAnalytics());
    });
    return unsub;
  }, []);
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'ADMIN' | 'GURU' | 'SISWA'>('ALL');
  
  // Create / Edit material state
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [cat, setCat] = useState<'KELAS X' | 'KELAS XI-XII'>('KELAS X');
  const [group, setGroup] = useState('TOOLS');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');

  // Quick Account Creator State
  const [showAddAccount, setShowAddAccount] = useState(true);
  const [addMode, setAddMode] = useState<'EXPRESS' | 'SINGLE' | 'BULK'>('EXPRESS');
  const [expressNames, setExpressNames] = useState('');
  const [expressRole, setExpressRole] = useState<'SISWA' | 'GURU'>('SISWA');
  const [expressKelas, setExpressKelas] = useState('X TAB-1');

  const [newRole, setNewRole] = useState<'SISWA' | 'GURU'>('SISWA');
  const [newFullName, setNewFullName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newNis, setNewNis] = useState('');
  const [newKelas, setNewKelas] = useState('X TAB-1');
  const [newJurusan, setNewJurusan] = useState('Teknik Alat Berat');

  const [bulkText, setBulkText] = useState('');
  const [bulkRole, setBulkRole] = useState<'SISWA' | 'GURU'>('SISWA');
  const [bulkKelas, setBulkKelas] = useState('X TAB-1');

  const handleAddExpressUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expressNames.trim()) {
      alert('Silakan masukkan nama siswa atau guru terlebih dahulu!');
      return;
    }

    // Split input by newlines, commas, or semicolons
    const names = expressNames
      .split(/[\n,;]+/)
      .map(n => n.trim())
      .filter(n => n.length >= 2);

    if (names.length === 0) {
      alert('Nama tidak valid! Berikan minimal 2 huruf.');
      return;
    }

    const updatedUsers = [...users];
    const gam = TabmusakeDB.getGamification();
    let addedCount = 0;
    let duplicateCount = 0;

    let highestNis = 240503;
    users.forEach(u => {
      if (u.nis && !isNaN(Number(u.nis))) {
        highestNis = Math.max(highestNis, Number(u.nis));
      }
    });

    names.forEach((name, idx) => {
      const isDuplicateOptional = updatedUsers.some(u => u.fullName.toLowerCase() === name.toLowerCase());
      if (isDuplicateOptional) {
        duplicateCount++;
        return;
      }

      const cleanLabel = name.toLowerCase().replace(/[^a-z0-9]/g, '');
      const autoEmail = `${cleanLabel}_${Math.floor(100 + Math.random() * 900)}@tabmusake.id`;

      let assignedNis: string | undefined = undefined;
      if (expressRole === 'SISWA') {
        highestNis++;
        assignedNis = String(highestNis);
      }

      const generatedPassword = `${expressRole === 'SISWA' ? 'siswa' : 'guru'}_123`;

      const newUser: UserAccount = {
        id: `user_express_${Date.now()}_${idx}`,
        email: autoEmail,
        fullName: name,
        role: expressRole,
        status: 'ACTIVE',
        nis: assignedNis,
        kelas: expressRole === 'SISWA' ? expressKelas : undefined,
        jurusan: expressRole === 'SISWA' ? 'Teknik Alat Berat' : undefined,
        registrationDate: new Date().toISOString().split('T')[0],
        password: generatedPassword
      };

      updatedUsers.push(newUser);

      if (expressRole === 'SISWA') {
        gam.push({
          userId: newUser.id,
          fullName: newUser.fullName,
          nis: newUser.nis || '',
          kelas: newUser.kelas || '',
          xp: 0,
          completedSubMaterials: [],
          completedVideos: [],
          completedQuizzes: [],
          unlockedBadgeIds: [],
          lastActiveDate: new Date().toISOString().split('T')[0]
        });
      }

      addedCount++;
    });

    TabmusakeDB.saveUsers(updatedUsers);
    TabmusakeDB.saveGamification(gam);
    setUsers(updatedUsers);

    alert(`🎉 REGISTRASI KILAT BERHASIL!\n\nSebanyak ${addedCount} nama berhasil diaktifkan dengan peran ${expressRole}!\n\nMereka kini dapat langsung masuk ke portal belajar di halaman depan hanya dengan mengetikkan nama lengkap mereka (TANPA password/email)!\n\n${duplicateCount > 0 ? `(Dilewati karena sudah ada: ${duplicateCount})` : ''}`);
    setExpressNames('');
  };

  const handleAddSingleUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFullName.trim() || !newEmail.trim()) {
      alert('Nama Lengkap dan Email wajib diisi!');
      return;
    }

    const emailCheck = users.some(u => u.email.toLowerCase() === newEmail.trim().toLowerCase());
    if (emailCheck) {
      alert('Email ini sudah terdaftar di sistem!');
      return;
    }

    if (newRole === 'SISWA' && !newNis.trim()) {
      alert('Siswa wajib mengisi nomor NIS!');
      return;
    }

    if (newRole === 'SISWA') {
      const nisCheck = users.some(u => u.nis === newNis.trim());
      if (nisCheck) {
        alert('NIS sudah terdaftar!');
        return;
      }
    }

    // Generate a unique automatic password for student/teacher
    const generatedPassword = `${newRole === 'SISWA' ? 'siswa' : 'guru'}_${Math.floor(100 + Math.random() * 900)}`;

    const newUser: UserAccount = {
      id: `user_${Date.now()}`,
      email: newEmail.trim(),
      fullName: newFullName.trim(),
      role: newRole,
      status: 'ACTIVE',
      nis: newRole === 'SISWA' ? newNis.trim() : undefined,
      kelas: newRole === 'SISWA' ? newKelas : undefined,
      jurusan: newRole === 'SISWA' ? newJurusan : undefined,
      registrationDate: new Date().toISOString().split('T')[0],
      password: generatedPassword
    };

    const updated = [...users, newUser];
    TabmusakeDB.saveUsers(updated);
    setUsers(updated);

    if (newRole === 'SISWA') {
      const gam = TabmusakeDB.getGamification();
      gam.push({
        userId: newUser.id,
        fullName: newUser.fullName,
        nis: newUser.nis || '',
        kelas: newUser.kelas || '',
        xp: 0,
        completedSubMaterials: [],
        completedVideos: [],
        completedQuizzes: [],
        unlockedBadgeIds: [],
        lastActiveDate: new Date().toISOString().split('T')[0]
      });
      TabmusakeDB.saveGamification(gam);
    }

    alert(`Akun ${newUser.role} "${newUser.fullName}" berhasil aktif!\n\nEmail: ${newUser.email}\nPassword Sistem: ${generatedPassword}\n\n(Simpan password ini atau unduh berkas akun di bawah)`);
    
    // Reset fields
    setNewFullName('');
    setNewEmail('');
    setNewNis('');
  };

  const handleAddBulkUsers = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkText.trim()) {
      alert('Silakan masukkan daftar nama terlebih dahulu!');
      return;
    }

    const lines = bulkText.split('\n').map(l => l.trim()).filter(Boolean);
    const updatedUsers = [...users];
    const gam = TabmusakeDB.getGamification();
    
    let addedCount = 0;
    let skippedCount = 0;

    let highestNis = 240503;
    users.forEach(u => {
      if (u.nis && !isNaN(Number(u.nis))) {
        highestNis = Math.max(highestNis, Number(u.nis));
      }
    });

    lines.forEach((line, index) => {
      const parts = line.includes('\t') ? line.split('\t') : line.split(',');
      const parsedName = parts[0]?.trim();
      if (!parsedName) return;

      const baseLabel = parsedName.toLowerCase().replace(/[^a-z0-9]/g, '');
      const uniqueSuffix = Math.floor(100 + Math.random() * 900);
      
      let parsedEmail = '';
      if (parts.length >= 2 && parts[1].trim().includes('@')) {
        parsedEmail = parts[1].trim();
      } else {
        parsedEmail = `${baseLabel}_${uniqueSuffix}@tabmusake.id`;
      }

      let parsedNis = '';
      if (bulkRole === 'SISWA') {
        if (parts.length >= 3 && parts[2].trim()) {
          parsedNis = parts[2].trim();
        } else {
          highestNis++;
          parsedNis = String(highestNis);
        }
      }

      let parsedKelas = bulkKelas;
      if (bulkRole === 'SISWA' && parts.length >= 4 && parts[3].trim()) {
        parsedKelas = parts[3].trim();
      }

      const emailDup = updatedUsers.some(u => u.email.toLowerCase() === parsedEmail.toLowerCase());
      const nisDup = bulkRole === 'SISWA' && updatedUsers.some(u => u.nis === parsedNis);

      if (emailDup || nisDup) {
        skippedCount++;
        return;
      }

      // Generate a unique dynamic password for each bulk user
      const bulkGeneratedPassword = `${bulkRole === 'SISWA' ? 'mhs' : 'guru'}_${Math.floor(100 + Math.random() * 900)}`;

      const newUser: UserAccount = {
        id: `user_bulk_${Date.now()}_${index}`,
        email: parsedEmail,
        fullName: parsedName,
        role: bulkRole,
        status: 'ACTIVE',
        nis: bulkRole === 'SISWA' ? parsedNis : undefined,
        kelas: bulkRole === 'SISWA' ? parsedKelas : undefined,
        jurusan: bulkRole === 'SISWA' ? 'Teknik Alat Berat' : undefined,
        registrationDate: new Date().toISOString().split('T')[0],
        password: bulkGeneratedPassword
      };

      updatedUsers.push(newUser);
      
      if (bulkRole === 'SISWA') {
        gam.push({
          userId: newUser.id,
          fullName: newUser.fullName,
          nis: newUser.nis || '',
          kelas: newUser.kelas || '',
          xp: 0,
          completedSubMaterials: [],
          completedVideos: [],
          completedQuizzes: [],
          unlockedBadgeIds: [],
          lastActiveDate: new Date().toISOString().split('T')[0]
        });
      }

      addedCount++;
    });

    TabmusakeDB.saveUsers(updatedUsers);
    TabmusakeDB.saveGamification(gam);
    setUsers(updatedUsers);

    alert(`Berhasil membuat aktif ${addedCount} akun secara massal!\nSistem otomatis meng-generate password unik untuk tiap akun.\nSilakan klik tombol "Download Akun & Password" di bawah untuk membagikannya!${skippedCount > 0 ? ` (Dilewati / Duplikat: ${skippedCount})` : ''}`);
    setBulkText('');
  };

  const handleDeleteUser = (userId: string, userName: string, userRole: string) => {
    if (userId === currentUser.id) {
      alert('Anda tidak dapat menghapus akun Anda sendiri yang sedang aktif digunakan.');
      return;
    }

    if (confirm(`Apakah Anda yakin ingin menghapus akun ${userRole} "${userName}" secara permanen?\nTindakan ini menghapus seluruh riwayat LMS, skor quiz, XP, serta klaim sertifikat.`)) {
      const updated = users.filter(u => u.id !== userId);
      TabmusakeDB.saveUsers(updated);
      setUsers(updated);

      // Clean gamification data
      const gam = TabmusakeDB.getGamification().filter(g => g.userId !== userId);
      TabmusakeDB.saveGamification(gam);

      // Clean certificates
      const certs = TabmusakeDB.getCertificates().filter(c => c.studentId !== userId);
      TabmusakeDB.saveCertificates(certs);

      alert(`Sukses menghapus akun "${userName}".`);
    }
  };

  const handleDownloadCredentials = () => {
    const list = users.filter(u => u.role === 'SISWA' || u.role === 'GURU');
    let textContent = `======================================================================\n`;
    textContent += `           TABMUSAKE LEARNING CENTER - AKUN & PASSWORD USER           \n`;
    textContent += `                Diunduh pada: ${new Date().toLocaleString('id-ID')}               \n`;
    textContent += `======================================================================\n\n`;
    textContent += `Silakan bagikan akun berikut ini kepada para Siswa & Guru:\n\n`;
    
    list.forEach((u, i) => {
      const pw = u.password || (u.role === 'SISWA' ? 'siswa123' : 'guru123');
      textContent += `${i + 1}. [${u.role}] ${u.fullName}\n`;
      textContent += `   Email:    ${u.email}\n`;
      textContent += `   Password: ${pw}\n`;
      if (u.role === 'SISWA') {
        textContent += `   NIS:      ${u.nis || '-'}\n`;
        textContent += `   Kelas:    ${u.kelas || 'X TAB-1'}\n`;
      }
      textContent += `   Status:   ${u.status}\n`;
      textContent += `-`.repeat(50) + `\n`;
    });
    
    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Daftar_Akun_Password_Tabmusake_${new Date().toISOString().split('T')[0]}.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleApprove = (userId: string) => {
    TabmusakeDB.setStudentStatus(userId, 'ACTIVE');
    setUsers(TabmusakeDB.getUsers());
  };

  const handleReject = (userId: string) => {
    if (confirm('Tolak pendaftaran siswa ini?')) {
      TabmusakeDB.setStudentStatus(userId, 'REJECTED');
      setUsers(TabmusakeDB.getUsers());
    }
  };

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !group) return;

    const newMat: Material = {
      id: `mat_${Date.now()}`,
      title,
      description: desc,
      category: cat,
      groupName: group.toUpperCase(),
      subMaterials: [
        {
          id: `sub_${Date.now()}_1`,
          title: 'Pengantar Sistem & SOP Kerja',
          description: `Modul wajib pengenalan sistem pengoperasian ${title}.`,
          xpReward: 30,
          linkPdf: 'https://example.com/handout.pdf'
        }
      ]
    };

    const updated = [newMat, ...materials];
    TabmusakeDB.saveMaterials(updated);
    setMaterials(updated);
    
    // Clear state
    setTitle('');
    setDesc('');
    setShowAddCourse(false);
  };

  const handleDeleteCourse = (courseId: string) => {
    if (confirm('Hapus seluruh silabus materi ini? Tindakan ini permanen.')) {
      const updated = materials.filter(m => m.id !== courseId);
      TabmusakeDB.saveMaterials(updated);
      setMaterials(updated);
    }
  };

  const activeStudents = users.filter(u => u.role === 'SISWA' && u.status === 'ACTIVE');
  const pendingStudents = users.filter(u => u.role === 'SISWA' && u.status === 'PENDING');
  const teachersCount = users.filter(u => u.role === 'GURU').length;
  const certsIssued = TabmusakeDB.getCertificates().length;

  return (
    <div className="space-y-8" id="admin-management-module">
      
      {/* Top Welcome Title Grid */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-yellow-500 text-xs font-black uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-yellow-500 animate-ping"></span>
            Super Administrator Control
          </div>
          <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight">Pusat Kendali Administrasi</h2>
          <p className="text-xs md:text-sm text-zinc-400">Selamat bekerja, <strong className="text-white">{currentUser.fullName}</strong>. Kelola verifikasi siswa, silabus, dan pantau grafik aktivitas lms.</p>
        </div>
      </div>

      {/* Cloud Google Sheets Synchronization Control Hub */}
      <SheetsSyncWidget />

      {/* Aggregate Stats Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 md:gap-4">
        
        <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl flex items-center gap-3.5 shadow-sm">
          <div className="p-2.5 bg-yellow-500/15 rounded-lg text-yellow-500">
            <Users className="h-5 w-5 md:h-6 md:w-6" />
          </div>
          <div>
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider leading-none mb-1">Total Siswa Aktif</p>
            <p className="text-lg md:text-2xl font-extrabold text-white tracking-tight">{activeStudents.length}</p>
          </div>
        </div>

        <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl flex items-center gap-3.5 shadow-sm">
          <div className="p-2.5 bg-yellow-500/15 rounded-lg text-yellow-500">
            <Users className="h-5 w-5 md:h-6 md:w-6" />
          </div>
          <div>
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider leading-none mb-1">Total Pengajar (Guru)</p>
            <p className="text-lg md:text-2xl font-extrabold text-white tracking-tight">{teachersCount}</p>
          </div>
        </div>

        <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl flex items-center gap-3.5 shadow-sm">
          <div className="p-2.5 bg-yellow-500/15 rounded-lg text-yellow-500">
            <BookOpen className="h-5 w-5 md:h-6 md:w-6" />
          </div>
          <div>
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider leading-none mb-1">Total Materi</p>
            <p className="text-lg md:text-2xl font-extrabold text-white tracking-tight">{materials.length}</p>
          </div>
        </div>

        <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl flex items-center gap-3.5 shadow-sm">
          <div className="p-2.5 bg-yellow-500/15 rounded-lg text-yellow-500">
            <Award className="h-5 w-5 md:h-6 md:w-6" />
          </div>
          <div>
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider leading-none mb-1">Tercetak Sertifikat</p>
            <p className="text-lg md:text-2xl font-extrabold text-white tracking-tight">{certsIssued}</p>
          </div>
        </div>

        <div className="col-span-2 lg:col-span-1 bg-zinc-950 border border-zinc-800 p-4 rounded-xl flex items-center gap-3.5 shadow-sm">
          <div className="p-2.5 bg-emerald-500/15 rounded-lg text-emerald-400">
            <FileText className="h-5 w-5 md:h-6 md:w-6" />
          </div>
          <div>
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider leading-none mb-1">Skill Passport Aktif</p>
            <p className="text-lg md:text-2xl font-extrabold text-white tracking-tight">{activeStudents.length}</p>
          </div>
        </div>

      </div>

      {/* Analytics Panels (Manual Custom SVG Engine for Zero Build Fail) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* PV Daily Visits Log */}
        <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 md:p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white text-sm uppercase tracking-wider flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-yellow-500" />
              Traffic & Akses Harian
            </h3>
            <span className="text-[9px] text-zinc-500 font-mono tracking-widest">REALTIME</span>
          </div>

          <div className="h-44 flex items-end justify-between gap-1.5 pt-4">
            {analytics.dailyVisits.map((item, index) => {
              const maxVal = Math.max(...analytics.dailyVisits.map(d => d.pv));
              const heightPercent = maxVal ? (item.pv / maxVal) * 85 : 10;
              return (
                <div key={index} className="flex-1 flex flex-col items-center gap-1.5 group select-none relative">
                  <div className="bg-yellow-500 hover:bg-yellow-400 w-full rounded-t transition-all relative block" style={{ height: `${heightPercent}%` }}>
                    {/* Tooltip */}
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-zinc-900 border border-zinc-800 text-[9px] text-yellow-400 font-mono font-black p-0.5 px-1 rounded shadow-md opacity-0 group-hover:opacity-100 transition duration-150 pointer-events-none z-25">
                      {item.pv} PV
                    </div>
                  </div>
                  <span className="text-[9px] text-zinc-500 font-mono">{item.date}</span>
                </div>
              );
            })}
          </div>
          <p className="text-[10px] text-zinc-500 text-center uppercase tracking-widest">Kunjungan LMS (7 Hari Terakhir)</p>
        </div>

        {/* Daily Learning Activities Tracker */}
        <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 md:p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white text-sm uppercase tracking-wider flex items-center gap-1.5">
              <BarChart3 className="h-4 w-4 text-yellow-500" />
              Aktivitas Belajar (Actions)
            </h3>
            <span className="text-[9px] text-zinc-500 font-mono tracking-widest">ACTIONS</span>
          </div>

          <div className="h-44 flex items-end justify-between gap-1.5 pt-4">
            {analytics.dailyLearningActivity.map((item, index) => {
              const maxVal = Math.max(...analytics.dailyLearningActivity.map(d => d.itemsCompleted));
              const heightPercent = maxVal ? (item.itemsCompleted / maxVal) * 85 : 10;
              return (
                <div key={index} className="flex-1 flex flex-col items-center gap-1.5 group select-none relative">
                  <div className="bg-emerald-500 hover:bg-emerald-400 w-full rounded-t transition-all relative block" style={{ height: `${heightPercent}%` }}>
                    {/* Tooltip */}
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-zinc-900 border border-zinc-800 text-[9px] text-emerald-400 font-mono font-black p-0.5 px-1 rounded shadow-md opacity-0 group-hover:opacity-100 transition duration-150 pointer-events-none z-25">
                      {item.itemsCompleted} Acts
                    </div>
                  </div>
                  <span className="text-[9px] text-zinc-500 font-mono">{item.date}</span>
                </div>
              );
            })}
          </div>
          <p className="text-[10px] text-zinc-500 text-center uppercase tracking-widest">Penyelesaian Sesi Belajar (7 Hari Terakhir)</p>
        </div>

        {/* Popular core books vs Unpopular */}
        <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 md:p-5 space-y-3.5 shadow-sm">
          <h3 className="font-bold text-white text-sm uppercase tracking-wider border-b border-zinc-850 pb-2 flex items-center gap-1">
            <Sparkles className="h-4 w-4 text-amber-500" />
            Materi Terpopuler
          </h3>
          <div className="space-y-2.5">
            {analytics.popularMaterials.map((mat, i) => (
              <div key={i} className="flex items-center justify-between gap-2.5">
                <span className="text-[10.5px] font-semibold text-zinc-300 truncate w-4/5">{mat.title}</span>
                <span className="text-[10px] font-black text-yellow-500 bg-yellow-500/10 px-1.5 py-0.5 rounded font-mono truncate">{mat.views} Views</span>
              </div>
            ))}
          </div>
          
          <div className="h-0.5 border-t border-zinc-900 my-2"></div>

          <h4 className="text-[11px] font-black text-zinc-400 uppercase tracking-widest">Perlu Peningkatan Akses (Under-used)</h4>
          <div className="space-y-2">
            {analytics.unpopularMaterials.slice(0, 2).map((mat, i) => (
              <div key={i} className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold text-zinc-500 truncate w-4/5">{mat.title}</span>
                <span className="text-[9px] font-black text-rose-500 bg-rose-500/10 px-1 py-0.5 rounded font-mono truncate">{mat.views} Views</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Quick Account Adder Dashboard Section */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 md:p-6 space-y-4 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm md:text-base font-extrabold text-white uppercase tracking-tight flex items-center gap-2">
              <Users className="h-5 w-5 text-yellow-500" />
              Sistem Tambah Siswa & Guru Instan (Cepat)
            </h3>
            <p className="text-[11px] md:text-xs text-zinc-400 leading-relaxed">
              Buat akun siswa & pengajar (guru) secara aktif tanpa perlu repot menunggu registrasi manual atau verifikasi admin.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddAccount(!showAddAccount)}
            className="flex items-center justify-center gap-1.5 p-2 px-4 bg-yellow-500 hover:bg-yellow-400 text-black font-black text-xs uppercase tracking-wider rounded-lg transition cursor-pointer"
          >
            <Plus className="h-4 w-4" /> {showAddAccount ? 'Tutup Panel Input' : 'Buka Panel Input Akun'}
          </button>
        </div>

        {showAddAccount && (
          <div className="border border-zinc-900 rounded-xl bg-zinc-900/45 p-4 md:p-5 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            {/* Tab Selection */}
            <div className="flex flex-wrap items-center gap-2 border-b border-zinc-850 pb-3">
              <button
                type="button"
                onClick={() => setAddMode('EXPRESS')}
                className={`py-1.5 px-4 rounded-lg text-xs font-black uppercase tracking-wider transition cursor-pointer ${
                  addMode === 'EXPRESS' ? 'bg-yellow-500 text-black font-extrabold shadow-md' : 'bg-zinc-950 text-zinc-400 hover:text-white border border-zinc-850'
                }`}
              >
                ⚡ Pendaftaran Kilat (Sangat Mudah)
              </button>
              <button
                type="button"
                onClick={() => setAddMode('SINGLE')}
                className={`py-1.5 px-3.5 rounded-lg text-xs font-black uppercase tracking-wider transition cursor-pointer ${
                  addMode === 'SINGLE' ? 'bg-zinc-800 text-yellow-500/80 font-bold border border-yellow-500/20' : 'text-zinc-500 hover:text-zinc-350'
                }`}
              >
                Isian Lengkap Satuan
              </button>
              <button
                type="button"
                onClick={() => setAddMode('BULK')}
                className={`py-1.5 px-3.5 rounded-lg text-xs font-black uppercase tracking-wider transition cursor-pointer ${
                  addMode === 'BULK' ? 'bg-zinc-800 text-yellow-500/80 font-bold border border-yellow-500/20' : 'text-zinc-500 hover:text-zinc-350'
                }`}
              >
                Massal (Excel/Notepad)
              </button>
            </div>

            {/* EXPRESS ACCOUNT MODE */}
            {addMode === 'EXPRESS' && (
              <form onSubmit={handleAddExpressUser} className="space-y-4">
                <div className="bg-yellow-500/5 border border-yellow-500/20 p-4 rounded-xl space-y-2">
                  <h4 className="text-xs font-black uppercase text-yellow-500 tracking-wider flex items-center gap-1">
                    <span>⚡ CARA PALING MUDAH (PASSWORDLESS)</span>
                  </h4>
                  <p className="text-[11px] text-zinc-405 leading-relaxed">
                    Sistem ini didesain agar sangat fleksibel. Cukup ketik Nama Lengkap Siswa atau Guru di formulir di bawah ini. Sistem akan mengaktifkan akun mereka secara <strong>instan</strong>. Mereka bisa langsung berkunjung dan masuk hanya dengan <strong>mengetikkan nama lengkap mereka saja di halaman beranda login</strong> tanpa perlu sandi/password!
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1 md:col-span-1">
                    <label className="text-[11px] font-black uppercase tracking-wider text-yellow-500">Tentukan Peran / Jabatan</label>
                    <select
                      value={expressRole}
                      onChange={e => setExpressRole(e.target.value as any)}
                      className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-xs md:text-sm focus:border-yellow-500 outline-none font-bold"
                    >
                      <option value="SISWA">🎓 SISWA (Akses Penuh Portal & Kuis)</option>
                      <option value="GURU">👨‍🏫 GURU (Ketua Program / Penguji)</option>
                    </select>
                  </div>

                  {expressRole === 'SISWA' && (
                    <div className="space-y-1 md:col-span-1">
                      <label className="text-[11px] text-zinc-400 font-bold uppercase tracking-wider">Definisikan Kelas</label>
                      <input
                        type="text"
                        value={expressKelas}
                        onChange={e => setExpressKelas(e.target.value)}
                        placeholder="Contoh: X TAB-1"
                        className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-xs md:text-sm focus:border-yellow-500 outline-none"
                      />
                    </div>
                  )}

                  <div className={`space-y-1 ${expressRole === 'SISWA' ? 'md:col-span-1' : 'md:col-span-2'}`}>
                    <label className="text-[11px] text-zinc-500 font-normal block mb-1">Informasi Tambahan</label>
                    <div className="bg-zinc-950/50 p-2 border border-zinc-900 rounded-lg text-[10.5px] text-zinc-400 h-[38px] flex items-center justify-center">
                      ⚡ Jurusan diatur default ke <strong>Teknik Alat Berat</strong>
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11.5px] text-zinc-300 font-black uppercase tracking-wider">
                    Masukkan Nama Lengkap (Bisa Masukkan Beberapa Nama Sekaligus Dipisahkan Koma atau Baris Baru)
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={expressNames}
                    onChange={e => setExpressNames(e.target.value)}
                    placeholder="Contoh:&#10;Muhammad Akhyar&#10;Syahrul Gunawan&#10;Dicky Prasetyo"
                    className="w-full bg-zinc-950 border border-zinc-820 p-3.5 rounded-xl text-white text-xs md:text-sm focus:border-yellow-500 outline-none font-sans font-bold placeholder:font-normal placeholder:text-zinc-700 tracking-wide"
                  />
                  <p className="text-[10px] text-zinc-500">
                    💡 Tips: Anda dapat langsung menyalin (Copy-Paste) daftar nama dari Microsoft Excel, Word, WhatsApp, atau mengetiknya dipisahkan koma.
                  </p>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="w-full sm:w-auto p-3 px-8 bg-yellow-500 hover:bg-yellow-400 text-black font-black uppercase text-xs tracking-wider rounded-xl transition duration-150 shadow-xl cursor-pointer"
                  >
                    🚀 Masukkan & Aktifkan Akun Instan
                  </button>
                </div>
              </form>
            )}

            {/* A. SINGLE ACCOUNT MODE */}
            {addMode === 'SINGLE' && (
              <form onSubmit={handleAddSingleUser} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5 col-span-1 md:col-span-2">
                  <h4 className="text-[10px] font-black uppercase text-yellow-500 tracking-widest font-mono">Input Data Akun Satuan</h4>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400 font-bold uppercase tracking-wide">Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    value={newFullName}
                    onChange={e => {
                      setNewFullName(e.target.value);
                      const clean = e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '');
                      if (clean) {
                        setNewEmail(`${clean}@tabmusake.id`);
                      }
                    }}
                    placeholder="Contoh: Muhammad Akhyar"
                    className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-xs md:text-sm focus:border-yellow-500 outline-none placeholder:text-zinc-750"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400 font-bold uppercase tracking-wide">Alamat Email (Login)</label>
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={e => setNewEmail(e.target.value)}
                    placeholder="ahkyar@tabmusake.id"
                    className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-xs md:text-sm focus:border-yellow-500 outline-none placeholder:text-zinc-750 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400 font-bold uppercase tracking-wide">Tipe Peran (Role)</label>
                  <select
                    value={newRole}
                    onChange={e => setNewRole(e.target.value as any)}
                    className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-xs md:text-sm focus:border-yellow-500 outline-none"
                  >
                    <option value="SISWA">SISWA (Belajar & Uji Kompetensi)</option>
                    <option value="GURU">GURU (Instruktur & Penilai)</option>
                  </select>
                </div>

                {newRole === 'SISWA' ? (
                  <>
                    <div className="space-y-1">
                      <div className="flex justify-between items-center">
                        <label className="text-[11px] text-zinc-400 font-bold uppercase tracking-wide">Nomor Induk Siswa (NIS)</label>
                        <button
                          type="button"
                          onClick={() => {
                            let highest = 240503;
                            users.forEach(u => {
                              if (u.nis && !isNaN(Number(u.nis))) {
                                highest = Math.max(highest, Number(u.nis));
                              }
                            });
                            setNewNis(String(highest + 1));
                          }}
                          className="text-[9px] font-mono text-yellow-500 font-black uppercase cursor-pointer"
                        >
                          [Prediksi NIS]
                        </button>
                      </div>
                      <input
                        type="text"
                        required
                        value={newNis}
                        onChange={e => setNewNis(e.target.value)}
                        placeholder="Contoh: 240504"
                        className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-xs md:text-sm focus:border-yellow-500 outline-none placeholder:text-zinc-750 font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] text-zinc-400 font-bold uppercase tracking-wide">Kelas</label>
                      <input
                        type="text"
                        value={newKelas}
                        onChange={e => setNewKelas(e.target.value)}
                        placeholder="Contoh: XI TAB-1"
                        className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-xs md:text-sm focus:border-yellow-500 outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] text-zinc-400 font-bold uppercase tracking-wide">Jurusan</label>
                      <input
                        type="text"
                        value={newJurusan}
                        onChange={e => setNewJurusan(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-xs md:text-sm focus:border-yellow-500 outline-none"
                      />
                    </div>
                  </>
                ) : (
                  <div className="bg-yellow-500/5 border border-yellow-500/10 rounded-lg p-3 col-span-1 md:col-span-2 text-xs text-yellow-500 font-semibold self-center">
                    💡 Peran pengajar (GURU) akan diaktifkan secara instan demi membantu memantau dan mengaudit siswa tanpa parameter NIS atau data kelas.
                  </div>
                )}

                <div className="col-span-1 md:col-span-2 pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="bg-yellow-500 hover:bg-yellow-400 text-black p-2.5 px-6 font-extrabold text-xs uppercase tracking-wider rounded-lg transition cursor-pointer"
                  >
                    Simpan Akun Baru
                  </button>
                </div>
              </form>
            )}

            {/* B. BULK ACCOUNT MODE */}
            {addMode === 'BULK' && (
              <form onSubmit={handleAddBulkUsers} className="space-y-4">
                <div className="space-y-1">
                  <h4 className="text-[10px] font-black uppercase text-yellow-500 tracking-widest font-mono">Registrasi Massal Sekaligus</h4>
                  <div className="bg-zinc-950 border border-zinc-850 p-3 rounded-lg text-xs text-zinc-400 space-y-1.5 leading-relaxed">
                    <p className="font-extrabold text-white text-[11px] uppercase">Sistem Ingest Cerdas:</p>
                    <p>Cukup tuliskan nama-nama siswa (Satu nama per baris). Sistem akan mengotomatiskan pembuatan email login unik (`nama@tabmusake.id`) dan NIS otomatis seketika untuk menghemat waktu Anda!</p>
                    <p className="text-[10px] text-zinc-500 font-mono">
                      Contoh:
                      <br />Ahmad Setiawan
                      <br />Bambang Hermawan
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[11px] text-zinc-400 font-bold uppercase tracking-wide">Tentukan Peran</label>
                    <select
                      value={bulkRole}
                      onChange={e => setBulkRole(e.target.value as any)}
                      className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-xs md:text-sm focus:border-yellow-500 outline-none"
                    >
                      <option value="SISWA">SEMUA SISWA</option>
                      <option value="GURU">SEMUA GURU</option>
                    </select>
                  </div>

                  {bulkRole === 'SISWA' && (
                    <div className="space-y-1">
                      <label className="text-[11px] text-zinc-400 font-bold uppercase tracking-wide">Default Kelas</label>
                      <input
                        type="text"
                        value={bulkKelas}
                        onChange={e => setBulkKelas(e.target.value)}
                        placeholder="X TAB-1"
                        className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-xs md:text-sm focus:border-yellow-500 outline-none"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] text-zinc-400 font-bold uppercase tracking-wide">Daftar Nama (Satu baris per orang)</label>
                  <textarea
                    rows={5}
                    value={bulkText}
                    onChange={e => setBulkText(e.target.value)}
                    placeholder="Contoh:&#10;Muhammad Akhyar&#10;Syahrul Gunawan&#10;Dicky Prasetyo"
                    className="w-full bg-zinc-950 border border-zinc-850 p-3 rounded-lg text-white text-xs md:text-sm focus:border-yellow-500 outline-none font-mono"
                  />
                </div>

                <div className="pt-1 flex justify-end">
                  <button
                    type="submit"
                    className="bg-yellow-500 hover:bg-yellow-400 text-black p-2.5 px-6 font-black text-xs uppercase tracking-wider rounded-lg transition cursor-pointer"
                  >
                    Daftar & Aktifkan Semua Akun
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>

      {/* Account Signup verification table approvals */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 md:p-6 space-y-5">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white uppercase tracking-tight flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-yellow-500" />
              Siswa Menunggu Verifikasi ({pendingStudents.length})
            </h3>
            <p className="text-xs text-zinc-400">Verifikasi NIS dan data diri siswa sebelum mengaktifkan gerbang pembelajaran.</p>
          </div>
          
          <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 p-1 rounded-lg">
            <button 
              onClick={() => setRoleFilter('ALL')}
              className={`p-1.5 px-3 rounded-md text-xs font-semibold cursor-pointer transition ${roleFilter === 'ALL' ? 'bg-yellow-500 text-black' : 'text-zinc-400 hover:text-white'}`}
            >
              Semua User
            </button>
            <button 
              onClick={() => setRoleFilter('SISWA')}
              className={`p-1.5 px-3 rounded-md text-xs font-semibold cursor-pointer transition ${roleFilter === 'SISWA' ? 'bg-yellow-500 text-black' : 'text-zinc-400 hover:text-white'}`}
            >
              Siswa
            </button>
            <button 
              onClick={() => setRoleFilter('GURU')}
              className={`p-1.5 px-3 rounded-md text-xs font-semibold cursor-pointer transition ${roleFilter === 'GURU' ? 'bg-yellow-500 text-black' : 'text-zinc-400 hover:text-white'}`}
            >
              Guru
            </button>
          </div>
        </div>

        {/* Pending approvals table */}
        {pendingStudents.length > 0 ? (
          <div className="border border-zinc-850 rounded-xl overflow-hidden shadow-inner">
            <table className="w-full text-left text-xs md:text-sm">
              <thead>
                <tr className="bg-zinc-900 border-b border-zinc-850 text-zinc-400 font-bold uppercase text-[10px] md:text-xs tracking-wider">
                  <th className="p-3">Nama Lengkap</th>
                  <th className="p-3">NIS</th>
                  <th className="p-3">Kelas / Jurusan</th>
                  <th className="p-3">Email</th>
                  <th className="p-3 text-center">Aksi Verifikasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 text-white">
                {pendingStudents.map(student => (
                  <tr key={student.id} className="hover:bg-zinc-900/40">
                    <td className="p-3 font-semibold">{student.fullName}</td>
                    <td className="p-3 font-mono text-yellow-500 font-bold">{student.nis}</td>
                    <td className="p-3">{(student.kelas || 'X')} | {student.jurusan}</td>
                    <td className="p-3 text-zinc-400 font-mono text-xs">{student.email}</td>
                    <td className="p-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleApprove(student.id)}
                          className="flex items-center justify-center gap-1 p-1 px-3 bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-[10px] md:text-xs tracking-wider uppercase rounded-lg transition cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" /> Approve
                        </button>
                        <button
                          onClick={() => handleReject(student.id)}
                          className="flex items-center justify-center gap-1 p-1 px-3 bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-[10px] md:text-xs tracking-wider uppercase rounded-lg transition cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" /> Tolak
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-6 border border-dashed border-zinc-800 rounded-xl">
            <p className="text-xs md:text-sm text-zinc-500 italic">Tidak ada registrasi siswa baru yang pending saat ini.</p>
          </div>
        )}

        {/* Regular list of user accounts */}
        <div className="space-y-4 pt-4 border-t border-zinc-900 border-dashed">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h4 className="font-extrabold text-white text-sm uppercase tracking-wider flex items-center gap-1.5">
              <Users className="h-4.5 w-4.5 text-yellow-500" />
              Semua Daftar Akun ({users.length})
            </h4>
            <button
              type="button"
              onClick={handleDownloadCredentials}
              className="flex items-center justify-center gap-1.5 p-1.5 px-3.5 bg-yellow-500 hover:bg-yellow-400 text-black font-black text-[11px] uppercase tracking-wider rounded-lg transition cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" /> Unduh Akun & Password (.txt)
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {users
              .filter(u => roleFilter === 'ALL' || u.role === roleFilter)
              .map(user => (
                <div key={user.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3 shadow-md hover:border-zinc-700 transition">
                  <div className="flex justify-between items-start">
                    <div>
                      <h5 className="font-black text-white text-sm tracking-tight leading-none mb-1">{user.fullName}</h5>
                      <span className="font-mono text-zinc-500 text-[10px]">{user.email}</span>
                    </div>
                    <span className={`p-1 px-2 rounded font-black text-[9px] uppercase ${
                      user.role === 'ADMIN' ? 'bg-red-500/10 text-red-400' :
                      user.role === 'GURU' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-yellow-500/10 text-yellow-500'
                    }`}>
                      {user.role}
                    </span>
                  </div>

                  <div className="bg-zinc-950 p-2.5 rounded-lg border border-zinc-850 space-y-1.5 text-xs text-zinc-400">
                    <div className="flex justify-between items-center text-[11px]">
                      <span>Password:</span>
                      <strong className="text-yellow-400 font-mono text-xs">{user.password || (user.role === 'SISWA' ? 'student123' : 'guru123')}</strong>
                    </div>
                    {user.role === 'SISWA' && (
                      <div className="border-t border-zinc-900 pt-1.5 mt-1.5 flex justify-between text-[10px]">
                        <span>NIS: <strong className="text-white font-mono">{user.nis || '-'}</strong></span>
                        <span>Kelas: <strong className="text-white">{user.kelas || '-'}</strong></span>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between items-center border-t border-zinc-850/60 pt-2 text-[10.5px]">
                    <span className="text-zinc-500 font-mono">Dibuat: {user.registrationDate}</span>
                    <div className="flex items-center gap-2">
                      <span className={`font-mono font-black ${
                        user.status === 'ACTIVE' ? 'text-emerald-500' :
                        user.status === 'PENDING' ? 'text-yellow-500' : 'text-rose-500'
                      }`}>
                        ● {user.status}
                      </span>
                      {user.id !== currentUser.id && (
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(user.id, user.fullName, user.role)}
                          className="p-1 px-2 text-rose-400 hover:text-white hover:bg-rose-500 rounded transition text-[10px] uppercase font-black tracking-wide flex items-center gap-1 cursor-pointer"
                          title="Hapus Akun Permanen"
                        >
                          <Trash2 className="h-3 w-3" /> Hapus
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>

      </div>

      {/* Course curriculum dynamic editor */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 md:p-6 space-y-4">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white uppercase tracking-tight flex items-center gap-1.5">
              <BookOpen className="h-5 w-5 text-yellow-500" />
              Kelola Mata Pelajaran & Silabus ({materials.length})
            </h3>
            <p className="text-xs text-zinc-400">Pusat penambahan materi pokok alat berat, modifikasi silabus, dan evaluasi eksternal.</p>
          </div>
          <button
            onClick={() => setShowAddCourse(true)}
            className="flex items-center justify-center gap-1.5 p-2 px-4 bg-yellow-500 hover:bg-yellow-400 text-black font-extrabold text-xs tracking-wider uppercase rounded-lg transition cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Masukkan Materi Baru
          </button>
        </div>

        {/* Add Course Modal */}
        {showAddCourse && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
            <form onSubmit={handleAddCourse} className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl w-full max-w-md space-y-4">
              <h3 className="font-black text-white uppercase tracking-tight text-lg">Tambah Kategori Materi</h3>
              
              <div className="space-y-1">
                <label className="text-xs text-zinc-400 font-bold uppercase">Nama Materi Pokok</label>
                <input 
                  type="text" 
                  value={title} 
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Contoh: Sasis & Sistem Komponen Suspensi" 
                  required
                  className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-sm focus:border-yellow-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-zinc-400 font-bold uppercase">Tingkatan Kurikulum</label>
                  <select 
                    value={cat} 
                    onChange={e => setCat(e.target.value as any)}
                    className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-xs focus:border-yellow-500 outline-none"
                  >
                    <option value="KELAS X">KELAS X</option>
                    <option value="KELAS XI-XII">KELAS XI-XII</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-zinc-400 font-bold uppercase">Grup Modul Pokok</label>
                  <input 
                    type="text" 
                    value={group} 
                    onChange={e => setGroup(e.target.value)}
                    placeholder="Contoh: HYDRAULIC, DIESEL" 
                    required
                    className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-xs focus:border-yellow-500 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-zinc-400 font-bold uppercase">Deskripsi Ringkas Materi</label>
                <textarea 
                  value={desc} 
                  rows={3}
                  onChange={e => setDesc(e.target.value)}
                  placeholder="Tuliskan petunjuk umum materi pembelajaran ini..."
                  className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-xs focus:border-yellow-500 outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowAddCourse(false)}
                  className="px-4 py-2 bg-zinc-950 hover:bg-zinc-850 text-white rounded-lg text-xs font-bold transition cursor-pointer"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-yellow-500 text-black hover:bg-yellow-400 rounded-lg text-xs font-bold transition cursor-pointer"
                >
                  Simpan Kategori
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Existing courses display */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {materials.map(mat => (
            <div key={mat.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between hover:border-zinc-700 transition">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className={`p-1 px-2 rounded text-[10px] font-black uppercase ${mat.category === 'KELAS X' ? 'bg-amber-500/10 text-amber-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                    {mat.category}
                  </span>
                  <button 
                    onClick={() => handleDeleteCourse(mat.id)}
                    className="p-1 hover:bg-zinc-800 text-zinc-500 hover:text-red-500 rounded transition cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <h4 className="font-extrabold text-white text-base tracking-tight">{mat.title}</h4>
                <p className="text-xs text-zinc-400 leading-snug">{mat.description}</p>
                
                {/* Submaterials indicator counter */}
                <div className="pt-2 text-[11px] text-zinc-500 font-mono uppercase">
                  Sub-Syllabus: <strong className="text-white">{mat.subMaterials.length} Topik</strong> | Group: <span className="text-yellow-500 font-semibold">{mat.groupName}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>

    </div>
  );
}
