export type ProjectCategory =
  | 'Tümü'
  | 'Web & Uygulama'
  | 'Masaüstü / Rust'
  | 'Donanım & IoT'
  | 'Topluluk';

export type ProjectStatus = 'CANLI' | 'TAMAMLANDI' | 'AKTİF' | 'ASKIDA';

export type HardwareModelId = 'caretta' | 'esp32' | 'bmo';

export interface ProfileStatusItem {
  label: string;
  value: string;
}

export interface ProfileLinks {
  github: string;
  linkedin: string;
  instagram: string;
  kozmik: string;
}

export interface ProfileInfo {
  name: string;
  shortName: string;
  handle: string;
  roleBadge: string;
  headline: string;
  bio: string;
  currentStatus: ProfileStatusItem[];
  links: ProfileLinks;
}

export interface FeaturedProject {
  id: string;
  title: string;
  subtitle: string;
  status: ProjectStatus;
  category: Exclude<ProjectCategory, 'Tümü'>;
  summary: string;
  highlights: string[];
  tech: string[];
  meta?: string;
  liveUrl?: string;
  githubUrl?: string;
}

export interface OtherProject {
  id: string;
  title: string;
  status: ProjectStatus;
  category: Exclude<ProjectCategory, 'Tümü'>;
  description: string;
  tech: string[];
  url?: string;
  modelId?: HardwareModelId;
}

export interface TechStackCategory {
  id: string;
  title: string;
  items: string[];
}

export interface EducationItem {
  id: string;
  institution: string;
  faculty?: string;
  degree: string;
  period: string;
  status: string;
  isCurrent: boolean;
}

export interface HardwareUseItem {
  label: string;
  value: string;
}

export interface AboutInfo {
  paragraphs: string[];
  interests: string[];
  hardwareUses: HardwareUseItem[];
}

export interface HardwareSpecItem {
  label: string;
  value: string;
}

export interface HardwareModelMeta {
  id: HardwareModelId;
  title: string;
  subtitle: string;
  status: ProjectStatus;
  accent: string;
  specs: HardwareSpecItem[];
}

export const PROFILE: ProfileInfo = {
  name: 'Melih Taştan',
  shortName: 'melih.',
  handle: 'GhostSpidey',
  roleBadge: 'MEKATRONİK MÜHENDİSLİĞİ · ROBOTİK & YZ · MAKER',
  headline: 'Melih Taştan',
  bio: 'Yazılım, gömülü sistemler, robotik ve yerel yapay zekâ araçlarını birleştirerek sade ve işe yarar şeyler geliştiriyorum.',
  currentStatus: [
    {
      label: 'Eğitim',
      value: 'MCBÜ Mekatronik Mühendisliği (ESTÜ Robotik & YZ mezunu)',
    },
    {
      label: 'Aktif Odak',
      value: 'Otonom Caretta Caretta Robotu, 2. Beyin, Kozmik Çizgi Roman (GhostSpidey)',
    },
    {
      label: 'Yaklaşım',
      value: 'Açık kaynak · Self-hosted · Koyu tema',
    },
  ],
  links: {
    github: 'https://github.com/melihtastan',
    linkedin: 'https://www.linkedin.com/in/melih-taştan-57a77b377/',
    instagram: 'https://instagram.com/melihtastn',
    kozmik: 'https://kozmikcizgiroman.com',
  },
};

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'Tümü',
  'Web & Uygulama',
  'Masaüstü / Rust',
  'Donanım & IoT',
  'Topluluk',
];

export const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    id: 'cevirmen-olcucu',
    title: 'Çevirmen Ölçücü',
    subtitle: 'Çizgi Roman Çevirmen Değerlendirme Platformu',
    status: 'CANLI',
    category: 'Web & Uygulama',
    summary:
      'Çizgi roman çevirmen adaylarını Dil & Üslup Yetkinliği ve Doküman & Zanaat Özeni olmak üzere iki eksende değerlendiren web tabanlı Aday Sınav Portalı ve Admin Değerlendirme Paneli.',
    highlights: [
      'Zorunlu davet kodu sistemi (KCR-000-000) ve gerçek çizgi roman panelleriyle 16 soruluk sınav akışı',
      'Tiptap zengin metin editörü ve çift katmanlı otomatik kayıt (localStorage + Cloud Firestore)',
      '5 kriterli admin rubriği, yan yana karşılaştırma (Compare Mode) ve otomatik format denetçisi',
      'Tek tıkla .docx dışa aktarım, Vitest (25/25 test) ve GitHub Actions üzerinden sürekli yayın',
    ],
    tech: ['React', 'TypeScript', 'Tailwind CSS', 'Tiptap', 'Firebase'],
    meta: '25/25 Test · GitHub Pages',
    liveUrl: 'https://melihtastan.github.io/kozmik-cevirmen-olcucu/',
    githubUrl: 'https://github.com/melihtastan/kozmik-cevirmen-olcucu',
  },
  {
    id: 'vellum',
    title: 'Vellum',
    subtitle: 'Ultra-Hafif Editoryal Markdown Okuyucu',
    status: 'TAMAMLANDI',
    category: 'Masaüstü / Rust',
    summary:
      'Sıfır frontend framework’üyle, okuma deneyimi ve hız odaklı geliştirilmiş native Windows Markdown okuyucusu. Tam bağımsız 6.28 MB .exe olarak derlenir.',
    highlights: [
      'Tam bağımsız 6.28 MB çalıştırılabilir .exe (minimal release 4.13 MB) ile anında açılış',
      '4 WCAG uyumlu tema (Paper, Sepia, Slate, Obsidian) ve yerel variable fontlar (Newsreader, Inter, JetBrains Mono)',
      'Canlı dosya izleme (notify), Ctrl+K komut paleti, Ctrl+F belge içi arama ve Zen modu',
      'Scroll-spy içindekiler rayı, görsel Lightbox ve tembel yüklenen highlight.js, KaTeX, Mermaid desteği',
    ],
    tech: ['Tauri v2', 'Rust', 'Vanilla TS', 'Vite', 'pulldown-cmark'],
    meta: '6.28 MB · Windows Native',
  },
  {
    id: 'kozmik-depo',
    title: 'KozmikDepo',
    subtitle: 'Çizgi Roman Ekip Çeviri & Balonlama Yönetim Platformu',
    status: 'TAMAMLANDI',
    category: 'Web & Uygulama',
    summary:
      'kozmikcizgiroman.com ekibi için seri ve bölüm bazlı çeviri, balonlama, son kontrol ve arşivleme yönetim sistemi. Yerelde veya Docker ile VPS’te çalışır.',
    highlights: [
      'Kapalı devre hesap ve tek kullanımlık davet kodu sistemi, çoklu rol ve seri izolasyonu (ADMIN, TRANSLATOR, LETTERER, EDITOR)',
      'Türkçe karakter korumalı .docx/.pdf/.txt/.md/.rtf yükleme, .zip/.cbz paketleme ve PSD kaynak arşivi',
      'Yan yana ve perde kaydırmalı kontrol stüdyosu, koordinatlı revizyon pinleri',
      'Seri Terim Sözlüğü, Font Deposu, Ctrl+K komut paleti ve Discord/Telegram webhook bildirimleri',
    ],
    tech: ['Node.js 24', 'SQLite WAL', 'React 18', 'TypeScript', 'Docker'],
    meta: 'Self-Hosted · Docker',
  },
  {
    id: 'ogrenme-alani',
    title: 'Öğrenme Alanı',
    subtitle: 'Kişisel Yapay Zekâ Destekli Öğrenme Stüdyosu',
    status: 'TAMAMLANDI',
    category: 'Web & Uygulama',
    summary:
      'Seçilen herhangi bir konu için çok günlük çalışma planı, ders materyalleri, 4 farklı formatta video/slayt anlatımları, PDF özetler ve quizler üreten yerel öğrenme platformu.',
    highlights: [
      'Remotion tabanlı 30 FPS motion-graphics video motoru (16:9 YouTube + 9:16 dikey Reels/Shorts)',
      'edge-tts ile kelime bazlı karaoke altyazı senkronizasyonu ve FFmpeg geçiş efektleri',
      'Google Takvim / .ics çalışma bloğu oluşturma ve dışa aktarım',
      '2. Beyin not kasasıyla doğrudan konu ve özet senkronizasyonu',
    ],
    tech: ['React', 'Node.js 24', 'Python', 'Remotion', 'Gemini API'],
    meta: '30 FPS Video Motoru · Yerel',
  },
];

export const OTHER_PROJECTS: OtherProject[] = [
  {
    id: 'kozmik-cizgi-roman',
    title: 'Kozmik Çizgi Roman',
    status: 'AKTİF',
    category: 'Topluluk',
    description:
      'Kurucu ekip üyesi olarak açıldığı günden beri GhostSpidey adıyla balonlama (balon temizleme, Türkçe metin yerleştirme) ve siteye yükleme süreçlerini yürütüyorum.',
    tech: ['Photoshop', 'Balonlama', 'Yayın Yönetimi'],
    url: 'https://kozmikcizgiroman.com',
  },
  {
    id: 'otonom-caretta',
    title: 'Otonom Caretta Caretta Robotu',
    status: 'AKTİF',
    category: 'Donanım & IoT',
    description:
      'MCBÜ Mekatronik Mühendisliği kapsamında geliştirilen, sensör füzyonu ve otonom yön bulma odaklı robot projesi.',
    tech: ['C / C++', 'ESP32', 'Sensörler', 'Motor Sürücü'],
    modelId: 'caretta',
  },
  {
    id: 'ikinci-beyin',
    title: '2. Beyin & Yerel AI Asistan',
    status: 'AKTİF',
    category: 'Web & Uygulama',
    description:
      'AvenoxBeyin v3 ve Git yedekleme üzerine kurulu kişisel bilgi/hafıza kasası; LM Studio ile yerel asistan arayüzü ve QLoRA fine-tune hedefi.',
    tech: ['Python', 'LM Studio', 'Git', 'QLoRA'],
  },
  {
    id: 'bizim-oralar',
    title: 'Bizim Oralar',
    status: 'TAMAMLANDI',
    category: 'Web & Uygulama',
    description:
      'Firebase kimlik doğrulama ve bulut veritabanı altyapısı üzerine geliştirilmiş mobil uygulama.',
    tech: ['Flutter', 'Dart', 'Firebase'],
  },
  {
    id: 'esp32-hyperion',
    title: 'ESP32 + Hyperion Ambilight',
    status: 'TAMAMLANDI',
    category: 'Donanım & IoT',
    description:
      'ESP32 ve adreslenebilir WS2812B LED şeritleri (WLED) tabanlı, ekran içeriğine gerçek zamanlı tepki veren ortam aydınlatması.',
    tech: ['ESP32', 'WLED', 'WS2812B', 'Hyperion'],
    modelId: 'esp32',
  },
  {
    id: 'akilli-calisma-odasi',
    title: 'Çok Odalı Akıllı Çalışma Odası',
    status: 'TAMAMLANDI',
    category: 'Donanım & IoT',
    description:
      'Gömülü mikrodenetleyiciler, çevresel sensörler ve röle/aydınlatma otomasyonu üzerine kurulu akıllı oda projesi.',
    tech: ['ESP8266', 'DHT11', 'IoT', 'Otomasyon'],
  },
  {
    id: 'poni-rea',
    title: 'Poni 1.9.0 Tersine Mühendislik',
    status: 'TAMAMLANDI',
    category: 'Masaüstü / Rust',
    description:
      'Portable Rust/Tauri PE32+ uygulamasının Ghidra 12.2 ile statik analizi; gömülü 84 frontend dosyasının çıkarılması ve 83 Rust modülünün rekonstrüksiyonu.',
    tech: ['Ghidra 12.2', 'Rust', 'Tauri 2', 'PE32+'],
  },
  {
    id: 'bmo-v2',
    title: 'BMO_V2',
    status: 'ASKIDA',
    category: 'Donanım & IoT',
    description:
      'ESP32-S3 Mini, TFT ekran, I2S ses (MAX98357A/INMP441) ve yerel LM Studio destekli fiziksel masaüstü asistanı.',
    tech: ['ESP32-S3 Mini', 'I2S Ses', 'TFT', 'LM Studio'],
    modelId: 'bmo',
  },
];

export const TECH_STACK: TechStackCategory[] = [
  {
    id: 'languages',
    title: 'Diller',
    items: [
      'Python',
      'C / C++',
      'TypeScript',
      'JavaScript',
      'Rust',
      'Dart / Flutter',
      'SQL / SQLite',
    ],
  },
  {
    id: 'web-desktop',
    title: 'Web & Masaüstü',
    items: [
      'React',
      'Vue.js',
      'Vite',
      'Tailwind CSS',
      'Node.js',
      'Express',
      'FastAPI',
      'Flask',
      'Tauri v2',
      'Firebase',
      'Docker',
    ],
  },
  {
    id: 'ai-vision',
    title: 'Yapay Zekâ & Görüntü İşleme',
    items: [
      'PyTorch',
      'Ultralytics YOLO',
      'Transformers',
      'OpenCV',
      'MediaPipe',
      'LM Studio',
      'Ollama',
    ],
  },
  {
    id: 'embedded-maker',
    title: 'Gömülü Sistemler & Maker',
    items: [
      'ESP32 / S2 / S3',
      'ESP8266',
      'Arduino',
      'Raspberry Pi Zero 2 W',
      'I2S / TFT / RFID / WLED',
      'KiCad',
    ],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    id: 'mcbu',
    institution: 'Manisa Celal Bayar Üniversitesi',
    faculty: 'Hasan Ferdi Turgutlu Teknoloji Fakültesi',
    degree: 'Mekatronik Mühendisliği (Lisans)',
    period: 'Devam Ediyor',
    status: 'Aktif · DGS ile geçiş',
    isCurrent: true,
  },
  {
    id: 'estu',
    institution: 'Eskişehir Teknik Üniversitesi',
    degree: 'Robotik ve Yapay Zekâ (Ön Lisans)',
    period: 'Mezun',
    status: '3.20 / 4.00 GNO',
    isCurrent: false,
  },
];

export const ABOUT: AboutInfo = {
  paragraphs: [
    'Eskişehir Teknik Üniversitesi Robotik ve Yapay Zekâ programından mezun olduktan sonra DGS ile Manisa Celal Bayar Üniversitesi Mekatronik Mühendisliği bölümüne geçtim. Donanım tarafında sensörler, devreler ve mikrodenetleyicilerle prototip üretmeyi; yazılım tarafında ise kendi iş akışımı hızlandıran masaüstü, web ve yerel yapay zekâ araçları geliştirmeyi seviyorum.',
    'Ekran başındaki üretimin dışında kozmikcizgiroman.com ekibinde GhostSpidey adıyla Spider-Man ve bağımsız çizgi romanların balonlama ve yayın süreçlerini yürütüyorum. Boş zamanlarımda PlayStation 4’te Sekiro ve Elden Ring gibi soulslike oyunlar oynuyor, kışın snowboard yapıyor, bilardo masasında vakit geçiriyor ve Türkçe rock dinliyorum.',
  ],
  interests: [
    'Marvel & Spider-Man',
    'Soulslike (PS4)',
    'Snowboard',
    'Bilardo',
    'Adventure Time / BMO',
    'Türkçe Rock',
  ],
  hardwareUses: [
    {
      label: 'Bilgisayar',
      value: 'HP Victus 16 — Intel i7-14700HX, NVIDIA RTX 4060 (8 GB), 16 GB RAM',
    },
    {
      label: 'İşletim Sistemi',
      value: 'Windows 11 (Linux dual-boot planlı)',
    },
    {
      label: 'Çevre Birimleri',
      value: '24" Samsung Odyssey G3 monitör, tam boy (%100) klavye',
    },
    {
      label: 'Gömülü / Maker Masası',
      value: 'ESP32 / S3, ESP8266, Raspberry Pi Zero 2 W, I2S ses, TFT & WLED modülleri',
    },
  ],
};

export const HARDWARE_3D_MODELS: HardwareModelMeta[] = [
  {
    id: 'caretta',
    title: 'Otonom Caretta Caretta Robotu',
    subtitle: 'Sensör füzyonlu otonom robot şasisi ve yüzgeç/palet tahrik yapısı',
    status: 'AKTİF',
    accent: '#34D399',
    specs: [
      { label: 'Kontrolcü', value: 'ESP32 + Çift Kanal Motor Sürücü' },
      { label: 'Algılama', value: 'Ultrasonik Mesafe · IMU · Renk Sensörü' },
      { label: 'Mimari', value: 'Otonom Engel Sakınma & Yön Takibi' },
    ],
  },
  {
    id: 'esp32',
    title: 'ESP32 + Hyperion Ambilight',
    subtitle: 'Adreslenebilir WS2812B LED şeritleri ve Wi-Fi WLED denetleyicisi',
    status: 'TAMAMLANDI',
    accent: '#A78BFA',
    specs: [
      { label: 'MCU', value: 'ESP32 DevKit + Loji̇k Seviye Dönüştürücü' },
      { label: 'LED Şerit', value: 'WS2812B Adreslenebilir RGB (WLED)' },
      { label: 'Protokol', value: 'Hyperion UDP / Gerçek Zamanlı Ekran Senkronu' },
    ],
  },
  {
    id: 'bmo',
    title: 'BMO_V2',
    subtitle: 'TFT ekranlı ve I2S sesli fiziksel masaüstü yapay zekâ asistanı',
    status: 'ASKIDA',
    accent: '#60A5FA',
    specs: [
      { label: 'İşlem Birimi', value: 'ESP32-S3 Mini + Yerel LM Studio API' },
      { label: 'Ekran', value: 'SPI Renkli TFT Panel (Yüz İfadeleri)' },
      { label: 'Ses Hattı', value: 'MAX98357A I2S Amfi + INMP441 Mikrofon' },
    ],
  },
];
