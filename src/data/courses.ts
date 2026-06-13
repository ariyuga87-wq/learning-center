import { Material } from '../types';

export const INITIAL_BADGES = [
  { id: 'rookie_mechanic', title: 'Rookie Mechanic', description: 'Memulai langkah pertama dalam dunia Teknik Alat Berat dengan menyelesaikan sub-materi pertama.', iconName: 'レンチ', xpThreshold: 10 },
  { id: 'safety_warrior', title: 'Safety Warrior', description: 'Menguasai K3LH, dasar JSA, APAR, dan LOTO dengan sempurna.', iconName: 'シールド', xpThreshold: 60 },
  { id: 'maintenance_explorer', title: 'Maintenance Explorer', description: 'Memahami dasar pemeriksaan harian (Daily Inspection) dan servis berkala.', iconName: '目', xpThreshold: 150 },
  { id: 'hydraulic_specialist', title: 'Hydraulic Specialist', description: 'Menguasai seluruh prinsip hidrolik dasar, katup kontrol, dan aktuator alat berat.', iconName: '波', xpThreshold: 300 },
  { id: 'electrical_expert', title: 'Electrical Expert', description: 'Mampu mendiagnosis sistem kelistrikan, baterai, starting, dan charging system.', iconName: '雷', xpThreshold: 500 },
  { id: 'engine_specialist', title: 'Engine Specialist', description: 'Ahli dalam prinsip kerja diesel engine, komponen internal, suplai bahan bakar, dan udara.', iconName: '歯車', xpThreshold: 750 },
  { id: 'operator_ready', title: 'Operator Ready', description: 'Memahami SOP mengemudi forklift, ekskavator, buldoser, dan aspek keselamatan operasi.', iconName: '車', xpThreshold: 1000 },
  { id: 'troubleshooting_master', title: 'Troubleshooting Master', description: 'Mampu menganalisis masalah kelistrikan, hidrolik, dan mesin diesel secara berkala.', iconName: '虫', xpThreshold: 1300 },
  { id: 'heavy_equipment_champion', title: 'Heavy Equipment Champion', description: 'Bintang Utama TABMUSAKE dengan mengumpulkan seluruh kompetensi di sekolah.', iconName: '王冠', xpThreshold: 1800 }
];

export const INITIAL_COURSES: Material[] = [
  // ==================== KELAS X ====================
  {
    id: 'mat_tools',
    title: 'Peralatan Bengkel Alat Berat (Tools)',
    description: 'Pengenalan dan penggunaan perkakas tangan (common tools), special service tools, alat ukur mekanikal dan elektrikal presisi.',
    category: 'KELAS X',
    groupName: 'TOOLS',
    subMaterials: [
      {
        id: 'sub_common_tools',
        title: 'Common Tools',
        description: 'Mengenal perkakas kunci pas, kunci ring, socket set, tang, obeng, palu beserta prosedur penggunaannya secara aman.',
        xpReward: 30,
        linkPdf: 'https://komatsu.com/manuals/sample_common_tools.pdf',
        linkVideo: 'https://www.youtube.com/watch?v=FOf6k9b5l-U',
        linkQuizizz: 'https://quizizz.com/join?gc=123001',
        linkSimulasi: 'https://he-simulators.com/tools-sorting'
      },
      {
        id: 'sub_special_tools',
        title: 'Special Tools & SST',
        description: 'Penggunaan Special Service Tools seperti bearing puller, gear puller, torque multiplier, dan injector remover.',
        xpReward: 35,
        linkPdf: 'https://komatsu.com/manuals/sample_sst.pdf',
        linkVideo: 'https://www.youtube.com/watch?v=q6bQ0TfN2kI',
        linkQuizizz: 'https://quizizz.com/join?gc=123002',
        linkSimulasi: 'https://he-simulators.com/sst-operation'
      },
      {
        id: 'sub_vernier_caliper',
        title: 'Vernier Caliper (Jangka Sorong)',
        description: 'Membaca skala utama, skala nonius, ketelitian alat, mengukur diameter dalam, luar, dan kedalaman silinder.',
        xpReward: 40,
        linkPdf: 'https://he-learning.id/caliper-manual.pdf',
        linkVideo: 'https://www.youtube.com/watch?v=FN8JdYnFNoM',
        linkQuizizz: 'https://quizizz.com/join?gc=123003',
        linkSimulasi: 'https://virtual-lab.id/vernier-simulator'
      },
      {
        id: 'sub_micrometer',
        title: 'Micrometer',
        description: 'Teknik kalibrasi zero point, pembacaan mikrometer luar dengan presisi hingga 0.01 mm untuk pin atau shim.',
        xpReward: 40,
        linkPdf: 'https://he-learning.id/micrometer.pdf',
        linkVideo: 'https://www.youtube.com/watch?v=uDPl8X0P920',
        linkQuizizz: 'https://quizizz.com/join?gc=123004',
        linkSimulasi: 'https://virtual-lab.id/micrometer-sim'
      },
      {
        id: 'sub_dial_gauge',
        title: 'Dial Gauge',
        description: 'Mendeteksi kerataan permukaan poros (runner shaft/backlash bevel gear) menggunakan contact point dial indicator.',
        xpReward: 45,
        linkPdf: 'https://he-learning.id/dial-gauge.pdf',
        linkVideo: 'https://www.youtube.com/watch?v=PPr0-RAsmYg',
        linkQuizizz: 'https://quizizz.com/join?gc=123005',
        linkSimulasi: 'https://virtual-lab.id/dial-gauge-runout'
      },
      {
        id: 'sub_dial_bore_gauge',
        title: 'Dial Bore Gauge',
        description: 'Mengukur keausan dinding silinder liner engine (ovalitas & taper) secara sangat presisi.',
        xpReward: 50,
        linkPdf: 'https://he-learning.id/bore-gauge.pdf',
        linkVideo: 'https://www.youtube.com/watch?v=LgWwO0E0Htw',
        linkQuizizz: 'https://quizizz.com/join?gc=123006',
        linkSimulasi: 'https://virtual-lab.id/bore-gauge'
      },
      {
        id: 'sub_pressure_gauge',
        title: 'Pressure Gauge',
        description: 'Menguji tekanan hidrolik sirkuit pompa, relief valve, dan boost converter sistem transmisi.',
        xpReward: 50,
        linkPdf: 'https://he-learning.id/pressure-gauge.pdf',
        linkVideo: 'https://www.youtube.com/watch?v=hID-j-zKqWw',
        linkQuizizz: 'https://quizizz.com/join?gc=123007',
        linkSimulasi: 'https://virtual-lab.id/pressure-gauge-check'
      },
      {
        id: 'sub_multitester',
        title: 'Multitester / Avometer',
        description: 'Mengukur sirkuit listrik DC: tegangan aki, resistansi solenoid, arus alternator, dan uji kontinuitas kabel.',
        xpReward: 55,
        linkPdf: 'https://he-learning.id/multitester.pdf',
        linkVideo: 'https://www.youtube.com/watch?v=kY67l7cK-Xw',
        linkQuizizz: 'https://quizizz.com/join?gc=123008',
        linkSimulasi: 'https://virtual-lab.id/avometer-basics'
      }
    ]
  },
  {
    id: 'mat_basic_elements',
    title: 'Elemen Mesin Dasar (Basic Machine Elements)',
    description: 'Mengenal jenis fastener, seal, bearing, shaft, sprocket, dan spring yang digunakan pada alat berat.',
    category: 'KELAS X',
    groupName: 'BASIC MACHINE ELEMENT',
    subMaterials: [
      { id: 'sub_bolt_nut', title: 'Bolt and Nut', description: 'Ulir kasar, ulir halus, penentuan grade kekuatan baut (8.8, 10.9) dan spesifikasi torque.', xpReward: 30, linkPdf: 'https://example.com/bolt_nut.pdf' },
      { id: 'sub_bearing', title: 'Bearing', description: 'Jenis taper ball bearing, roller bearing, radial bearing, dan toleransi pemasangan.', xpReward: 30, linkPdf: 'https://example.com/bearing.pdf' },
      { id: 'sub_gear', title: 'Gear', description: 'Bevel gear, planetary gear system, spur gear, spiral bevel gear, mendeteksi keretakan.', xpReward: 35, linkPdf: 'https://example.com/gear.pdf' },
      { id: 'sub_seal', title: 'Seal & O-Ring', description: 'Static seal, dynamic seal, seal kit hidrolik silinder, mencegah kebocoran fluida.', xpReward: 35, linkPdf: 'https://example.com/seal.pdf' },
      { id: 'sub_shaft_spring', title: 'Shaft, Spring, Chain, Sprocket', description: 'Transmisi putaran mekanis, rantai undercarriage, pegas tensioner.', xpReward: 40, linkPdf: 'https://example.com/shaft_spring.pdf' }
    ]
  },
  {
    id: 'mat_remove_install',
    title: 'Pembongkaran & Pemasangan Alat Berat (Basic R&I)',
    description: 'Metodologi yang aman untuk membongkar, menguji kualitas, serta menyatukan kembali unit mekanis komponen.',
    category: 'KELAS X',
    groupName: 'BASIC REMOVE AND INSTALL',
    subMaterials: [
      { id: 'sub_ri_persiapan', title: 'Persiapan Kerja', description: 'Layout area, penyiapan hoisting crane, toolbox, APD, dan checklist komponen.', xpReward: 30, linkPdf: 'https://example.com/ri_prep.pdf' },
      { id: 'sub_ri_bongkar', title: 'Teknik Pembongkaran', description: 'Langkah marking komponen, mengumpulkan baut, mengeringkan minyak (drainage), mengamankan pin.', xpReward: 40, linkPdf: 'https://example.com/ri_disassembly.pdf' },
      { id: 'sub_ri_pasang', title: 'Teknik Pemasangan', description: 'Instalasi press-fit, pemanasan bearing (shrinking), membersihkan mating surface.', xpReward: 40, linkPdf: 'https://example.com/ri_assembly.pdf' },
      { id: 'sub_ri_torque', title: 'Torque Wrench & Pengencangan', description: 'Prosedur kalibrasi, pengencangan baut silang berkala, standar kekerasan dalam kg-m / Nm.', xpReward: 45, linkPdf: 'https://example.com/ri_torque.pdf' },
      { id: 'sub_ri_akhir', title: 'Pemeriksaan Akhir', description: 'Inspeksi kebocoran statis, fungsional tes, check clearance pasca R&I.', xpReward: 30, linkPdf: 'https://example.com/ri_final_check.pdf' }
    ]
  },
  {
    id: 'mat_partbook',
    title: 'Membaca Buku Suku Cadang (Partbook Reading)',
    description: 'Cara mendeteksi suku cadang yang tepat untuk perbaikan unit alat berat tertentu.',
    category: 'KELAS X',
    groupName: 'PARTBOOK READING',
    subMaterials: [
      { id: 'sub_part_structure', title: 'Struktur Partbook', description: 'Memahami indeks material, group No, figure, dan penomoran halaman katalog pabrikan.', xpReward: 30, linkPdf: 'https://example.com/partbook.pdf' },
      { id: 'sub_part_number', title: 'Part Number', description: 'Mengetahui variasi prefix, base number, suffix, interchangeability, dan serial number unit.', xpReward: 35, linkPdf: 'https://example.com/part_number.pdf' },
      { id: 'sub_part_ident', title: 'Identifikasi Komponen', description: 'Mencocokkan nomor mesin, nomor rangka unit Alat Berat PC200 untuk pemesanan gasket ring.', xpReward: 40, linkPdf: 'https://example.com/part_ident.pdf' }
    ]
  },
  {
    id: 'mat_k3lh',
    title: 'Kesehatan & Keselamatan Kerja (K3LH)',
    description: 'Standar keselamatan industri alat berat, prosedur darurat, analisis risiko sirkuit.',
    category: 'KELAS X',
    groupName: 'K3LH (SAFETY)',
    subMaterials: [
      { id: 'sub_k3_dasar', title: 'Dasar K3', description: 'Undang-undang keselamatan kerja, rambu bahaya bengkel, dan macam APD wajib.', xpReward: 30, linkPdf: 'https://example.com/k3_basics.pdf' },
      { id: 'sub_k3_jsa', title: 'Job Safety Analysis (JSA)', description: 'Merumuskan dokumen penilaian bahaya per tahap kerja pemeliharaan hidrolik.', xpReward: 45, linkPdf: 'https://example.com/jsa_guide.pdf' },
      { id: 'sub_k3_apar', title: 'Penggunaan APAR', description: 'Jenis kebakaran kelas A, B, C, D dan memadamkan api dengan metode PASS.', xpReward: 40, linkPdf: 'https://example.com/apar_guide.pdf' },
      { id: 'sub_k3_loto', title: 'Lockout Tagout (LOTO)', description: 'Isolasi energi berbahaya (elektrikal/hidrolik) selama perbaikan alat berat.', xpReward: 45, linkPdf: 'https://example.com/loto_procedure.pdf' }
    ]
  },
  {
    id: 'mat_gambar_teknik',
    title: 'Gambar Teknik Otomotif Alat Berat',
    description: 'Membaca blueprint gambar kerja komponen mekanikal dengan simbol standar ISO.',
    category: 'KELAS X',
    groupName: 'GAMBAR TEKNIK',
    subMaterials: [
      { id: 'sub_gt_dasar', title: 'Dasar Gambar Teknik', description: 'Kertas gambar, jenis arsiran, penentuan tebal garis koordinat.', xpReward: 30, linkPdf: 'https://example.com/drawing_basics.pdf' },
      { id: 'sub_gt_proyeksi', title: 'Proyeksi Orthogonal', description: 'Perbedaan proyeksi Eropa dan proyeksi Amerika dalam interpretasi 3D.', xpReward: 35, linkPdf: 'https://example.com/projection.pdf' },
      { id: 'sub_gt_simbol', title: 'Simbol Teknik Hidrolik & Listrik', description: 'Lambang katup, filter, pompa hidrolik, resistor, sekring, sakelar.', xpReward: 40, linkPdf: 'https://example.com/schematic_symbols.pdf' }
    ]
  },
  {
    id: 'mat_maintenance',
    title: 'Pemeliharaan Dasar (Basic Maintenance)',
    description: 'Prosedur penting untuk menjamin masa pakai operasional alat berat binaan United Tractors tetap optimal.',
    category: 'KELAS X',
    groupName: 'BASIC MAINTENANCE',
    subMaterials: [
      { id: 'sub_maint_daily', title: 'Daily Inspection (Walk-around Check)', description: 'Pemeriksaan radiator, oli mesin, visual undercarriage track sebelum start unit.', xpReward: 35, linkPdf: 'https://example.com/walkaround_check.pdf' },
      { id: 'sub_maint_periodic', title: 'Periodic Service', description: 'Ganti filter solar, filter oli engine secara berkala (250 jam, 500 jam, 1000 jam).', xpReward: 45, linkPdf: 'https://example.com/periodic_servicing.pdf' }
    ]
  },
  {
    id: 'mat_product_knowledge',
    title: 'Pengetahuan Produk (Product Knowledge)',
    description: 'Mengenal nama, kegunaan, spesifikasi pabrikan model ekskavator, dump truck, dan motor grader.',
    category: 'KELAS X',
    groupName: 'PRODUCT KNOWLEDGE',
    subMaterials: [
      {
        id: 'sub_prod_komatsu',
        title: 'United Tractors & Komatsu Product Portfolio',
        description: 'Membaca model name (PC250-10, HD785-7, GD511A) untuk mengidentifikasi tonase ekskavator, kapasitas dump truck pada program SOBAT.',
        xpReward: 40,
        linkPdf: 'https://komatsu.com/brochures/PC200-8_catalog.pdf',
        linkVideo: 'https://www.youtube.com/watch?v=R94r37bF9zE',
        linkModel3D: 'https://sketchfab.com/models/komatsu-pc200-excavator-3d'
      }
    ]
  },

  // ==================== KELAS XI & XII ====================
  {
    id: 'mat_diesel_engine',
    title: 'Sistem Mesin Diesel Alat Berat',
    description: 'Struktur mesin performa tinggi, sistem induksi udara, sistem bahan bakar bertekanan tinggi Common Rail.',
    category: 'KELAS XI-XII',
    groupName: 'DIESEL ENGINE',
    subMaterials: [
      { id: 'sub_eng_basic', title: 'Basic Engine Knowledge', description: 'Siklus diesel 4 langkah, perbandingan rasio kompresi tinggi, efisiensi termal pembakaran solar.', xpReward: 40, linkPdf: 'https://example.com/diesel_cycle.pdf' },
      { id: 'sub_eng_comp', title: 'Komponen Engine', description: 'Silinder block, piston ring clearance, crankshaft journal, cylinder head dual overhead cam.', xpReward: 50, linkPdf: 'https://example.com/engine_parts.pdf' },
      { id: 'sub_eng_sys', title: 'Engine System: Turbocarger & Fuel System', description: 'Prinsip boost turbocharger, sirkuit solar Fuel Injection Pump (FIP) dan electronic injector common rail.', xpReward: 55, linkPdf: 'https://example.com/fuel_induction_system.pdf' },
      { id: 'sub_eng_test', title: 'Testing and Adjusting', description: 'Mengukur tekanan kompresi silinder, setel kerapatan katup (valve clearance) diesel engine.', xpReward: 60, linkPdf: 'https://example.com/valve_adjustment.pdf' }
    ]
  },
  {
    id: 'mat_hydraulic',
    title: 'Sistem Hidrolik Alat Berat',
    description: 'Memahami transfer energi tekanan fluida melalui pompa piston, solenoid control valve, dan silinder aktuator beban tinggi.',
    category: 'KELAS XI-XII',
    groupName: 'HYDRAULIC',
    subMaterials: [
      { id: 'sub_hyd_prinsip', title: 'Prinsip Dasar Hidrolik & Hukum Pascal', description: 'Mengapa fluida dimanfaatkan untuk gaya dorong masif, hubungan tekanan P = F / A.', xpReward: 40, linkPdf: 'https://example.com/hydraulic_pascal.pdf' },
      { id: 'sub_hyd_tank', title: 'Tangki Hidrolik', description: 'Jenis pressurized tank dan non-pressurized tank beserta fungsi baffle plate, breather element.', xpReward: 40, linkPdf: 'https://example.com/hydraulic_tank.pdf' },
      { id: 'sub_hyd_pump', title: 'Pompa Hidrolik (Hydraulic Pump)', description: 'Konstruksi variable displacement piston pump, gear pump, pengatur swash plate control.', xpReward: 55, linkPdf: 'https://example.com/hydraulic_pump.pdf' },
      { id: 'sub_hyd_valves', title: 'Control Valve', description: 'Main relief valve, spool valve redirection, control valve pressure-compensated untuk multi-spool.', xpReward: 50, linkPdf: 'https://example.com/control_valves.pdf' },
      { id: 'sub_hyd_actuator', title: 'Hydraulic Actuator', description: 'Prinsip kerja hydraulic cylinder (double acting) dan travel motor piston.', xpReward: 45, linkPdf: 'https://example.com/actuator_basics.pdf' }
    ]
  },
  {
    id: 'mat_electrical',
    title: 'Sistem Kelistrikan & Elektronika Alat Berat',
    description: 'Menganalisis rangkaian kelistrikan starting, alternator charging, perkabelan konektor tahan air (DEUTSCH connector).',
    category: 'KELAS XI-XII',
    groupName: 'ELECTRICAL',
    subMaterials: [
      { id: 'sub_el_prinsip', title: 'Prinsip Dasar Kelistrikan', description: 'Hukum Ohm, tegangan seri-paralel, menghitung sirkuit drop voltage kelistrikan.', xpReward: 40, linkPdf: 'https://example.com/electrical_basics.pdf' },
      { id: 'sub_el_electro', title: 'Komponen Elektronika Dasar', description: 'Fungsi dioda penyearah, transistor switching, relay pelindung sirkuit.', xpReward: 45, linkPdf: 'https://example.com/electronics_basics.pdf' },
      { id: 'sub_el_battery', title: 'Battery (Aki) Maintenance', description: 'Pengukuran berat jenis elektrolit sel baterai aki menggunakan hidrometer, pengisian arus luar.', xpReward: 50, linkPdf: 'https://example.com/battery_maintenance.pdf' },
      { id: 'sub_el_schematic', title: 'Membaca Kabel Kelistrikan (Simbol & Connector)', description: 'Decoding warna kabel skema pabrikan (BW, Lg, YR), merakit DEUTSCH waterproof connector.', xpReward: 60, linkPdf: 'https://example.com/schematics_wiring.pdf' },
      { id: 'sub_el_starting', title: 'Starting System', description: 'Sirkuit motor starter, pull-in coil, hold-in coil, pinion gear engaging.', xpReward: 55, linkPdf: 'https://example.com/starting_system.pdf' },
      { id: 'sub_el_charging', title: 'Charging System (Alternator)', description: 'Alternator, sirkuit regulator tegangan elektronik menjaga tegangan DC 28V.', xpReward: 55, linkPdf: 'https://example.com/charging_system.pdf' }
    ]
  },
  {
    id: 'mat_powertrain',
    title: 'Powertrain & Undercarriage Alat Berat',
    description: 'Sistem transmisi gerak: torque converter, planetary transmission, direct drive, track undercarriage assembly.',
    category: 'KELAS XI-XII',
    groupName: 'POWERTRAIN AND UNDERCARRIAGE',
    subMaterials: [
      { id: 'sub_pt_steering_wheel', title: 'Steering System Wheel', description: 'Sirkuit orbitrol steering, silinder kemudi articulated pada wheel loader.', xpReward: 45, linkPdf: 'https://example.com/steering_wheel.pdf' },
      { id: 'sub_pt_crawler', title: 'Steering & Brake Crawler', description: 'Sistem kemudi kopling basah (wet clutch) dan pengereman kiri-kanan crawler tractor.', xpReward: 50, linkPdf: 'https://example.com/hydraulic_crawler_steering.pdf' },
      { id: 'sub_pt_direct', title: 'Direct Drive Transmission', description: 'Kopling utama, transmisi sinkronisasi rasion gigi poros transmisi.', xpReward: 40, linkPdf: 'https://example.com/direct_drive.pdf' },
      { id: 'sub_pt_torque', title: 'Torque Converter & Torqflow', description: 'Stator, impeller, turbine wheel, pelipatgandaan torsi hidrodinamik transmisi.', xpReward: 55, linkPdf: 'https://example.com/torque_converter.pdf' },
      { id: 'sub_pt_undercarriage', title: 'Undercarriage (Kerangka Bawah)', description: 'Track link joint pin, track roller, front idler tension recoil spring, sprocket segment teeth.', xpReward: 50, linkPdf: 'https://example.com/undercarriage_parts.pdf' }
    ]
  },
  {
    id: 'mat_operator',
    title: 'Operator & Keselamatan Operasi Unit (Basic Driving)',
    description: 'Metode penanganan (handling) unit wheel-loader, ekskavator, dan forklift secara aman di lapangan proyek.',
    category: 'KELAS XI-XII',
    groupName: 'OPERATOR / BASIC DRIVING',
    subMaterials: [
      {
        id: 'sub_op_forklift',
        title: 'Operasi Forklift Dasar',
        description: 'SOP pengangkatan kargo, manuver tikungan sempit, mengamankan pusat gravitasi beban.',
        xpReward: 40,
        linkPdf: 'https://example.com/forklift_sop.pdf',
        linkVideo: 'https://www.youtube.com/watch?v=b0S9g2wzQ3c',
        linkSimulasi: 'https://he-simulators.com/forklift-sim'
      },
      {
        id: 'sub_op_excavator',
        title: 'Operasi Excavator Komatsu PC200',
        description: 'SOP sinkronisasi gerakan boom, arm, bucket, swing house, dan perataan bidang kerja tanah.',
        xpReward: 50,
        linkPdf: 'https://example.com/pc200_driving_sop.pdf',
        linkVideo: 'https://www.youtube.com/watch?v=Kzly_tT0R0c',
        linkSimulasi: 'https://he-simulators.com/excavator-sim'
      }
    ]
  },
  {
    id: 'mat_troubleshoot',
    title: 'Mendiagnosis Kerusakan (Basic Troubleshooting)',
    description: 'Merumuskan 8 langkah analisis masalah (8 steps troubleshooting) mesin diesel dsn sirkuit hidrolik.',
    category: 'KELAS XI-XII',
    groupName: 'BASIC TROUBLESHOOTING',
    subMaterials: [
      { id: 'sub_tb_engine', title: 'Engine Troubleshooting', description: 'Melacak penyebab asap hitam pekat (kekurangan aliran udara/kelebihan solar), loss of power.', xpReward: 55, linkPdf: 'https://example.com/engine_troubleshooting.pdf' },
      { id: 'sub_tb_hydraulic', title: 'Hydraulic Troubleshooting', description: 'Menganalisis pergerakan boom lambat (slow travel/low relief pressure) menggunakan pressure gauge.', xpReward: 60, linkPdf: 'https://example.com/hydraulic_troubleshooting_flows.pdf' }
    ]
  }
];
