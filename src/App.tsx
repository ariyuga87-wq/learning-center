import React, { useState, useEffect } from 'react';
import { TabmusakeDB } from './services/db';
import { UserAccount, IssuedCertificate, SkillPassport, UserRole } from './types';
import AdminPanel from './components/AdminPanel';
import GuruPanel from './components/GuruPanel';
import SiswaPanel from './components/SiswaPanel';
import CertTemplate from './components/CertTemplate';
import PassportTemplate from './components/PassportTemplate';
import { ShieldCheck, LogOut, Key, Sparkles, Settings, Users, BookOpen, GraduationCap, Clock, Award, Hammer, Wrench } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  
  // Login fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [showDemoShortcuts, setShowDemoShortcuts] = useState(false);
  const [showPinInputForm, setShowPinInputForm] = useState(false);
  const [pinCode, setPinCode] = useState('');
  const [pinFeedback, setPinFeedback] = useState('');
  const [showCredentialsHelp, setShowCredentialsHelp] = useState(false);

  // Register fields
  const [isRegistering, setIsRegistering] = useState(false);
  const [regName, setRegName] = useState('');
  const [regNis, setRegNis] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regKelas, setRegKelas] = useState('X TAB-1');
  const [regJurusan, setRegJurusan] = useState('Teknik Alat Berat');
  const [regSuccessMsg, setRegSuccessMsg] = useState('');

  // Opened documents state (overlays)
  const [activeCert, setActiveCert] = useState<IssuedCertificate | null>(null);
  const [activePassport, setActivePassport] = useState<SkillPassport | null>(null);

  // Time ticker
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    // Check URL queries for DEMO mode
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'demo' || params.get('demo') === 'true') {
      setShowDemoShortcuts(true);
    }

    // Basic UTC time ticker
    const interval = setInterval(() => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString('id-ID'));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const usersList = TabmusakeDB.getUsers();
    const cleanInput = email.trim().toLowerCase();
    
    if (!cleanInput) {
      setLoginError('Harap masukkan Nama Lengkap Anda.');
      return;
    }

    // 1. Look for an exact match by Full Name, Email, or NIS first (high priority/safe)
    let matched = usersList.find(u => 
      u.fullName.toLowerCase() === cleanInput ||
      u.email.toLowerCase() === cleanInput ||
      (u.nis && u.nis.toLowerCase() === cleanInput)
    );
    
    // 2. If no exact match, look for loose/partial name matches safely
    if (!matched) {
      const matches = usersList.filter(u => u.fullName.toLowerCase().includes(cleanInput));
      if (matches.length > 1) {
        const nameList = matches.map((m, idx) => `${idx + 1}. ${m.fullName} (${m.kelas || 'Siswa'})`).join(' / ');
        setLoginError(`⚠️ Konflik Nama: Ditemukan ${matches.length} siswa bernama "${cleanInput}": [ ${nameList} ]. Ketik nama lengkap Anda secara tepat atau gunakan Nomor Induk Siswa (NIS) Anda agar tidak salah masuk akun lain.`);
        return;
      } else if (matches.length === 1) {
        matched = matches[0];
      }
    }

    if (matched) {
      if (matched.status === 'PENDING') {
        setLoginError('Akun Anda belum diverifikasi oleh Admin. Harap tunggu verifikasi.');
        return;
      }
      if (matched.status === 'REJECTED') {
        setLoginError('Pendaftaran akun Anda ditolak oleh Admin. Silakan hubungi prodi.');
        return;
      }

      setCurrentUser(matched);
      // Track login metrics
      const analytics = TabmusakeDB.getAnalytics();
      analytics.totalLogins += 1;
      TabmusakeDB.saveAnalytics(analytics);
    } else {
      setLoginError('Akun tidak ditemukan! Ketik nama depan/lengkap Anda dengan benar (cth: "Budi" atau "Ari Yuga").');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setRegSuccessMsg('');

    if (regPassword.length < 4) {
      setLoginError('Password minimal harus 4 karakter.');
      return;
    }

    const res = TabmusakeDB.registerStudent({
      fullName: regName,
      email: regEmail,
      nis: regNis,
      kelas: regKelas,
      jurusan: regJurusan,
      password: regPassword
    });

    if (res.success) {
      setRegSuccessMsg(res.message);
      // Clean inputs
      setRegName('');
      setRegNis('');
      setRegEmail('');
      setRegPassword('');
    } else {
      setLoginError(res.message);
    }
  };

  // Quick Account selector for testing
  const selectQuickTestAccount = (roleSelection: 'ADMIN' | 'GURU' | 'SISWA') => {
    setLoginError('');
    setIsRegistering(false);
    
    let emailToSet = '';
    let passwordToSet = '';

    if (roleSelection === 'ADMIN') {
      emailToSet = 'admin@tabmusake.id';
      passwordToSet = 'admin123';
    } else if (roleSelection === 'GURU') {
      emailToSet = 'guru@tabmusake.id';
      passwordToSet = 'guru123';
    } else if (roleSelection === 'SISWA') {
      emailToSet = 'Budi Raharjo';
      passwordToSet = 'student123';
    }

    setEmail(emailToSet);
    setPassword(passwordToSet);

    // Instant automatic login logic
    const usersList = TabmusakeDB.getUsers();
    const matched = usersList.find(u => 
      u.fullName.toLowerCase() === emailToSet.toLowerCase() ||
      u.email.toLowerCase() === emailToSet.toLowerCase()
    );
    
    if (matched) {
      setCurrentUser(matched);
      // Track login metrics
      const analytics = TabmusakeDB.getAnalytics();
      analytics.dailyVisits.push({ date: new Date().toISOString().split('T')[0], pv: 1, uv: 1 });
      TabmusakeDB.saveAnalytics(analytics);
    }
  };

  const handleSignOut = () => {
    setCurrentUser(null);
    setEmail('');
    setPassword('');
  };

  return (
    <div className="min-h-screen bg-zinc-900 text-zinc-100 flex flex-col font-sans select-none antialiased">
      
      {/* Visual background pattern grids */}
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-800/10 via-zinc-950 to-zinc-950 -z-10"></div>
      
      {/* TOP HEADER STATUS */}
      <header className="bg-zinc-950 border-b border-zinc-850 p-4 sticky top-0 z-40 shadow-lg shrink-0">
        <div className="w-full max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-500 text-black rounded-lg font-black shrink-0 relative flex items-center justify-center">
              <Wrench className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm md:text-lg font-black tracking-tight text-white uppercase leading-none">TABMUSAKE</h1>
              <p className="text-[10px] md:text-xs text-yellow-500 tracking-widest uppercase font-mono mt-0.5">LEARNING CENTER V2</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            
            {/* Realtime clock display */}
            <div className="hidden sm:flex items-center gap-1.5 font-mono text-[11px] text-zinc-400 bg-zinc-900 border border-zinc-850 p-1.5 px-3 rounded-lg leading-none">
              <Clock className="h-3.5 w-3.5 text-yellow-500" />
              <span>UTC +7: {timeStr || '10:45'}</span>
            </div>

            {/* Logout button */}
            {currentUser && (
              <div className="flex items-center gap-3">
                <span className="hidden md:inline text-xs font-mono text-zinc-500">
                  Logged as: <strong className="text-zinc-300 capitalize">{currentUser.role.toLowerCase()}</strong>
                </span>
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-1 bg-rose-500/10 hover:bg-rose-500 hover:text-white text-rose-400 p-2 md:py-1.5 md:px-3 rounded-lg text-xs font-black uppercase tracking-wider transition cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden md:inline ml-0.5">Logout</span>
                </button>
              </div>
            )}
          </div>

        </div>
      </header>

      {/* CORE BODY DOCK */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6 pb-20 overflow-y-auto">
        
        {currentUser ? (
          <div>
            {/* Multi-role render options */}
            {currentUser.role === 'ADMIN' && (
              <AdminPanel 
                currentUser={currentUser} 
                onOpenCertificate={setActiveCert} 
                onOpenPassport={setActivePassport}
              />
            )}

            {currentUser.role === 'GURU' && (
              <GuruPanel 
                currentUser={currentUser} 
                onOpenPassport={setActivePassport}
              />
            )}

            {currentUser.role === 'SISWA' && (
              <SiswaPanel 
                currentUser={currentUser} 
                onOpenCertificate={setActiveCert} 
                onOpenPassport={setActivePassport}
              />
            )}
          </div>
        ) : (
          /* LOGIN SCREEN OUTSIDE */
          <div className="max-w-xl mx-auto my-8 md:my-12">
            
            <div className="bg-zinc-950 border border-zinc-805 rounded-2xl p-6 md:p-8 space-y-6 shadow-2xl relative">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-yellow-500 rounded-t-2xl"></div>
              
              <div className="text-center space-y-2">
                <span className="p-1 px-3 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 rounded-full font-black text-[9px] uppercase tracking-widest font-mono">
                  SMK TEKNIK ALAT BERAT
                </span>
                <h2 className="text-2xl md:text-3xl font-black uppercase text-white tracking-tight">KONEKSI PORTAL AKADEMIK</h2>
                <p className="text-xs text-zinc-400 max-w-sm mx-auto">Platform pembelajaran digital kurikulum mesin diesel, hidrolik, kelistrikan, & mengemudi ekskavator.</p>
              </div>

              {loginError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs font-semibold text-rose-400 text-center animate-shake leading-snug">
                  {loginError}
                </div>
              )}

              {regSuccessMsg && (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs font-semibold text-emerald-400 leading-relaxed text-center">
                  {regSuccessMsg}
                </div>
              )}

              {isRegistering ? (
                /* REGISTRATION FORM COMPACT */
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10.5px] text-zinc-400 font-bold uppercase tracking-wider">Nama Lengkap Siswa</label>
                    <input 
                      type="text" 
                      value={regName} 
                      onChange={e => setRegName(e.target.value)}
                      placeholder="Contoh: Budi Raharjo" 
                      required
                      className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-lg text-white text-sm focus:border-yellow-500 outline-none transition"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10.5px] text-zinc-400 font-bold uppercase tracking-wider">Nomor Induk Siswa (NIS)</label>
                      <input 
                        type="text" 
                        value={regNis} 
                        onChange={e => setRegNis(e.target.value)}
                        placeholder="Contoh: 240501" 
                        required
                        className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-lg text-white text-sm focus:border-yellow-500 outline-none transition"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10.5px] text-zinc-400 font-bold uppercase tracking-wider">Tingkat Kelas</label>
                      <select
                        value={regKelas}
                        onChange={e => setRegKelas(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-lg text-white text-sm focus:border-yellow-500 outline-none transition"
                      >
                        <option value="X TAB-1">X TAB-1</option>
                        <option value="X TAB-2">X TAB-2</option>
                        <option value="XI TAB-1">XI TAB-1</option>
                        <option value="XII TAB-3">XII TAB-3</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10.5px] text-zinc-400 font-bold uppercase tracking-wider">Aliran Bidang Jurusan</label>
                    <input 
                      type="text" 
                      value={regJurusan} 
                      disabled
                      className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-lg text-zinc-500 text-sm outline-none cursor-not-allowed"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10.5px] text-zinc-400 font-bold uppercase tracking-wider">Alamat Surel (Email)</label>
                    <input 
                      type="email" 
                      value={regEmail} 
                      onChange={e => setRegEmail(e.target.value)}
                      placeholder="budi@student.id" 
                      required
                      className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-lg text-white text-sm focus:border-yellow-500 outline-none transition"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10.5px] text-zinc-400 font-bold uppercase tracking-wider">Kata Sandi (Password Baru)</label>
                    <input 
                      type="password" 
                      value={regPassword} 
                      onChange={e => setRegPassword(e.target.value)}
                      placeholder="Buat sandi minimal 4 karakter..." 
                      required
                      className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-lg text-white text-sm focus:border-yellow-500 outline-none transition"
                    />
                  </div>

                  <button 
                    type="submit"
                    className="w-full p-3 bg-yellow-500 text-black hover:bg-yellow-400 font-black uppercase text-xs tracking-wider rounded-lg transition shadow-md cursor-pointer"
                  >
                    Kirim Formulir Pendaftaran
                  </button>

                  <p className="text-xs text-center text-zinc-400 mt-2">
                    Sudah memiliki akun?{' '}
                    <button 
                      type="button" 
                      onClick={() => { setIsRegistering(false); setRegSuccessMsg(''); }}
                      className="text-yellow-500 hover:underline font-bold"
                    >
                      Koneksi Masuk
                    </button>
                  </p>
                </form>
              ) : (
                /* STANDARD SIGNIN FORM */
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10.5px] text-zinc-405 font-black uppercase tracking-wider text-yellow-500">Nama Lengkap (Siswa) atau Email (Staf)</label>
                    <input 
                      type="text" 
                      value={email} 
                      onChange={e => setEmail(e.target.value)}
                      placeholder="Ketik Nama Lengkap Anda (cth: Budi Raharjo)" 
                      required
                      className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-lg text-white text-sm focus:border-yellow-500 outline-none transition font-sans text-center font-bold tracking-wide shadow-inner text-yellow-100"
                    />
                    <p className="text-[10px] text-zinc-500 text-center font-medium mt-1">
                      🔓 Masuk instan tanpa password! Ketik nama depan/lengkap & tekan Enter.
                    </p>
                  </div>

                  <button 
                    type="submit"
                    className="w-full p-3 bg-yellow-500 hover:bg-yellow-400 text-black font-black uppercase text-xs tracking-wider rounded-lg transition shadow-xl cursor-pointer"
                  >
                    Masuk Ke Portal Belajar 🚀
                  </button>

                  <p className="text-xs text-center text-zinc-400 mt-2">
                    Calon Siswa?{' '}
                    <button 
                      type="button" 
                      onClick={() => setIsRegistering(true)}
                      className="text-yellow-500 hover:underline font-bold"
                    >
                      Registrasi Akun Baru
                    </button>
                  </p>
                </form>
              )}

              {/* Quick interactive test credentials box */}
              <div className="pt-4 border-t border-zinc-900 space-y-4 shrink-0">
                {showDemoShortcuts ? (
                  <>
                    <div className="flex items-center gap-1 text-[10px] text-emerald-500 font-black uppercase tracking-widest justify-center">
                      <span className="inline-block w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                      Jalan Pintas Akun Uji Coba Terbuka (One-Click Test)
                    </div>
                    <div className="grid grid-cols-3 gap-2.5">
                      <button
                        type="button"
                        onClick={() => selectQuickTestAccount('ADMIN')}
                        className="p-2 py-2.5 bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 hover:text-white rounded-xl text-[11px] font-black uppercase tracking-wider leading-none transition flex flex-col items-center gap-1 cursor-pointer"
                      >
                        <Settings className="h-3.5 w-3.5 text-red-400" />
                        Admin
                      </button>
                      <button
                        type="button"
                        onClick={() => selectQuickTestAccount('GURU')}
                        className="p-2 py-2.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20 hover:text-white rounded-xl text-[11px] font-black uppercase tracking-wider leading-none transition flex flex-col items-center gap-1 cursor-pointer"
                      >
                        <Users className="h-3.5 w-3.5 text-indigo-400" />
                        Guru
                      </button>
                      <button
                        type="button"
                        onClick={() => selectQuickTestAccount('SISWA')}
                        className="p-2 py-2.5 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 hover:bg-yellow-500 hover:text-black rounded-xl text-[11px] font-black uppercase tracking-wider leading-none transition flex flex-col items-center gap-1 cursor-pointer"
                      >
                        <GraduationCap className="h-3.5 w-3.5 text-yellow-500" />
                        Siswa
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowDemoShortcuts(false)}
                      className="text-[9px] text-zinc-600 hover:text-rose-400 font-mono block mx-auto py-1 text-center cursor-pointer uppercase font-bold"
                    >
                      Kunci Jalan Pintas Guru & Admin
                    </button>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-1 text-[10px] text-yellow-500/80 font-black uppercase tracking-widest justify-center">
                      <Key className="h-3.5 w-3.5" />
                      Jalan Pintas Masuk Khusus Siswa
                    </div>
                    <div className="grid grid-cols-1">
                      <button
                        type="button"
                        onClick={() => selectQuickTestAccount('SISWA')}
                        className="p-2.5 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 hover:bg-yellow-500 hover:text-black rounded-xl text-[11px] font-black uppercase tracking-wider leading-none transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <GraduationCap className="h-4 w-4" /> Buka Uji Coba Siswa (Budi)
                      </button>
                    </div>

                    {showPinInputForm ? (
                      <div className="bg-zinc-950 border border-zinc-850 rounded-xl p-3.5 space-y-2.5 animate-[fadeIn_0.2s_ease-out]">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] text-yellow-500 font-extrabold uppercase tracking-wider flex items-center gap-1">
                            <Key className="h-3 w-3" /> Verifikasi PIN Penguji
                          </span>
                          <button 
                            type="button" 
                            onClick={() => { setShowPinInputForm(false); setPinFeedback(''); setPinCode(''); }}
                            className="text-[10px] text-zinc-500 hover:text-white uppercase font-bold"
                          >
                            Batal
                          </button>
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="password"
                            placeholder="Masukkan PIN (Default: 2026)..."
                            value={pinCode}
                            onChange={e => { setPinCode(e.target.value); setPinFeedback(''); }}
                            className="flex-1 bg-zinc-900 border border-zinc-800 p-2 rounded text-white text-xs outline-none focus:border-yellow-500 font-mono text-center tracking-widest"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (pinCode === '2026') {
                                setShowDemoShortcuts(true);
                                setShowPinInputForm(false);
                                setPinFeedback('');
                                setPinCode('');
                              } else {
                                setPinFeedback('Sandi PIN Salah! PIN default penguji adalah: 2026');
                              }
                            }}
                            className="px-4 bg-yellow-500 text-black hover:bg-yellow-400 font-black text-xs uppercase tracking-wider rounded"
                          >
                            Buka
                          </button>
                        </div>
                        {pinFeedback && (
                          <p className="text-[10px] text-rose-400 font-semibold text-center">{pinFeedback}</p>
                        )}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowPinInputForm(true)}
                        className="text-[9.5px] text-zinc-650 hover:text-yellow-500 font-mono block mx-auto py-1 text-center cursor-pointer uppercase font-extrabold tracking-wider transition-colors"
                      >
                        [ 🔑 Aktifkan Pintasan Mode Demo Admin/Guru ]
                      </button>
                    )}
                  </>
                )}
              </div>

              {/* Expandable Manual Credentials Help Box */}
              <div className="border-t border-zinc-900 pt-3">
                {showCredentialsHelp ? (
                  <div className="bg-zinc-950 border border-zinc-850 rounded-xl p-3.5 space-y-2.5 text-xs text-zinc-400 animate-[fadeIn_0.2s_ease-out]">
                    <div className="flex justify-between items-center border-b border-zinc-900 pb-1.5">
                      <span className="font-extrabold text-white text-[10px] uppercase tracking-wider flex items-center gap-1">
                        💡 Akun Uji Coba Bawaan Sistem
                      </span>
                      <button 
                        type="button" 
                        onClick={() => setShowCredentialsHelp(false)}
                        className="text-[9px] text-zinc-500 hover:text-white uppercase font-black"
                      >
                        Tutup
                      </button>
                    </div>
                    
                    <div className="space-y-2 font-mono text-[10.5px]">
                      <div className="p-2 bg-red-500/5 rounded border border-red-500/10">
                        <span className="block text-[8.5px] font-sans font-black tracking-wider text-red-400 uppercase">AKUN ADMINISTRATOR (Akses Penuh)</span>
                        <div className="mt-1 select-all">
                          <span>Nama Lengkap: <strong className="text-zinc-200">Admin TABMUSAKE V2</strong> (Atau ketik <strong className="text-yellow-500">Admin</strong>)</span>
                        </div>
                      </div>

                      <div className="p-2 bg-indigo-500/5 rounded border border-indigo-500/10">
                        <span className="block text-[8.5px] font-sans font-black tracking-wider text-indigo-400 uppercase">AKUN GURU (Ketua Program Keahlian / Pengajar)</span>
                        <div className="mt-1 select-all">
                          <span>Nama Lengkap: <strong className="text-zinc-200">Ari Yuga Aswara, M.Pd</strong> (Atau ketik <strong className="text-yellow-500">Ari</strong>)</span>
                        </div>
                      </div>

                      <div className="p-2 bg-yellow-500/5 rounded border border-yellow-500/10">
                        <span className="block text-[8.5px] font-sans font-black tracking-wider text-yellow-500 uppercase">AKUN SISWA (Budi - Uji Coba)</span>
                        <div className="mt-1 select-all">
                          <span>Nama Lengkap: <strong className="text-zinc-200">Budi Raharjo</strong> (Atau ketik <strong className="text-yellow-500">Budi</strong>)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowCredentialsHelp(true)}
                    className="w-full text-center text-[10px] text-zinc-500 hover:text-zinc-300 font-bold uppercase tracking-wider flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  >
                    💡 Bingung cara login? Klik untuk melihat akun guru & admin bawaan
                  </button>
                )}
              </div>

            </div>
          </div>
        )}

      </main>

      {/* DOCUMENT OVERLAYS (MODALS) */}
      {activeCert && (
        <CertTemplate 
          certificate={activeCert} 
          onClose={() => setActiveCert(null)}
        />
      )}

      {activePassport && (
        <PassportTemplate 
          passport={activePassport} 
          onClose={() => setActivePassport(null)}
        />
      )}

      {/* FOOTER */}
      <footer className="bg-zinc-950 border-t border-zinc-850 p-4 font-mono text-[9.5px] text-zinc-500 text-center uppercase tracking-widest shrink-0">
        <div className="w-full max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <span>© 1998-{new Date().getFullYear()} SMK Swasta TABMUSAKE. All industrial rights reserved.</span>
          <span className="flex items-center gap-1 select-none pointer-events-none text-zinc-600">
            <ShieldCheck className="h-4 w-4 text-emerald-600" /> INDUSTRIAL VERIFIED COMPLIANCE v2
          </span>
        </div>
      </footer>

    </div>
  );
}
