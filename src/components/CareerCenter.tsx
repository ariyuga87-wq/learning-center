import React, { useState, useEffect } from 'react';
import { ExternalLink, Video, FileText, Briefcase, Sparkles, Plus, Trash2, Edit } from 'lucide-react';

interface InterviewPrep {
  id: string;
  title: string;
  url: string;
  type: 'YOUTUBE' | 'WEBINAR' | 'DOCUMENT';
  description: string;
}

interface AtsAsset {
  id: string;
  title: string;
  url: string;
  type: 'CANVA' | 'TUTORIAL' | 'VIDEO';
  description: string;
}

export default function CareerCenter({ userRole }: { userRole: 'ADMIN' | 'GURU' | 'SISWA' }) {
  // Persistence in localStorage
  const [interviews, setInterviews] = useState<InterviewPrep[]>([]);
  const [atsAssets, setAtsAssets] = useState<AtsAsset[]>([]);

  // Input modal state for Gurus/Admins to add or modify items
  const [showAddPrepModal, setShowAddPrepModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newType, setNewType] = useState<'YOUTUBE' | 'WEBINAR' | 'DOCUMENT'>('YOUTUBE');
  const [newDesc, setNewDesc] = useState('');

  const [showAddAtsModal, setShowAddAtsModal] = useState(false);
  const [atsTitle, setAtsTitle] = useState('');
  const [atsUrl, setAtsUrl] = useState('');
  const [atsType, setAtsType] = useState<'CANVA' | 'TUTORIAL' | 'VIDEO'>('CANVA');
  const [atsDesc, setAtsDesc] = useState('');

  useEffect(() => {
    // Initial seeds
    const defaultInterviews: InterviewPrep[] = [
      {
        id: 'int_1',
        title: 'Rahasia Menjawab Pertanyaan "Ceritakan Diri Anda" Saat Interview Alat Berat',
        url: 'https://www.youtube.com/watch?v=kYv_8nE19U0',
        type: 'YOUTUBE',
        description: 'Video panduan taktis menyusun pitch perkenalan diri profesional bagi pemula di bidang teknik.'
      },
      {
        id: 'int_2',
        title: 'Webinar Persiapan Seleksi Kerja - PT Pama Persada Nusantara & Komatsu Group',
        url: 'https://www.youtube.com/watch?v=FOf6k9b5l-U',
        type: 'WEBINAR',
        description: 'Materi rekaman bedah kualifikasi dan standar penerimaan rekrutmen mekanik baru.'
      }
    ];

    const defaultAts: AtsAsset[] = [
      {
        id: 'ats_1',
        title: 'Template CV ATS Resmi Teknik Alat Berat',
        url: 'https://www.canva.com/templates/EAFK06p7I0Y-ats-resume-blue/',
        type: 'CANVA',
        description: 'Tinggal salin dan isi dengan riwayat PKL sekolah, sertifikasi, serta lencana keahlian Anda!'
      },
      {
        id: 'ats_2',
        title: 'Panduan Menulis Riwayat Kerja & PKL bagi Siswa SMK di CV ATS',
        url: 'https://example.com/ats-smk-guide.pdf',
        type: 'TUTORIAL',
        description: 'Ebook tutorial ringkas melukiskan keahlian hands-on perbaikan silinder hidrolik agar terbaca robot rekruter.'
      },
      {
        id: 'ats_3',
        title: 'Video Tutorial Mendesain CV ATS Friendly via HP',
        url: 'https://www.youtube.com/watch?v=uDPl8X0P920',
        type: 'VIDEO',
        description: 'Video langkah demi langkah menyusun portofolio portir teknik menggunakan perangkat seluler.'
      }
    ];

    const storedInt = localStorage.getItem('tabmusake_career_interviews');
    const storedAts = localStorage.getItem('tabmusake_career_ats');

    if (storedInt) {
      setInterviews(JSON.parse(storedInt));
    } else {
      localStorage.setItem('tabmusake_career_interviews', JSON.stringify(defaultInterviews));
      setInterviews(defaultInterviews);
    }

    if (storedAts) {
      setAtsAssets(JSON.parse(storedAts));
    } else {
      localStorage.setItem('tabmusake_career_ats', JSON.stringify(defaultAts));
      setAtsAssets(defaultAts);
    }
  }, []);

  const saveInterviews = (updated: InterviewPrep[]) => {
    localStorage.setItem('tabmusake_career_interviews', JSON.stringify(updated));
    setInterviews(updated);
  };

  const saveAtsAssets = (updated: AtsAsset[]) => {
    localStorage.setItem('tabmusake_career_ats', JSON.stringify(updated));
    setAtsAssets(updated);
  };

  const handleAddPrep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newUrl) return;

    const item: InterviewPrep = {
      id: `int_${Date.now()}`,
      title: newTitle,
      url: newUrl,
      type: newType,
      description: newDesc
    };

    const updated = [...interviews, item];
    saveInterviews(updated);

    // Reset input fields
    setNewTitle('');
    setNewUrl('');
    setNewDesc('');
    setShowAddPrepModal(false);
  };

  const handleAddAts = (e: React.FormEvent) => {
    e.preventDefault();
    if (!atsTitle || !atsUrl) return;

    const item: AtsAsset = {
      id: `ats_${Date.now()}`,
      title: atsTitle,
      url: atsUrl,
      type: atsType,
      description: atsDesc
    };

    const updated = [...atsAssets, item];
    saveAtsAssets(updated);

    // Reset input fields
    setAtsTitle('');
    setAtsUrl('');
    setAtsDesc('');
    setShowAddAtsModal(false);
  };

  const handleDeletePrep = (id: string) => {
    if (confirm('Hapus materi wawancara kerja ini?')) {
      const updated = interviews.filter(i => i.id !== id);
      saveInterviews(updated);
    }
  };

  const handleDeleteAts = (id: string) => {
    if (confirm('Hapus aset ATS ini?')) {
      const updated = atsAssets.filter(a => a.id !== id);
      saveAtsAssets(updated);
    }
  };

  return (
    <div className="space-y-8" id="menu-karir-section">
      
      {/* Title section */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-6 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 z-10">
          <div className="flex items-center gap-2">
            <span className="p-1 px-2.5 bg-yellow-500 text-black text-xs font-bold rounded uppercase tracking-wider">CAREER TRACK</span>
            <Sparkles className="h-4 w-4 text-amber-400 animate-pulse" />
          </div>
          <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight">Kesiapan Karir & Rekrutmen Kerja</h2>
          <p className="text-xs md:text-sm text-zinc-400">Portal penunjang kelulusan, seleksi psikometri industri, CV ATS, dan asahan teknis wawancara industri.</p>
        </div>
        <Briefcase className="absolute right-4 top-4 h-24 w-24 text-zinc-900/40 -z-0 pointer-events-none" />
      </div>

      {/* Online Psychometrics Panel */}
      <section className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 md:p-6 space-y-6">
        <div>
          <h3 className="text-lg font-bold text-white uppercase tracking-tight flex items-center gap-2 border-l-4 border-yellow-500 pl-2">
            1. Simulasi Psikotes Online Industri
          </h3>
          <p className="text-xs text-zinc-400 mt-1">Mengukur kelayakan kognitif berdasarkan standar tes psikometri BUMN dan perseroan alat berat.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Verbal Capability */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3.5 hover:border-zinc-700 transition">
            <h4 className="font-bold text-amber-400 uppercase tracking-wider text-xs border-b border-zinc-800 pb-2">Kemampuan Verbal</h4>
            <div className="space-y-2">
              <a 
                href="https://tepad.id/makna-kata" 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center justify-between p-2 px-3 bg-zinc-950 hover:bg-zinc-850 text-white rounded-lg text-xs font-medium border border-zinc-850 hover:border-zinc-750 transition cursor-pointer"
              >
                <span>Materi & Tes Makna Kata</span>
                <ExternalLink className="h-3 w-3 text-zinc-500" />
              </a>
              <a 
                href="https://tepad.id/tes-analogi" 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center justify-between p-2 px-3 bg-zinc-950 hover:bg-zinc-850 text-white rounded-lg text-xs font-medium border border-zinc-850 hover:border-zinc-750 transition cursor-pointer"
              >
                <span>Tes Analogi Hubungan</span>
                <ExternalLink className="h-3 w-3 text-zinc-500" />
              </a>
              <a 
                href="https://tepad.id/tes-wacana" 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center justify-between p-2 px-3 bg-zinc-950 hover:bg-zinc-850 text-white rounded-lg text-xs font-medium border border-zinc-850 hover:border-zinc-750 transition cursor-pointer"
              >
                <span>Pemahaman Wacana</span>
                <ExternalLink className="h-3 w-3 text-zinc-500" />
              </a>
              <a 
                href="https://tepad.id/tes-silogisme" 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center justify-between p-2 px-3 bg-zinc-950 hover:bg-zinc-850 text-white rounded-lg text-xs font-medium border border-zinc-850 hover:border-zinc-750 transition cursor-pointer"
              >
                <span>Penarikan Logika Silogisme</span>
                <ExternalLink className="h-3 w-3 text-zinc-500" />
              </a>
            </div>
          </div>

          {/* Numerical Capability */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3.5 hover:border-zinc-700 transition">
            <h4 className="font-bold text-yellow-500 uppercase tracking-wider text-xs border-b border-zinc-800 pb-2">Kemampuan Numerikal</h4>
            <div className="space-y-2">
              <a 
                href="https://tepad.id/tes-deret-angka" 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center justify-between p-2 px-3 bg-zinc-950 hover:bg-zinc-850 text-white rounded-lg text-xs font-medium border border-zinc-850 hover:border-zinc-750 transition cursor-pointer"
              >
                <span>Tes Deret Angka Pola</span>
                <ExternalLink className="h-3 w-3 text-zinc-500" />
              </a>
              <a 
                href="https://tepad.id/tes-aritmatika" 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center justify-between p-2 px-3 bg-zinc-950 hover:bg-zinc-850 text-white rounded-lg text-xs font-medium border border-zinc-850 hover:border-zinc-750 transition cursor-pointer"
              >
                <span>Tes Aritmatika Sosial</span>
                <ExternalLink className="h-3 w-3 text-zinc-500" />
              </a>
              <a 
                href="https://tepad.id/tes-aljabar" 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center justify-between p-2 px-3 bg-zinc-950 hover:bg-zinc-850 text-white rounded-lg text-xs font-medium border border-zinc-850 hover:border-zinc-750 transition cursor-pointer"
              >
                <span>Tes Aljabar Dasar / Variabel</span>
                <ExternalLink className="h-3 w-3 text-zinc-500" />
              </a>
            </div>
          </div>

          {/* Spatial Capability */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3.5 hover:border-zinc-700 transition">
            <h4 className="font-bold text-amber-500 uppercase tracking-wider text-xs border-b border-zinc-800 pb-2">Kemampuan Spasial</h4>
            <div className="space-y-2">
              <a 
                href="https://tepad.id/tes-pola-gambar" 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center justify-between p-2 px-3 bg-zinc-950 hover:bg-zinc-850 text-white rounded-lg text-xs font-medium border border-zinc-850 hover:border-zinc-750 transition cursor-pointer"
              >
                <span>Tes Pola & Rotasi Gambar</span>
                <ExternalLink className="h-3 w-3 text-zinc-500" />
              </a>
              <a 
                href="https://tepad.id/tes-matriks" 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center justify-between p-2 px-3 bg-zinc-950 hover:bg-zinc-850 text-white rounded-lg text-xs font-medium border border-zinc-850 hover:border-zinc-750 transition cursor-pointer"
              >
                <span>Tes Matriks Gambar</span>
                <ExternalLink className="h-3 w-3 text-zinc-500" />
              </a>
              <a 
                href="https://tepad.id/tes-diagram" 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center justify-between p-2 px-3 bg-zinc-950 hover:bg-zinc-850 text-white rounded-lg text-xs font-medium border border-zinc-850 hover:border-zinc-750 transition cursor-pointer"
              >
                <span>Tes Diagram Logis</span>
                <ExternalLink className="h-3 w-3 text-zinc-500" />
              </a>
            </div>
          </div>

        </div>
      </section>

      {/* Interview Prep section */}
      <section className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 md:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white uppercase tracking-tight flex items-center gap-2 border-l-4 border-yellow-500 pl-2">
              2. Asahan Wawancara Kerja (Interview Prep)
            </h3>
            <p className="text-xs text-zinc-400 mt-1">Panduan praktis, materi webinar HRD, dan video simulasi dialog perekrut kerja.</p>
          </div>
          {(userRole === 'GURU' || userRole === 'ADMIN') && (
            <button
              onClick={() => setShowAddPrepModal(true)}
              className="flex items-center gap-1 bg-yellow-500 hover:bg-yellow-400 text-black py-1.5 px-3 rounded-lg text-xs font-bold transition cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah Konten
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {interviews.map(prep => (
            <div key={prep.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between hover:border-zinc-700 transition">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className={`p-1 px-2 text-[10px] uppercase font-bold rounded ${prep.type === 'YOUTUBE' ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                    {prep.type}
                  </span>
                  {(userRole === 'GURU' || userRole === 'ADMIN') && (
                    <button 
                      onClick={() => handleDeletePrep(prep.id)}
                      className="p-1 hover:bg-zinc-800 text-zinc-500 hover:text-red-500 rounded transition cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <h4 className="font-bold text-white text-sm md:text-base tracking-tight leading-snug">{prep.title}</h4>
                <p className="text-xs text-zinc-400">{prep.description}</p>
              </div>
              <div className="pt-4 border-t border-zinc-800 mt-4 flex items-center justify-between">
                <span className="text-[10px] text-yellow-500 font-bold uppercase tracking-wider flex items-center gap-1">
                  <Video className="h-3.5 w-3.5 text-yellow-500" />
                  Materi Rekomendasi Guru
                </span>
                <a
                  href={prep.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 p-1 px-3 bg-yellow-500/10 hover:bg-yellow-500 text-yellow-500 hover:text-black font-semibold text-xs rounded-lg transition cursor-pointer"
                >
                  Buka Pelajaran
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CV ATS Template section */}
      <section className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 md:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white uppercase tracking-tight flex items-center gap-2 border-l-4 border-yellow-500 pl-2">
              3. Berkas CV Lamaran Kerja ATS-Friendly
            </h3>
            <p className="text-xs text-zinc-400 mt-1">Salin contoh berkas, template Canva ATS, dan ikuti tutorial penyusunan instan.</p>
          </div>
          {(userRole === 'GURU' || userRole === 'ADMIN') && (
            <button
              onClick={() => setShowAddAtsModal(true)}
              className="flex items-center gap-1 bg-yellow-500 hover:bg-yellow-400 text-black py-1.5 px-3 rounded-lg text-xs font-bold transition cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah Template
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {atsAssets.map(asset => (
            <div key={asset.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between hover:border-zinc-700 transition">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className={`p-1 px-2 text-[10px] uppercase font-bold rounded ${
                    asset.type === 'CANVA' ? 'bg-indigo-500/10 text-indigo-400' :
                    asset.type === 'TUTORIAL' ? 'bg-amber-500/10 text-amber-500' : 'bg-red-500/10 text-red-500'
                  }`}>
                    {asset.type}
                  </span>
                  {(userRole === 'GURU' || userRole === 'ADMIN') && (
                    <button 
                      onClick={() => handleDeleteAts(asset.id)}
                      className="p-1 hover:bg-zinc-800 text-zinc-500 hover:text-red-500 rounded transition cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <h4 className="font-bold text-white text-sm tracking-tight leading-snug">{asset.title}</h4>
                <p className="text-xs text-zinc-400">{asset.description}</p>
              </div>
              <div className="pt-4 border-t border-zinc-800 mt-4">
                <a
                  href={asset.url}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full flex items-center justify-center gap-1.5 p-2 bg-yellow-500 text-black hover:bg-yellow-400 font-bold text-xs rounded-lg transition-colors cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Unduh / Buka Tautan
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Add Wawancara Prep Modal */}
      {showAddPrepModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleAddPrep} className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl w-full max-w-md space-y-4">
            <h3 className="font-black text-white uppercase tracking-tight text-lg">Tambah Konten Wawancara</h3>
            
            <div className="space-y-1">
              <label className="text-xs text-zinc-400 font-bold uppercase">Judul Pelajaran</label>
              <input 
                type="text" 
                value={newTitle} 
                onChange={e => setNewTitle(e.target.value)}
                placeholder="Contoh: Menjawab Pertanyaan Teknis Starter" 
                required
                className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-sm focus:border-yellow-500 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-zinc-400 font-bold uppercase">Tautan Materi (YouTube/Video)</label>
              <input 
                type="url" 
                value={newUrl} 
                onChange={e => setNewUrl(e.target.value)}
                placeholder="https://youtube.com/..." 
                required
                className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-sm focus:border-yellow-500 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-zinc-400 font-bold uppercase">Kategori Media</label>
              <select 
                value={newType} 
                onChange={e => setNewType(e.target.value as any)}
                className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-sm focus:border-yellow-500 outline-none"
              >
                <option value="YOUTUBE">YouTube Video</option>
                <option value="WEBINAR">Industrial Webinar</option>
                <option value="DOCUMENT">SOP Document</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-zinc-400 font-bold uppercase">Deskripsi Ringkas</label>
              <textarea 
                value={newDesc} 
                rows={3}
                onChange={e => setNewDesc(e.target.value)}
                placeholder="Tuliskan keterangan isi pelajaran rekrutmen ini..."
                className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-sm focus:border-yellow-500 outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button 
                type="button" 
                onClick={() => setShowAddPrepModal(false)}
                className="px-4 py-2 bg-zinc-950 hover:bg-zinc-850 text-white rounded-lg text-xs font-bold transition cursor-pointer"
              >
                Batal
              </button>
              <button 
                type="submit"
                className="px-4 py-2 bg-yellow-500 text-black hover:bg-yellow-400 rounded-lg text-xs font-bold transition cursor-pointer"
              >
                Simpan Materi
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add ATS CV Template Modal */}
      {showAddAtsModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleAddAts} className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl w-full max-w-md space-y-4">
            <h3 className="font-black text-white uppercase tracking-tight text-lg">Tambah Aset CV ATS</h3>
            
            <div className="space-y-1">
              <label className="text-xs text-zinc-400 font-bold uppercase">Nama Template / Judul Tutorial</label>
              <input 
                type="text" 
                value={atsTitle} 
                onChange={e => setAtsTitle(e.target.value)}
                placeholder="Contoh: Layout Canva ATS Machinist" 
                required
                className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-sm focus:border-yellow-500 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-zinc-400 font-bold uppercase">Tautan Berkas (URL)</label>
              <input 
                type="url" 
                value={atsUrl} 
                onChange={e => setAtsUrl(e.target.value)}
                placeholder="https://canva.com/..." 
                required
                className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-sm focus:border-yellow-500 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-zinc-400 font-bold uppercase">Jenis File / Media</label>
              <select 
                value={atsType} 
                onChange={e => setAtsType(e.target.value as any)}
                className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-sm focus:border-yellow-500 outline-none"
              >
                <option value="CANVA">Canva Template</option>
                <option value="TUTORIAL">PDF Tutorial</option>
                <option value="VIDEO">Video Walk-through</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-zinc-400 font-bold uppercase">Keterangan Aset</label>
              <textarea 
                value={atsDesc} 
                rows={3}
                onChange={e => setAtsDesc(e.target.value)}
                placeholder="Tuliskan petunjuk penyuntingan template ini..."
                className="w-full bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg text-white text-sm focus:border-yellow-500 outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button 
                type="button" 
                onClick={() => setShowAddAtsModal(false)}
                className="px-4 py-2 bg-zinc-950 hover:bg-zinc-850 text-white rounded-lg text-xs font-bold transition cursor-pointer"
              >
                Batal
              </button>
              <button 
                type="submit"
                className="px-4 py-2 bg-yellow-500 text-black hover:bg-yellow-400 rounded-lg text-xs font-bold transition cursor-pointer"
              >
                Simpan Aset
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
