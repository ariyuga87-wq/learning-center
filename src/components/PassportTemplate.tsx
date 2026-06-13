import React, { useRef, useState } from 'react';
import { SkillPassport } from '../types';
import { Award, BookOpen, Check, FileText, Printer, Shield, User, X, Clock, AlertTriangle } from 'lucide-react';

interface PassportTemplateProps {
  passport: SkillPassport;
  onClose: () => void;
}

export default function PassportTemplate({ passport, onClose }: PassportTemplateProps) {
  const printAreaRef = useRef<HTMLDivElement>(null);
  const [photoUrl, setPhotoUrl] = useState<string>('');

  const handlePrint = () => {
    const printContent = printAreaRef.current?.innerHTML;
    if (printContent) {
      const style = document.createElement('style');
      style.innerHTML = `
        @media print {
          body {
            background: white !important;
            color: black !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .no-print {
            display: none !important;
          }
          .print-container {
            width: 100% !important;
            max-width: 100% !important;
            box-shadow: none !important;
            border: none !important;
            padding: 20px !important;
            margin: 0 !important;
          }
        }
      `;
      document.head.appendChild(style);
      window.print();
      style.remove();
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        if (uploadEvent.target?.result) {
          setPhotoUrl(uploadEvent.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4 overflow-y-auto backdrop-blur-sm">
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-4xl overflow-hidden shadow-2xl block relative animate-in fade-in zoom-in duration-200">
        
        {/* Top Control Bar */}
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-950 no-print">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-yellow-500" />
            <span className="font-semibold text-white text-sm md:text-base">Skill Passport Transkrip Digital</span>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg text-xs font-semibold cursor-pointer transition">
              <User className="h-3.5 w-3.5 text-yellow-500" />
              Unggah Foto Formal
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-yellow-500 hover:bg-yellow-400 text-black font-extrabold rounded-lg text-xs md:text-sm transition shadow-md cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              Cetak PDF / Paspor
            </button>
            <button
              onClick={onClose}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-extrabold rounded-lg text-xs md:text-sm transition shadow-md cursor-pointer"
            >
              <X className="h-4 w-4" />
              Kembali
            </button>
          </div>
        </div>

        {/* Passport Content Box */}
        <div className="p-4 md:p-8 bg-zinc-900 flex justify-center overflow-x-auto">
          <div 
            ref={printAreaRef}
            className="print-container bg-white text-zinc-900 p-8 md:p-12 border-8 border-double border-zinc-900 shadow-lg relative w-[800px] flex flex-col justify-between"
            style={{ minWidth: '750px', minHeight: '1050px' }}
          >
            {/* Guilloche inner framing wrapper */}
            <div className="absolute inset-2 border-2 border-yellow-600 pointer-events-none opacity-45"></div>

            {/* Passport Banner Header */}
            <div className="text-center border-b-4 border-zinc-950 pb-6 mb-6">
              <p className="font-mono text-xs uppercase tracking-widest text-zinc-500 font-bold">REPUBLIK INDONESIA - DIKDASMEN</p>
              <h1 className="text-2xl font-black uppercase tracking-tight text-zinc-900 mt-1">PASPOR KOMPETENSI TEKNIK ALAT BERAT</h1>
              <h2 className="text-sm font-bold text-yellow-600 uppercase tracking-widest">TABMUSAKE LEARNING PASSPORT v2</h2>
              <p className="text-xs text-zinc-500 mt-1 italic">Industrial Quality Verification & Competency Tracker</p>
            </div>

            {/* Middle Section: Biodata & Photo */}
            <div className="grid grid-cols-12 gap-6 items-start my-4">
              
              {/* Photo Box Block */}
              <div className="col-span-4 flex flex-col items-center">
                <div className="w-36 h-48 border-4 border-zinc-900 bg-zinc-100 flex flex-col items-center justify-center relative overflow-hidden shadow-inner">
                  {photoUrl ? (
                    <img src={photoUrl} alt="Formal Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center justify-center p-3 text-center">
                      <User className="h-10 w-10 text-zinc-300 mb-1" />
                      <p className="text-[10px] text-zinc-400 uppercase font-bold">Pasfoto 3x4 Siswa</p>
                    </div>
                  )}
                  {/* Photo overlay stamp simulation */}
                  <div className="absolute bottom-2 -left-3 w-20 h-20 border-2 border-dashed border-zinc-950/20 rounded-full flex items-center justify-center rotate-45 pointer-events-none">
                    <span className="text-[7px] text-zinc-950/20 font-bold uppercase">STAMPED</span>
                  </div>
                </div>
                <p className="text-[9px] text-zinc-400 uppercase font-mono mt-2 tracking-widest">FOTO RESMI SISWA</p>
              </div>

              {/* Identity Details */}
              <div className="col-span-8 space-y-2 text-sm text-zinc-800">
                <h3 className="text-xs uppercase font-extrabold tracking-widest text-zinc-500 border-b border-zinc-300 pb-1">Keterangan Diri Pemegang Paspor</h3>
                <table className="w-full text-xs lg:text-sm">
                  <tbody>
                    <tr>
                      <td className="py-1 font-bold text-zinc-500 uppercase w-32">Nama Lengkap</td>
                      <td className="py-1">:</td>
                      <td className="py-1 font-extrabold text-zinc-900 text-base">{passport.fullName}</td>
                    </tr>
                    <tr>
                      <td className="py-1 font-bold text-zinc-500 uppercase">NIS (Siswa)</td>
                      <td className="py-1">:</td>
                      <td className="py-1 font-mono text-zinc-950">{passport.nis}</td>
                    </tr>
                    <tr>
                      <td className="py-1 font-bold text-zinc-500 uppercase">Tingkat Kelas</td>
                      <td className="py-1">:</td>
                      <td className="py-1 text-zinc-800">{passport.kelas}</td>
                    </tr>
                    <tr>
                      <td className="py-1 font-bold text-zinc-500 uppercase">Program Ahli</td>
                      <td className="py-1">:</td>
                      <td className="py-1 text-zinc-800">{passport.jurusan}</td>
                    </tr>
                    <tr>
                      <td className="py-1 font-bold text-zinc-500 uppercase">Sekolah Penguji</td>
                      <td className="py-1">:</td>
                      <td className="py-1 font-semibold text-zinc-800">SMK Swasta Teknik TAB - Sekolah Binaan United Tractors (SOBAT)</td>
                    </tr>
                  </tbody>
                </table>
              </div>

            </div>

            {/* Completed competencies table */}
            <div className="my-4 flex-1">
              <h3 className="text-xs uppercase font-extrabold tracking-widest text-zinc-500 border-b border-zinc-300 pb-1.5 mb-2.5">
                I. Daftar Unit Kompetensi (Competency Logbook)
              </h3>
              
              {passport.skills.length === 0 ? (
                <div className="text-center py-6 border border-dashed border-zinc-200 rounded-lg">
                  <p className="text-xs text-zinc-400 italic">Belum ada kompetensi sub-materi yang diselesaikan siswa ini.</p>
                </div>
              ) : (
                <div className="border border-zinc-900 rounded overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-zinc-950 text-white text-[10px] font-mono uppercase tracking-wider">
                        <th className="p-2 border-r border-zinc-800 text-center w-8">No</th>
                        <th className="p-2 border-r border-zinc-800 w-36">Kategori / Group</th>
                        <th className="p-2 border-r border-zinc-800">Nama Unit Kompetensi</th>
                        <th className="p-2 border-r border-zinc-800 text-center w-24">Skor Quizizz</th>
                        <th className="p-2 border-r border-zinc-800 text-center w-16">XP</th>
                        <th className="p-2 border-r border-zinc-800 text-center w-24">Tanggal Selesai</th>
                        <th className="p-2 text-center w-20">Verifikasi</th>
                      </tr>
                    </thead>
                    <tbody className="text-[11px] divide-y divide-zinc-200">
                      {passport.skills.map((skill, index) => (
                        <tr key={index} className="hover:bg-zinc-50">
                          <td className="p-2 border-r border-zinc-200 text-center font-mono font-bold">{index + 1}</td>
                          <td className="p-2 border-r border-zinc-200 font-bold text-yellow-700 capitalize">{skill.groupName.toLowerCase()}</td>
                          <td className="p-2 border-r border-zinc-200 font-semibold text-zinc-900">{skill.subMaterialTitle}</td>
                          <td className="p-2 border-r border-zinc-200 text-center font-mono font-bold text-indigo-700">
                            {skill.score !== undefined && skill.score !== null ? `${skill.score}%` : '—'}
                          </td>
                          <td className="p-2 border-r border-zinc-200 text-center text-emerald-700 font-mono font-bold">+{skill.xpEarned}</td>
                          <td className="p-2 border-r border-zinc-200 text-center font-mono text-zinc-500">{skill.completedAt}</td>
                          <td className="p-2 text-center font-bold">
                            {skill.status === 'PENDING' ? (
                              <span className="flex items-center justify-center gap-0.5 font-mono text-[9px] uppercase bg-amber-50 border border-amber-200 text-amber-700 py-0.5 rounded px-1">
                                <Clock className="h-2.5 w-2.5" /> PENDING
                              </span>
                            ) : skill.status === 'REJECTED' ? (
                              <span className="flex items-center justify-center gap-0.5 font-mono text-[9px] uppercase bg-rose-50 border border-rose-200 text-rose-700 py-0.5 rounded px-1">
                                <AlertTriangle className="h-2.5 w-2.5" /> REJECTED
                              </span>
                            ) : (
                              <span className="flex items-center justify-center gap-0.5 font-mono text-[9px] uppercase bg-emerald-50 border border-emerald-200 text-emerald-700 py-0.5 rounded px-1">
                                <Check className="h-2.5 w-2.5" /> PASSED
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Badges system achievement row */}
            <div className="my-4">
              <h3 className="text-xs uppercase font-extrabold tracking-widest text-zinc-500 border-b border-zinc-300 pb-1.5 mb-2.5">
                II. Lencana Spesialisasi Keahlian (Badges Earned)
              </h3>
              {passport.earnedBadges.length === 0 ? (
                <p className="text-xs text-zinc-400 italic">Belum ada lencana yang diperoleh dalam sistem.</p>
              ) : (
                <div className="flex flex-wrap gap-2.5">
                  {passport.earnedBadges.map((badge) => (
                    <div 
                      key={badge.id}
                      className="flex items-center gap-1.5 p-1.5 px-3 bg-zinc-100 border border-zinc-300 rounded font-bold text-zinc-800 text-[10px] uppercase font-mono tracking-wider"
                    >
                      <Award className="h-3.5 w-3.5 text-yellow-600" />
                      {badge.title}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer validation QR and signatures */}
            <div className="flex justify-between items-end border-t-2 border-zinc-950 pt-6 mt-6">
              
              {/* Left Side: QR verification block */}
              <div className="flex items-center gap-4">
                <div className="p-1 px-1.5 border border-zinc-300 rounded bg-zinc-50 flex items-center justify-center">
                  <div className="grid grid-cols-4 gap-0.5 w-11 h-11 bg-white p-0.5">
                    <div className="bg-zinc-900 rounded-[2px]"></div><div className="bg-zinc-900 rounded-[2px]"></div><div className="bg-transparent"></div><div className="bg-zinc-900 rounded-[2px]"></div>
                    <div className="bg-transparent"></div><div className="bg-zinc-900 rounded-[2px]"></div><div className="bg-zinc-900 rounded-[2px]"></div><div className="bg-transparent"></div>
                    <div className="bg-zinc-900 rounded-[2px]"></div><div className="bg-transparent"></div><div className="bg-zinc-900 rounded-[2px]"></div><div className="bg-zinc-900 rounded-[2px]"></div>
                    <div className="bg-zinc-900 rounded-[2px]"></div><div className="bg-zinc-900 rounded-[2px]"></div><div className="bg-transparent"></div><div className="bg-zinc-900 rounded-[2px]"></div>
                  </div>
                </div>
                <div className="text-left">
                  <p className="text-[9px] text-zinc-500 font-mono font-bold uppercase">OFFICIAL QR VERIFICATION</p>
                  <p className="text-[9px] text-zinc-400 font-mono">Kode Paspor: {passport.verificationCode}</p>
                  <p className="text-[9px] text-zinc-400 font-mono">Copyright TABMUSAKE LMS</p>
                </div>
              </div>

              {/* Right Side: High master signature */}
              <div className="text-right">
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">Tanda Tangan Kepala Sekolah Penguji</p>
                <div className="h-10"></div> {/* Space for signature stamp */}
                <p className="font-sans font-bold text-zinc-900 text-xs md:text-sm underline">
                  Ari Yuga Aswara, M.Pd
                </p>
                <p className="text-[9px] text-zinc-500 font-mono">Program Studi Alat Berat</p>
              </div>

            </div>

          </div>
        </div>

        {/* Action warning */}
        <div className="p-4 bg-zinc-950 border-t border-zinc-800 flex flex-col md:flex-row items-center justify-between gap-4 no-print">
          <p className="text-xs text-zinc-500 text-center md:text-left">
            Diterbikan secara elektronik oleh Portal TABMUSAKE v2. Dapat diajukan sebagai lampiran pendaftaran PKL, magang industri United Tractors, atau CV ATS.
          </p>
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-black font-extrabold rounded-lg text-xs uppercase tracking-wider transition shadow-md cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              Cetak PDF
            </button>
            <button
              onClick={onClose}
              className="flex items-center gap-1.5 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white font-extrabold rounded-lg text-xs uppercase tracking-wider transition shadow-md cursor-pointer"
            >
              <X className="h-4 w-4 text-rose-500" />
              Kembali
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
