import React, { useRef } from 'react';
import { IssuedCertificate } from '../types';
import { Award, CheckCircle, Printer, ShieldCheck, X } from 'lucide-react';

interface CertTemplateProps {
  certificate: IssuedCertificate;
  onClose: () => void;
}

export default function CertTemplate({ certificate, onClose }: CertTemplateProps) {
  const printAreaRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    // Elegant browser print layout
    const printContent = printAreaRef.current?.innerHTML;
    const originalContent = document.body.innerHTML;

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
            padding: 0 !important;
            margin: 0 !important;
          }
        }
      `;
      document.head.appendChild(style);
      window.print();
      style.remove();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 overflow-y-auto backdrop-blur-sm">
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-4xl overflow-hidden shadow-2xl relative block animate-in fade-in zoom-in duration-200">
        
        {/* Header Options */}
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-950 no-print">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-400" />
            <span className="font-semibold text-white text-sm md:text-base">Sertifikat Digital Kompetensi</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-yellow-500 hover:bg-yellow-400 text-black font-medium rounded-lg text-xs md:text-sm transition-all shadow-md cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              Cetak / Unduh PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-lg transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Certificate Rendering Box */}
        <div className="p-4 md:p-8 bg-zinc-900 overflow-x-auto flex justify-center">
          <div 
            ref={printAreaRef}
            className="print-container bg-white text-zinc-900 p-8 md:p-12 border-[12px] border-double border-zinc-950 shadow-lg relative w-[1000px] h-[700px] flex flex-col justify-between"
            style={{ minWidth: '950px' }}
          >
            {/* Visual Guilloche Border Simulation Cover */}
            <div className="absolute inset-2 border-2 border-amber-500 pointer-events-none opacity-80"></div>
            <div className="absolute inset-4 border border-zinc-300 pointer-events-none"></div>

            {/* Top Corner Details */}
            <div className="flex justify-between items-start z-10">
              <div className="text-left">
                <p className="font-mono text-[9px] uppercase tracking-wider text-zinc-500">TABMUSAKE V2 ACADEMY</p>
                <p className="font-mono text-xs text-yellow-600 font-bold">SEKOLAH BINAAN UNITED TRACTORS (SOBAT)</p>
              </div>
              <div className="text-right flex items-center gap-1.5 text-emerald-700 font-semibold font-mono text-xs">
                <ShieldCheck className="h-4 w-4" />
                VERIFIED TECHNICAL PORTAL
              </div>
            </div>

            {/* Main Badge / Institutional Title */}
            <div className="text-center my-2 z-10">
              <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-zinc-600">Sertifikat Kelulusan</h2>
              <h1 className="text-3xl font-extrabold uppercase tracking-tight text-zinc-900 mt-1">TABMUSAKE LEARNING CENTER</h1>
              <p className="text-xs text-zinc-500 mt-1 italic">SMK Swasta Jurusan Teknik Alat Berat & Sekolah Binaan United Tractors (SOBAT)</p>
              
              <div className="w-24 h-1 bg-amber-500 mx-auto mt-4"></div>
            </div>

            {/* Recipient Details */}
            <div className="text-center my-4 z-10">
              <p className="text-sm tracking-wide text-zinc-600">Sertifikat ini dengan bangga diberikan atas pencapaian luar biasa kepada:</p>
              <h3 className="text-4xl font-extrabold tracking-tight text-yellow-600 underline decoration-yellow-500 decoration-2 underline-offset-8 my-4 font-sans">
                {certificate.studentName}
              </h3>
              <p className="text-sm font-semibold tracking-wide text-zinc-800">
                NIS: {certificate.studentNis} | Kelas: {certificate.studentClass}
              </p>
            </div>

            {/* Achievement Text */}
            <div className="text-center max-w-2xl mx-auto z-10 px-8">
              <p className="text-sm text-zinc-600 leading-relaxed">
                Telah menyelesaikan seluruh modul pembelajaran kurikulum secara menyeluruh dengan predikat <strong className="text-black">SANGAT MEMUASKAN</strong> pada mata pelajaran Teknik Alat Berat kompetensi:
              </p>
              <h4 className="text-lg font-bold text-zinc-900 mt-2 bg-yellow-50 border-y border-yellow-200 py-1.5 px-4 rounded-md">
                {certificate.materialTitle}
              </h4>
            </div>

            {/* QR Verification and Signatures Bottom Block */}
            <div className="flex justify-between items-end border-t border-zinc-200 pt-6 z-10 mt-4">
              {/* Left Side: Serial & Verification QR simulation block */}
              <div className="flex items-center gap-4">
                <div className="p-1 px-1.5 border border-zinc-300 rounded bg-zinc-50 flex items-center justify-center">
                  {/* Styled visual simulated QR blocks */}
                  <div className="grid grid-cols-4 gap-0.5 w-11 h-11 bg-white p-0.5">
                    <div className="bg-zinc-900 rounded-[2px]"></div><div className="bg-zinc-900 rounded-[2px]"></div><div className="bg-transparent"></div><div className="bg-zinc-900 rounded-[2px]"></div>
                    <div className="bg-transparent"></div><div className="bg-zinc-900 rounded-[2px]"></div><div className="bg-zinc-900 rounded-[2px]"></div><div className="bg-transparent"></div>
                    <div className="bg-zinc-900 rounded-[2px]"></div><div className="bg-transparent"></div><div className="bg-zinc-900 rounded-[2px]"></div><div className="bg-zinc-900 rounded-[2px]"></div>
                    <div className="bg-zinc-900 rounded-[2px]"></div><div className="bg-zinc-900 rounded-[2px]"></div><div className="bg-transparent"></div><div className="bg-zinc-900 rounded-[2px]"></div>
                  </div>
                </div>
                <div className="text-left">
                  <p className="text-[10px] text-zinc-500 font-mono">No. Seri: {certificate.serialNumber}</p>
                  <p className="text-[10px] text-zinc-500 font-mono">Kode Verif: <span className="text-zinc-900 font-bold">{certificate.verificationCode}</span></p>
                  <p className="text-[10px] text-zinc-400 font-mono">Issued: {certificate.dateIssued}</p>
                </div>
              </div>

              {/* Center Stamp simulation */}
              <div className="hidden md:flex flex-col items-center justify-center relative -bottom-2">
                <div className="w-16 h-16 border-4 border-dashed border-yellow-500/30 rounded-full flex items-center justify-center absolute rotate-12">
                  <p className="text-[8px] font-bold text-yellow-600/50 uppercase text-center tracking-tighter">TABMUSAKE<br/>STAMP</p>
                </div>
                <p className="text-[9px] text-zinc-400 uppercase font-mono tracking-widest mt-6">ACCREDITED PORTAL</p>
              </div>

              {/* Right Side: Signature Block */}
              <div className="text-right">
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-4">Kepala Program Kategori Alat Berat</p>
                <div className="relative inline-block px-4">
                  {/* Digital Signature Simulated Vector */}
                  <span className="font-mono text-zinc-300 text-xs absolute -top-3 left-0">Digital Signature</span>
                  <p className="font-sans font-bold text-emerald-800 italic relative z-10 tracking-widest text-sm lg:text-base underline decoration-zinc-900">
                    {certificate.digitalSignature}
                  </p>
                </div>
                <p className="text-[10px] text-zinc-400 mt-1 font-mono">NIP. 19780512 200501 1 002</p>
              </div>
            </div>

          </div>
        </div>

        {/* Informative footer */}
        <div className="p-4 bg-zinc-950 border-t border-zinc-800 flex flex-col md:flex-row items-center justify-between gap-4 no-print">
          <p className="text-xs text-zinc-500 text-center md:text-left">
            Diterbitkan oleh TABMUSAKE Learning Center. Silakan cetak dengan kertas ukuran Letter/A4 Lanskap untuk arsip fisik atau lampiran lamaran kerja.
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
              className="flex items-center gap-1.5 px-4 py-2 bg-zinc-805 hover:bg-zinc-800 border border-zinc-700 text-white font-extrabold rounded-lg text-xs uppercase tracking-wider transition shadow-md cursor-pointer"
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
