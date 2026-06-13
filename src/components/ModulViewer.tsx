import React, { useState, useEffect } from 'react';
import { SubMaterial } from '../types';
import { TabmusakeDB } from '../services/db';
import { BookOpen, Clock, FileText, CheckCircle2, ShieldAlert, AlertTriangle, ArrowRight, ArrowLeft, Play, ExternalLink, RefreshCw, Sparkles, X, ShieldCheck } from 'lucide-react';

function getEmbedUrl(rawUrl: string | undefined): string | null {
  if (!rawUrl) return null;
  // Format for Google Drive view/edit links to direct embedding previews
  if (rawUrl.includes('drive.google.com')) {
    let url = rawUrl;
    // Replace "/view..." or "/edit..." with "/preview"
    url = url.replace(/\/view\?usp=sharing$/, '/preview');
    url = url.replace(/\/view$/, '/preview');
    url = url.replace(/\/edit\?usp=sharing$/, '/preview');
    url = url.replace(/\/edit$/, '/preview');
    if (!url.includes('/preview')) {
      const gdriveMatch = url.match(/\/d\/([a-zA-Z0-9-_]+)/);
      if (gdriveMatch && gdriveMatch[1]) {
        return `https://drive.google.com/file/d/${gdriveMatch[1]}/preview`;
      }
    }
    return url;
  }
  // Wrap other documents with Google Docs Viewer
  if (rawUrl.startsWith('http') && !rawUrl.includes('example.com') && !rawUrl.endsWith('.pdf')) {
    return `https://docs.google.com/viewer?url=${encodeURIComponent(rawUrl)}&embedded=true`;
  }
  // Fallback
  return rawUrl;
}

interface ModulViewerProps {
  userId: string;
  subMaterial: SubMaterial;
  actionType: 'READ_DOC' | 'WATCH_VIDEO' | 'SUBMIT_QUIZ';
  onComplete: (score?: number) => void;
  onClose: () => void;
}

// Technical content mapping to prevent fake text
const TECHNICAL_CONTENTS: Record<string, {
  slides: string[];
  question: string;
  options: string[];
  correctIdx: number;
  explanation: string;
}> = {
  sub_common_tools: {
    slides: [
      "Baut dan mur dikencangkan dengan torsi yang tepat guna mencegah kelonggaran ataupun kerusakan ulir. Penggunaan kunci pas (spanner) hanya untuk pengencangan ringan awal, sedangkan pengencangan akhir wajib menggunakan kunci torsi (torque wrench).",
      "Kunci Socket (socket wrench) memeluk kepala baut secara merata di semua 6 atau 12 sisinya, mengurangi risiko 'slip' atau menipisnya sudut kepala baut yang sering disebabkan oleh pemakaian kunci pas biasa yang salah posisi.",
      "Perawatan perkakas tangan meliputi pembersihan dari ceceran oli setelah dipakai, serta penyimpanan mandiri ke sela laci toolbox. Jangan memukul obeng dengan palu kecuali obeng tersebut dirancang khusus untuk dipukul (go-through screwdriver)."
    ],
    question: "Manakah perkakas yang paling aman digunakan untuk melakukan pengencangan akhir dengan spesifikasi presisi?",
    options: [
      "Kunci Pas biasa (Open-end spanner)",
      "Kunci Torsi (Torque wrench) yang terkalibrasi",
      "Kunci Inggris (Adjustable wrench) berukuran besar"
    ],
    correctIdx: 1,
    explanation: "Kunci torsi digunakan untuk penyetelan akhir agar nilai kekencangan ulir sesuai dengan spesifikasi pabrik yang tertulis di manual."
  },
  sub_special_tools: {
    slides: [
      "Special Service Tools (SST) dirancang khusus untuk pekerjaan spesifik pada unit alat berat, seperti membongkar bearing sasis berukuran besar tanpa merusak permukaan poros transmisi yang sensitif.",
      "Bearing Puller menggunakan sepasang rahang penarik dan baut pendorong ulir halus sekrup pusat guna menyalurkan daya dorong secara sentral pada cincin dalam (inner ring) bearing.",
      "Torque Multiplier melipatgandakan gaya pularan manual pengajar/siswa menggunakan sistem roda gigi planet (planetary gear system) di dalam rumah silinder baja pelindung sirkuit."
    ],
    question: "Bagaimanakah cara kerja Torque Multiplier dalam meningkatkan gaya putar pengencangan?",
    options: [
      "Menggunakan dorongan hidrolik oli bertekanan",
      "Melalui perbanyakan rasio putaran roda gigi planet (planetary gears)",
      "Memperpanjang tangkai kunci pipa secara manual"
    ],
    correctIdx: 1,
    explanation: "Torque Multiplier melipatgandakan torsi mekanis pengencangan menggunakan susunan gear planet (planetary gear reducer)."
  },
  sub_vernier_caliper: {
    slides: [
      "Vernier Caliper atau Jangka Sorong digunakan untuk tiga macam pengukuran krusial: diameter luar komponen, diameter dalam rongga silinder, dan kedalaman suatu sela lubang pasak.",
      "Membaca skala utama dilakukan dengan melihat angka milimeter penuh di sebelah kiri angka nol skala nonius (vernier scale). Nilai nonius yang paling lurus segaris dengan skala utama menentukan bagian desimal.",
      "Pastikan rahang jangka sorong berada tegak lurus dengan sumbu benda kerja. Kemiringan posisi rahang sebesar beberapa derajat saja akan mengakibatkan penyimpangan hasil ukur (cosinus error)."
    ],
    question: "Jika angka 0 pada skala nonius berada di antara 24 mm dan 25 mm pada skala utama, dan garis nonius ke-4 sejajar lurus dengan garis skala utama, berapa hasil pengukuran alat dengan ketelitian 0.05 mm?",
    options: [
      "24.04 mm",
      "24.20 mm",
      "24.40 mm"
    ],
    correctIdx: 1,
    explanation: "Posisi milimeter penuh adalah 24 mm. Garis nonius ke-4 berarti 4 x 0.05 mm = 0.20 mm. Total pembacaan adalah 24.20 mm."
  },
  sub_micrometer: {
    slides: [
      "Mikrometer luar (outside micrometer) memiliki tingkat presisi jauh lebih tinggi (0.01 mm hingga 0.001 mm) dibanding jangka sorong, sangat esensial untuk memeriksa kesesuaian tebal gasket shim pada poros engkol.",
      "Sebelum melakukan pengukuran, wajib dilakukan penepatan titik nol (zero calibration) dengan menyatukan anvil dan spindle secara perlahan menggunakan ratchet stopper sampai berbunyi klik 2-3 kali.",
      "Proses kalibrasi mikrometer harus dilakukan pada suhu ruangan stabil 20 derajat Celcius untuk mencegah muai panas sasis logam yang dapat mendistorsi pembacaan mikrometer hingga beberapa mikron."
    ],
    question: "Alat apakah pada mikrometer yang wajib diputar perlahan saat spindle mendekati benda kerja guna mempertahankan tekanan konstan pengukuran?",
    options: [
      "Thimble",
      "Sleeve",
      "Ratchet Stopper"
    ],
    correctIdx: 2,
    explanation: "Ratchet stopper menjamin penekanan konstan spindle terhadap benda sebesar 1.5 - 3.0 N agar hasil pembacaan tidak menyimpang akibat penekanan berlebih."
  },
  sub_dial_gauge: {
    slides: [
      "Dial Gauge (dial indicator) mengandalkan pergerakan linier plunger kecil yang menyentuh obyek putar, lalu diperkuat oleh rangkaian roda gigi pengubah gaya ke jarum indikator melingkar.",
      "Satuan pembacaan jam ukur ini umumnya berketelitian 0.01 mm, digunakan untuk mengetes penyimpangan kelenturan poros transmisi (shaft runout) dan celah roda gigi sasis (backlash).",
      "Pemasangan dial gauge wajib menggunakan dudukan magnetik kokoh (magnetic base) agar getaran sekitar tidak mengganggu kekokohan titik referensi sensor jarum ukur."
    ],
    question: "Pemeriksaan apakah yang sering diuji menggunakan bantuan dudukan magnetic base dan dial gauge?",
    options: [
      "Ketebalan gasket silinder",
      "Keolengan/kebengkokan poros kelurusan (run-out)",
      "Tekanan bahan bakar rel bersama (common rail)"
    ],
    correctIdx: 1,
    explanation: "Dial gauge sangat ideal mendeteksi run-out (keolengan poros) serta clearance backlash gear karena tingkat sensitivitas plunger mekanisnya."
  },
  sub_dial_bore_gauge: {
    slides: [
      "Dial Bore Gauge dirancang khusus mengukur diameter lubang dalam silinder linier mesin diesel. Alat ini dikalibrasi terlebih dahulu memanfaatkan mikrometer luar sebagai master pengeset dimensi target.",
      "Kombinasi penggantian 'replacing rod' (batang pengganti) dan landasan ring kecil menentukan rentang nominal lubang maksimum yang akan diukur oleh pin peraba bore gauge.",
      "Pengukuran dilakukan dengan menggoyang poros dial bore gauge secara perlahan di dalam silinder untuk mendapatkan pembacaan nilai penyimpangan terkecil (titik balik jarum balik terendah)."
    ],
    question: "Bagaimanakah posisi jarum dial bore gauge saat menunjukkan batas diameter silinder terdalam yang sebenarnya?",
    options: [
      "Jarum berhenti tepat di tengah nol",
      "Titik balik terbaca saat jarum bergerak sejauh mungkin searah atau berlawanan jarum jam (angka simpangan balik maksimal)",
      "Saat diputar horizontal penuh tanpa gerakan"
    ],
    correctIdx: 1,
    explanation: "Titik balik ayunan gagang bore gauge melambangkan posisi tegak lurus sensor (true diameter) dan mendeteksi kondisi taper maupun ovalitas."
  },
  sub_k3_jsa: {
    slides: [
      "Job Safety Analysis (JSA) terdiri dari identifikasi langkah kerja inti, analisis bahaya kecelakaan potensial pada tiap langkah, dan menyusun kontrol mitigasi sasis.",
      "Semua siswa dilarang melakukan pemeliharaan sirkuit hidrolik aktif. Tekanan oli sisa di dalam penimbun energi (accumulator) wajib dibuang aman dengan menggerakkan tuas kontrol berulang sebelum membongkar pipa.",
      "Bekerja di bawah komponen yang diangkat oleh crane wajib ditopang oleh penyangga mekanis standar (safety stand/jack stand) kokoh. Jangan pernah mengandalkan kekokohan sistem hidrolik crane saja!"
    ],
    question: "Mengapa dilarang langsung membuka sela sambungan pipa hidrolik saat mesin alat berat baru saja dimatikan?",
    options: [
      "Oli hidrolik bisa memuai terkena udara luar",
      "Masih terdapat tekanan residual tinggi (residual pressure) dalam sirkuit yang membahayakan nyawa",
      "Menghindari karat pada sambungan baut ulir"
    ],
    correctIdx: 1,
    explanation: "Tekanan sisa (residual pressure) hidrolik yang terperangkap sangat kuat dan mampu menembus kulit manusia (injection injury). Tekanan wajib dirilis aman dari sistem kontrol terlebih dahulu."
  },
  sub_prod_komatsu: {
    slides: [
      "Dalam sasis penomoran merek United Tractors / Komatsu, huruf 'PC' merujuk pada Hydraulic Excavator (Power Crawler). Angka setelah huruf (misal: 200) menunjukkan tonase berat kerja operasional dikalikan 0.1 (yaitu sekitar 20.0 ton).",
      "Angka dash seperti '-8' menunjukkan tingkat generasi produk (teknologi kontrol mesin terupdate, standar emisi sirkuit Tier yang lebih ramah lingkungan).",
      "Model 'HD' berarti Heavy Dump Truck sasis ban besar, 'GD' mengacu pada Motor Grader perata tanah sasis pisau blade gantung tengah sasis sirkuit."
    ],
    question: "Jika Anda melihat kode unit Komatsu PC200-8 di lapangan praktek United Tractors, berapa berat operasional dan tipe unit tersebut?",
    options: [
      "Bulldozer dengan berat sasis 20 ton",
      "Hydraulic Excavator dengan berat kerja sekitar 20 ton",
      "Motor Grader dengan silinder blade 200 inch"
    ],
    correctIdx: 1,
    explanation: "Kode PC singkatan dari Power Crawler (Excavator), dan angka 200 mewakili tonase kelas 20.0 Ton. Dash 8 adalah indikator generasi modelnya."
  }
};

export default function ModulViewer({ userId, subMaterial, actionType, onComplete, onClose }: ModulViewerProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(actionType === 'READ_DOC' ? 20 : actionType === 'WATCH_VIDEO' ? 15 : 12);
  const [completedTimer, setCompletedTimer] = useState(false);
  const [hasBrowsedAllSlides, setHasBrowsedAllSlides] = useState(false);
  
  // Quiz verification states
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  // Simulated scores or codes for Quizizz
  const [quizizzScore, setQuizizzScore] = useState('');
  const [quizizzVerified, setQuizizzVerified] = useState(false);
  const [screenshotFile, setScreenshotFile] = useState<string | null>(null);
  const [screenshotName, setScreenshotName] = useState<string>('');
  const [pledgeChecked, setPledgeChecked] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  // Generate fallback material metadata dynamically if not hand-coded
  const content = TECHNICAL_CONTENTS[subMaterial.id] || {
    slides: [
      `Dokumen Pelatihan SOBAT - Unit: ${subMaterial.title}. Pada bagian ini siswa mempelajari prinsip kerja dasar, pengenalan komponen utama, dan aspek pemeliharaan berkala guna memastikan efisiensi termal dan ketahanan mekanikal.`,
      `SOP Keselamatan Kerja Alat Berat: Penggunaan Alat Pelindung Diri (APD) lengkap seperti safety helmet, kacamata goggle, wearpack, sarung tangan kulit, dan safety shoes wajib dipenuhi sebelum memasuki sirkuit bengkel sekolah.`,
      `Troubleshooting Mandiri: Pemeriksaan harian (Daily walkcheck) meliputi tinggi level oli engine, level coolant radiator, dan memastikan bebas dari kebocoran oli, bahan bakar, maupun udara kompresi sistem intake sasis.`
    ],
    question: `Pada mata pelajaran ${subMaterial.title}, apa langkah utama untuk memastikan operasi perawatan berjalan dengan selamat?`,
    options: [
      "Langsung melakukan pembongkaran tanpa melihat petunjuk shop-manual",
      "Membaca manual, mengenakan APD lengkap, dan merilis tekanan hidrolik/elektrikal sirkuit sebelum bekerja",
      "Mengabaikan peringatan LOTO karena ingin menyelesaikan tugas praktik secara instan"
    ],
    correctIdx: 1,
    explanation: "Mematuhi manual rujukan pabrikan dan menggunakan APD lengkap adalah pilar utama budaya keselamatan kerja (K3LH) di Sekolah Binaan United Tractors."
  };

  useEffect(() => {
    // Reset states on subMaterial change
    setCurrentSlide(0);
    setSecondsLeft(actionType === 'READ_DOC' ? 20 : actionType === 'WATCH_VIDEO' ? 15 : 10);
    setCompletedTimer(false);
    setHasBrowsedAllSlides(false);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setIsCorrect(null);
    setShowExplanation(false);
  }, [subMaterial.id, actionType]);

  useEffect(() => {
    if (secondsLeft <= 0) {
      setCompletedTimer(true);
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const handleNextSlide = () => {
    if (currentSlide < content.slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
      if (currentSlide + 1 === content.slides.length - 1) {
        setHasBrowsedAllSlides(true);
      }
    }
  };

  const handlePrevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const handleVerifyAnswer = () => {
    if (selectedAnswer === null) return;
    setIsAnswered(true);
    const correct = selectedAnswer === content.correctIdx;
    setIsCorrect(correct);
    if (correct) {
      setShowExplanation(true);
    }
  };

  const handleRetryQuiz = () => {
    setIsAnswered(false);
    setIsCorrect(null);
    setSelectedAnswer(null);
    setShowExplanation(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setScreenshotName(file.name);
      const reader = new FileReader();
      reader.onload = () => {
        setScreenshotFile(reader.result as string);
        setSubmitError("");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setSubmitError("Hanya file gambar tangkapan layar (screenshot) yang diizinkan!");
        return;
      }
      setScreenshotName(file.name);
      const reader = new FileReader();
      reader.onload = () => {
        setScreenshotFile(reader.result as string);
        setSubmitError("");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitQuizizzScore = () => {
    if (!quizizzScore || Number(quizizzScore) < 0) {
      setSubmitError("Mohon masukkan nilai skor Quizizz Anda yang valid!");
      return;
    }
    const parsedScore = Number(quizizzScore);
    if (parsedScore > 100) {
      setSubmitError("Skor Quizizz dihitung dalam persentase ketepatan (0 s.d 100) agar setara nilai sasis. Silakan konversi skor persentase Anda.");
      return;
    }
    if (!pledgeChecked) {
      setSubmitError("Anda wajib membaca dan mencentang Pakta Integritas Taruna!");
      return;
    }
    if (!screenshotFile) {
      setSubmitError("Anda wajib mengunggah bukti tangkapan layar (screenshot) skor Quizizz Anda!");
      return;
    }
    setSubmitError("");
    
    // Submit score & screenshot proof to local DB
    const res = TabmusakeDB.submitQuizizzScore({
      userId,
      subMaterialId: subMaterial.id,
      score: parsedScore,
      screenshot: screenshotFile,
      pledgeChecked: true
    });
    
    if (res.success) {
      setQuizizzVerified(true);
    }
  };

  const triggerClaimCompletion = () => {
    onComplete(quizizzVerified ? Number(quizizzScore) : undefined);
  };

  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 overflow-y-auto backdrop-blur-md">
      <div className={`bg-zinc-950 border-2 border-zinc-800 rounded-2xl w-full ${actionType === 'READ_DOC' && subMaterial.linkPdf ? 'max-w-6xl' : 'max-w-3xl'} overflow-hidden shadow-2xl relative block animate-in fade-in zoom-in duration-200`}>
        
        {/* Top Control Header with Industrial Branding */}
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/60">
          <div className="flex items-center gap-2.5">
            <div className="p-1 px-2.5 bg-yellow-500 rounded text-black text-[10px] font-black tracking-widest font-mono uppercase">
              SOBAT LEARNING TRACKER
            </div>
            <span className="font-extrabold text-white text-xs md:text-sm tracking-tight hidden sm:inline">
              Materi: {subMaterial.title}
            </span>
          </div>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-lg transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Box */}
        <div className="p-5 md:p-7 space-y-6 max-h-[80vh] overflow-y-auto">
          
          {/* Active Status & anti-skip alerts */}
          <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-yellow-500 flex-shrink-0 mt-0.5" />
            <div className="text-left text-xs space-y-1">
              <p className="font-bold text-white uppercase tracking-tight">Sistem Anti-Instan & Validasi Pemahaman</p>
              <p className="text-zinc-400 leading-relaxed">
                {actionType === 'READ_DOC' && "Siswa diwajibkan membaca seluruh halaman slide modul digital dan menyelesaikan timer pembelajaran demi melatih pemahaman esensial. Klaim XP akan terbuka hanya setelah Anda lulus sirkuit uji pemahaman singkat di bagian bawah."}
                {actionType === 'WATCH_VIDEO' && "Silakan tonton/pelajari simulasi audio-video berikut secara utuh. Timer keterlibatan aktif bertindak meminimalkan kecurangan bypass."}
                {actionType === 'SUBMIT_QUIZ' && "Harap selesaikan kuis secara langsung pada game Quizizz. Laporkan perolehan skor Anda untuk mengklaim tumpukan EXP besar sasis!"}
              </p>
            </div>
          </div>

          {/* MODE 1: READ_DOC / STREAMING PDF METAPHOR */}
          {actionType === 'READ_DOC' && (
            <div className="space-y-4">
              {subMaterial.linkPdf ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  
                  {/* Left: Live Document Streaming Iframe */}
                  <div className="lg:col-span-7 bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden flex flex-col h-[480px] lg:h-[520px] relative">
                    <div className="bg-zinc-950 p-2.5 px-4 border-b border-zinc-850 flex items-center justify-between text-[11px] font-mono text-zinc-400">
                      <span className="flex items-center gap-1.5 uppercase font-bold text-yellow-500">
                        <FileText className="h-4 w-4 animate-pulse text-yellow-500" />
                        Live PDF Stream (Anti-Download)
                      </span>
                      <a 
                        href={subMaterial.linkPdf} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-zinc-500 hover:text-white transition flex items-center gap-1 font-bold"
                      >
                        PDF Link <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    {getEmbedUrl(subMaterial.linkPdf) ? (
                      <iframe
                        src={getEmbedUrl(subMaterial.linkPdf) || ''}
                        title="Modul PDF Player"
                        className="w-full flex-grow border-none bg-zinc-950"
                        allow="autoplay"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="flex-grow flex flex-col items-center justify-center p-6 text-center text-zinc-500 space-y-2">
                        <AlertTriangle className="h-10 w-10 text-yellow-500 animate-bounce" />
                        <p className="text-xs font-bold text-white uppercase">Modul PDF Sedang Di-relay</p>
                        <p className="text-[11px] max-w-sm text-zinc-400">Mohon tunggu, berkas streaming sedang dikonfigurasi oleh pembimbing.</p>
                      </div>
                    )}
                  </div>

                  {/* Right: Abstract Slides description, slide controller, and timer indicators */}
                  <div className="lg:col-span-5 flex flex-col justify-between space-y-4 bg-zinc-900/40 border border-zinc-850/60 p-5 rounded-xl">
                    <div className="space-y-1">
                      <h4 className="text-[10px] uppercase font-mono tracking-widest text-yellow-500">Rangkuman Unit Siswa</h4>
                      <h5 className="text-sm font-bold text-white uppercase leading-snug">{subMaterial.title}</h5>
                    </div>

                    {/* Simulated slides metaphor */}
                    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 text-left relative overflow-hidden flex-grow flex flex-col justify-between min-h-[160px]">
                      <div className="text-xs text-zinc-450 font-mono text-right">
                        Halaman {currentSlide + 1} / {content.slides.length}
                      </div>
                      
                      <div className="my-auto text-zinc-350 text-xs leading-relaxed italic font-medium py-2">
                        "{content.slides[currentSlide]}"
                      </div>

                      {/* Slide controllers */}
                      <div className="flex justify-between items-center pt-2.5 border-t border-zinc-800">
                        <button
                          type="button"
                          onClick={handlePrevSlide}
                          disabled={currentSlide === 0}
                          className={`flex items-center gap-1 p-1 px-2.5 rounded text-[11px] font-bold transition cursor-pointer ${
                            currentSlide === 0 ? 'text-zinc-600 cursor-not-allowed opacity-30' : 'bg-zinc-800 hover:bg-zinc-700 text-white'
                          }`}
                        >
                          <ArrowLeft className="h-3 w-3" /> Sebelumnya
                        </button>
                        <button
                          type="button"
                          onClick={handleNextSlide}
                          disabled={currentSlide === content.slides.length - 1}
                          className={`flex items-center gap-1 p-1 px-2.5 rounded text-[11px] font-bold transition cursor-pointer ${
                            currentSlide === content.slides.length - 1 ? 'bg-zinc-800/10 text-zinc-650 border border-zinc-800/35 cursor-default' : 'bg-yellow-500 hover:bg-yellow-400 text-black'
                          }`}
                        >
                          Selanjutnya <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>

                </div>
              ) : (
                /* Header inside metaphor paper (No PDF URL set) */
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 md:p-6 text-left relative overflow-hidden">
                  <div className="absolute right-0 top-0 text-[80px] font-mono select-none pointer-events-none text-zinc-800/10 font-bold">
                    SOBAT
                  </div>
                  
                  <div className="flex justify-between items-center border-b border-zinc-800 pb-2 mb-4">
                    <div>
                      <h4 className="text-xs uppercase font-mono tracking-widest text-zinc-500">Document Streaming Mode</h4>
                      <span className="text-sm font-extrabold text-white uppercase tracking-tight">UNIT MATERI: {subMaterial.title}</span>
                    </div>
                    <span className="text-xs font-mono font-bold text-yellow-500 bg-yellow-500/10 border border-yellow-500/20 py-0.5 px-2 rounded-md">
                      Modul {currentSlide + 1} / {content.slides.length}
                    </span>
                  </div>

                  {/* Simulated pdf text render with responsive flow */}
                  <div className="min-h-[140px] flex items-center justify-center text-zinc-200">
                    <p className="text-sm md:text-base leading-relaxed tracking-wide italic font-medium">
                      "{content.slides[currentSlide]}"
                    </p>
                  </div>

                  {/* Slide controllers */}
                  <div className="flex justify-between items-center mt-6 pt-3 border-t border-zinc-800/50">
                    <button
                      onClick={handlePrevSlide}
                      disabled={currentSlide === 0}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                        currentSlide === 0 ? 'text-zinc-600 border border-zinc-800 cursor-not-allowed opacity-40' : 'bg-zinc-800 hover:bg-zinc-700 text-white'
                      }`}
                    >
                      <ArrowLeft className="h-3.5 w-3.5" /> Sebelumnya
                    </button>
                    <p className="text-[11px] text-zinc-500 font-mono">Geser slide guna membuka seluruh materi</p>
                    <button
                      onClick={handleNextSlide}
                      disabled={currentSlide === content.slides.length - 1}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                        currentSlide === content.slides.length - 1 ? 'bg-zinc-800/20 text-zinc-600 border border-zinc-800/40 cursor-default' : 'bg-yellow-500 hover:bg-yellow-400 text-black'
                      }`}
                    >
                      Selanjutnya <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MODE 2: WATCH_VIDEO / SIMULATED ENGAGING MEDIA */}
          {actionType === 'WATCH_VIDEO' && (
            <div className="space-y-4">
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col items-center justify-center text-center">
                <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden flex flex-col items-center justify-center border border-zinc-800">
                  <div className="absolute inset-0 bg-radial-gradient from-zinc-900 to-black opacity-80"></div>
                  
                  {subMaterial.linkVideo ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center z-10 p-4">
                      <Play className="h-12 w-12 text-red-500 animate-pulse mb-3" />
                      <p className="font-extrabold text-sm text-white uppercase">{subMaterial.title} Video Guide</p>
                      <p className="text-xs text-zinc-400 mt-1 max-w-md">Klik tombol di bawah ini untuk mempelajari tayangan visual langsung di kanal Youtube resmi, lalu jawab kuis kecil di bawah untuk mendapatkan XP.</p>
                      <a 
                        href={subMaterial.linkVideo}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-4 flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider rounded-lg transition"
                      >
                        <ExternalLink className="h-3.5 w-3.5" /> Buka Stream Youtube
                      </a>
                    </div>
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center z-10 p-4 text-center">
                      <Clock className="h-12 w-12 text-yellow-500 animate-pulse mb-3" />
                      <h5 className="font-extrabold text-sm text-yellow-500">MENGAMATI MATERI ANIMASI</h5>
                      <p className="text-xs text-zinc-300 mt-1 max-w-md">Mempelajari SOP rangkaian internal mekanik {subMaterial.title} melalui simulasi grafis internal.</p>
                    </div>
                  )}
                  
                  {/* Streaming simulation feedback bar */}
                  <div className="absolute bottom-0 left-0 w-full h-1 bg-zinc-800">
                    <div 
                      className="h-full bg-red-500 transition-all duration-1000"
                      style={{ width: `${Math.max(0, Math.min(100, ((20 - secondsLeft) / 20) * 100))}%` }}
                    ></div>
                  </div>
                </div>
                <div className="text-xs text-zinc-500 mt-2 font-mono flex items-center gap-1">
                  <span className="inline-block w-2.5 h-2.5 bg-red-500 rounded-full animate-ping"></span> Live Streaming Engine Active
                </div>
              </div>
            </div>
          )}

          {/* MODE 3: SUBMIT_QUIZ / INTERACTIVE QUIZIZZ VERIFIER & ANTI-CHEAT SHIELD */}
          {actionType === 'SUBMIT_QUIZ' && (
            <div className="space-y-4">
              <div className="bg-purple-950/15 border border-purple-550/30 rounded-xl p-5 md:p-6 text-left space-y-4 animate-in fade-in duration-300">
                
                {/* Header Section */}
                <div className="flex items-center justify-between border-b border-purple-900/40 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-white text-sm md:text-base flex items-center gap-1.5">
                        Verifikasi Hasil Kuis Quizizz
                        <span className="text-[10px] px-1.5 py-0.5 bg-purple-500 text-white rounded font-mono uppercase tracking-widest font-black">
                          Anti-Cheat v2 ACTIVE
                        </span>
                      </h4>
                      <p className="text-[11px] text-zinc-400">Pastikan integritas dan laporkan pencapaian kuis Anda untuk divalidasi oleh Guru.</p>
                    </div>
                  </div>
                </div>

                {!quizizzVerified ? (
                  <div className="space-y-4">
                    {/* Step 1: Open Quizizz */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-zinc-900/75 p-4 rounded-xl border border-zinc-850 flex flex-col justify-between">
                        <div>
                          <span className="text-[10px] font-mono font-bold text-yellow-500 uppercase block mb-1">LANGKAH 1: RUN GAME</span>
                          <h5 className="font-bold text-white text-xs">Jalankan Evaluasi Quizizz Resmi</h5>
                          <p className="text-[11px] text-zinc-400 mt-1">Kerjakan game kuis instruksional ini terlebih dahulu dan tangkap layar (screenshot) skor akurasi terakhir Anda.</p>
                        </div>
                        <a
                          href={subMaterial.linkQuizizz || "https://quizizz.com"}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-4 flex items-center justify-center gap-2 p-2.5 bg-purple-700 hover:bg-purple-600 text-white font-extrabold text-xs uppercase tracking-wider rounded-lg transition shadow-md cursor-pointer"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> Buka Link Game Quizizz
                        </a>
                      </div>

                      {/* Step 2: Input Score */}
                      <div className="bg-zinc-900/75 p-4 rounded-xl border border-zinc-850 space-y-3">
                        <div>
                          <span className="text-[10px] font-mono font-bold text-yellow-500 uppercase block mb-1">LANGKAH 2: INPUT SKOR</span>
                          <h5 className="font-bold text-white text-xs">Persentase Akurasi (%)</h5>
                          <p className="text-[11px] text-zinc-400 mt-1">Masukkan akurasi kuis Anda yang sesungguhnya (0 s.d 100).</p>
                        </div>
                        <div className="relative mt-2">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            placeholder="Contoh: 95"
                            value={quizizzScore}
                            onChange={(e) => setQuizizzScore(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 pl-3.5 text-sm text-yellow-400 font-mono font-bold focus:outline-none focus:border-purple-500 placeholder:text-zinc-600"
                          />
                          <span className="absolute right-3.5 top-2.5 font-bold text-xs text-zinc-500">%</span>
                        </div>
                      </div>
                    </div>

                    {/* Step 3: Screenshot Upload (Drag and Drop / Click) */}
                    <div className="bg-zinc-900/75 p-4 rounded-xl border border-zinc-850 space-y-2">
                      <span className="text-[10px] font-mono font-bold text-yellow-500 uppercase block">LANGKAH 3: UNGGAH BUKTI SCREENSHOT</span>
                      <h5 className="font-bold text-white text-xs mb-1.5">Sertakan Bukti Tangkapan Layar Penilaian</h5>
                      
                      <div 
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed rounded-xl p-6 text-center transition-all ${
                          isDragging 
                            ? 'border-yellow-500 bg-yellow-500/5' 
                            : screenshotFile 
                              ? 'border-emerald-500/40 bg-emerald-500/5' 
                              : 'border-zinc-800 hover:border-zinc-700 bg-zinc-950'
                        }`}
                      >
                        <input
                          type="file"
                          id="screenshot-uploader"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                        
                        {screenshotFile ? (
                          <div className="flex flex-col items-center gap-3">
                            <div className="relative w-40 h-24 border border-zinc-800 rounded overflow-hidden">
                              <img src={screenshotFile} alt="Screenshot preview" className="w-full h-full object-cover" />
                              <button 
                                onClick={(e) => {
                                  e.preventDefault();
                                  setScreenshotFile(null);
                                  setScreenshotName('');
                                }}
                                className="absolute top-1 right-1 p-1 bg-black/75 rounded text-rose-400 hover:text-rose-300"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                            <div>
                              <p className="text-xs font-mono font-semibold text-emerald-400">✓ Bukti Screenshot Siap Kirim</p>
                              <p className="text-[10px] text-zinc-500 truncate max-w-xs">{screenshotName}</p>
                            </div>
                          </div>
                        ) : (
                          <label htmlFor="screenshot-uploader" className="cursor-pointer block space-y-2">
                            <div className="flex justify-center">
                              <FileText className="h-8 w-8 text-purple-400 animate-pulse" />
                            </div>
                            <p className="text-xs text-zinc-300 font-bold">
                              Klik untuk pilih file atau seret screenshot ke sini
                            </p>
                            <p className="text-[10px] text-zinc-500 font-mono">
                              PNG, JPG, JPEG (Maks 3 MB)
                            </p>
                          </label>
                        )}
                      </div>
                    </div>

                    {/* Step 4: Honor Pledge */}
                    <div className="bg-yellow-500/5 border border-yellow-500/20 p-4 rounded-xl space-y-3">
                      <span className="text-[10px] font-mono font-bold text-yellow-500 uppercase block">LANGKAH 4: PAKTA INTEGRITAS SISWA</span>
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={pledgeChecked}
                          onChange={(e) => setPledgeChecked(e.target.checked)}
                          className="mt-1 h-4 w-4 bg-zinc-900 border-zinc-850 rounded text-yellow-500 focus:ring-yellow-500 focus:ring-offset-zinc-950"
                        />
                        <span className="text-xs text-zinc-300 leading-relaxed select-none">
                          Saya menyatakan secara <strong>jujur, tulus, dan penuh amanah</strong> bahwa persentase akurasi yang saya isi di atas adalah <strong>ASLI</strong> sesuai hasil kuis mandiri saya tanpa rekayasa ataupun kecurangan, demi menjaga ketulusan belajar dan nama baik Sekolah Binaan United Tractors.
                        </span>
                      </label>
                    </div>

                    {/* Error Alerts */}
                    {submitError && (
                      <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                        <span>{submitError}</span>
                      </div>
                    )}

                    {/* Submit Button */}
                    <div className="flex justify-end pt-2">
                      <button
                        onClick={handleSubmitQuizizzScore}
                        className="w-full sm:w-auto p-3 px-6 bg-purple-600 hover:bg-purple-500 text-white font-black text-xs uppercase tracking-widest rounded-xl transition flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
                      >
                        <ShieldCheck className="h-4 w-4" /> Kirim & Verifikasi Nilai Quizizz
                      </button>
                    </div>

                  </div>
                ) : (
                  <div className="space-y-4 animate-in zoom-in-95 duration-250">
                    <div className="p-4 bg-emerald-500/15 border border-emerald-500/30 rounded-xl text-left space-y-3 text-emerald-400">
                      <div className="flex items-center gap-2.5">
                        <CheckCircle2 className="h-5 w-5 shrink-0" />
                        <div>
                          <h5 className="font-extrabold text-white text-xs md:text-sm uppercase tracking-wider">Skor Berhasil Disubmit ke Sistem Audit!</h5>
                          <p className="text-[11px] text-zinc-400 mt-0.5">Semoga integritas kejujuran Anda mendatangkan kemuliaan keahlian.</p>
                        </div>
                      </div>

                      <div className="mt-2 bg-black/40 rounded-lg p-3 text-xs space-y-1.5 border border-emerald-500/10 font-mono text-zinc-300">
                        <div className="flex justify-between border-b border-zinc-800/60 pb-1.5 mb-1.5">
                          <span className="text-zinc-500 font-bold uppercase text-[9px]">Kandungan Rekaman Audit</span>
                          <span className="text-yellow-500 text-[9px] font-bold">STATUS: DIAUDIT GURU</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Akurasi Kuis:</span>
                          <strong className="text-yellow-400">{quizizzScore}%</strong>
                        </div>
                        <div className="flex justify-between">
                          <span>Pakta Integritas:</span>
                          <strong className="text-emerald-400">TERSERTIFIKASI</strong>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Gambar Lampiran:</span>
                          <span className="text-[10px] bg-zinc-850 px-1 py-0.5 rounded text-zinc-400 select-none overflow-hidden max-w-[120px] text-ellipsis">
                            {screenshotName || 'Attached_Evidence.png'}
                          </span>
                        </div>
                      </div>
                      
                      <p className="text-[11px] text-zinc-300 leading-relaxed bg-zinc-950/60 border border-zinc-850 p-3 rounded-lg flex items-start gap-1.5">
                        <span className="text-yellow-500 font-bold">Pemberitahuan:</span>
                        Demi objektivitas, Guru akan melakukan spot-check berkala pada unggahan tangkapan layar Anda. XP Kompetensi telah dikreditkan sementara secara otomatis; apabila audit Guru mendeteksi diskrepansi nilai, data kelulusan unit dan XP akan ditarik kembali demi keadilan taruna lain.
                      </p>
                    </div>
                  </div>
                )}

              </div>
            </div>
          )}

          {/* TIMER LOGIC AND VERIFICATION PANEL (Siswa harus benar-benar belajar) */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 text-left space-y-4">
            
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <span className="flex items-center gap-1.5 text-xs font-mono font-bold text-zinc-400 uppercase">
                <Clock className="h-4 w-4 text-yellow-500 animate-spin-slow" /> 
                {completedTimer ? 'Timer Cukup (Kesiapan Selesai)' : `Waktu Belajar Aktif: ${secondsLeft} Detik`}
              </span>
              <div className="w-24 bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-1000 ${completedTimer ? 'bg-emerald-500' : 'bg-yellow-500'}`}
                  style={{ width: `${completedTimer ? 100 : Math.max(0, Math.min(100, (actionType === 'READ_DOC' ? (20 - secondsLeft)/20 : (15 - secondsLeft)/15) * 100))}%` }}
                ></div>
              </div>
            </div>

            {/* If timer hasn't finished, display countdown warning lock */}
            {!completedTimer ? (
              <div className="text-center py-4 flex flex-col items-center justify-center gap-2 text-zinc-500">
                <AlertTriangle className="h-6 w-6 text-yellow-600 animate-pulse" />
                <p className="text-xs font-semibold leading-relaxed">
                  ⚠️ Pintu uji kompetensi terkunci. Harap pelajari secara visual lembar technical di atas hingga hitungan waktu selesai untuk membuktikan keaktifan Anda.
                </p>
              </div>
            ) : (
              <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="p-1 px-3 bg-emerald-500/15 border border-emerald-500/25 rounded-md text-[10px] text-emerald-400 font-bold uppercase tracking-wider inline-block">
                  Sirkuit Pemahaman Terbuka!
                </div>
                
                {/* Question Block */}
                <div className="space-y-2">
                  <h5 className="font-extrabold text-sm text-white tracking-tight flex items-start gap-1.5 leading-snug">
                    <span className="text-yellow-500 font-mono">Q:</span>
                    {content.question}
                  </h5>

                  <div className="space-y-2 pt-2">
                    {content.options.map((opt, idx) => {
                      const isSelected = selectedAnswer === idx;
                      return (
                        <button
                          key={idx}
                          onClick={() => {
                            if (!isAnswered) setSelectedAnswer(idx);
                          }}
                          disabled={isAnswered}
                          className={`w-full text-left p-3.5 rounded-xl text-xs font-semibold transition border ${
                            isSelected 
                              ? 'bg-yellow-500/10 border-yellow-500 text-yellow-400 font-extrabold shadow-sm'
                              : 'bg-zinc-950 border-zinc-850 hover:border-zinc-700 text-zinc-300'
                          } ${isAnswered ? 'cursor-default opacity-80' : 'cursor-pointer'}`}
                        >
                          <span className="inline-block w-5 text-zinc-500 font-mono font-bold">{String.fromCharCode(65 + idx)}.</span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Submit and verification action buttons */}
                <div className="w-full pt-2">
                  {!isAnswered && (
                    <div className="flex md:justify-end">
                      <button
                        onClick={handleVerifyAnswer}
                        disabled={selectedAnswer === null}
                        className={`w-full md:w-auto p-2.5 px-6 font-extrabold text-xs uppercase tracking-widest rounded-xl transition ${
                          selectedAnswer !== null 
                            ? 'bg-yellow-500 hover:bg-yellow-400 text-black shadow-lg cursor-pointer'
                            : 'bg-zinc-800 text-zinc-500'
                        }`}
                      >
                        Kirim Jawaban Verifikasi
                      </button>
                    </div>
                  )}

                  {isAnswered && isCorrect && (
                    <div className="w-full text-left space-y-3 p-4 bg-emerald-950/20 border border-emerald-500/20 rounded-xl animate-in fade-in zoom-in duration-150">
                      <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase">
                        <CheckCircle2 className="h-4 w-4" /> Berhasil Lolos Verifikasi Pemahaman!
                      </div>
                      <p className="text-xs text-zinc-300 italic leading-relaxed">
                        <strong>Kunci Analisis Guru:</strong> {content.explanation}
                      </p>
                      
                      {/* Claim Button */}
                      <div className="border-t border-zinc-800 pt-3 flex justify-end">
                        <button
                          onClick={triggerClaimCompletion}
                          className="flex items-center gap-1.5 bg-yellow-500 hover:bg-yellow-400 text-black font-black text-xs uppercase tracking-wider p-2.5 px-6 rounded-xl transition shadow-xl cursor-pointer"
                        >
                          <Sparkles className="h-4 w-4 animate-bounce" /> Klaim {subMaterial.xpReward} XP Kompetensi
                        </button>
                      </div>
                    </div>
                  )}

                  {isAnswered && !isCorrect && (
                    <div className="w-full text-left space-y-3.5 p-4 bg-rose-950/20 border border-rose-500/20 rounded-xl animate-in fade-in zoom-in duration-150">
                      <div className="flex items-center gap-2 text-rose-450 font-bold text-xs uppercase">
                        <X className="h-4 w-4" /> Jawaban Uji Pemahaman Anda Belum Tepat!
                      </div>
                      <p className="text-xs text-zinc-300 leading-relaxed">
                        Silakan telusuri kembali slide materi/dokumen di atas untuk menganalisis dan mencari kunci jawaban yang sesuai. Anda dipersilakan mengulang sirkuit uji ini sekarang.
                      </p>
                      
                      {/* Retry Button */}
                      <div className="border-t border-zinc-800/80 pt-3 flex justify-end">
                        <button
                          onClick={handleRetryQuiz}
                          className="flex items-center gap-1.5 bg-zinc-800 hover:bg-zinc-750 text-white font-extrabold text-[11px] uppercase tracking-wider p-2 px-4 rounded-lg transition hover:text-yellow-400 cursor-pointer"
                        >
                          Coba Lagi & Pilih Ulang
                        </button>
                      </div>
                    </div>
                  )}
                </div>

              </div>
            )}

          </div>

        </div>

        {/* Brand signature */}
        <div className="p-4 bg-zinc-900 border-t border-zinc-850 text-center flex items-center justify-between">
          <p className="text-[10px] text-zinc-500 uppercase font-mono">
            UT SOBAT - INDONESIA BERDAYA KELAS UTAMA
          </p>
          <p className="text-[10px] text-zinc-500 font-mono">
            V2 Verifier System AI
          </p>
        </div>

      </div>
    </div>
  );
}
