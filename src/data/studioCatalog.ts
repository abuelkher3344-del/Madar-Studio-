import type {
  AfshatOverlay,
  AudioClip,
  ColorGradeSettings,
  ProjectState,
  SfxType,
  StudioTemplate,
  TransitionType,
} from '../types/editor';

import heroSuiteImg from '../assets/images/hero_editing_suite_1796311312162.jpg';
import desertCinemaImg from '../assets/images/clip_desert_cinema_1796311313194.jpg';
import cityNightImg from '../assets/images/clip_city_night_1796311316300.jpg';
import artisanCoffeeImg from '../assets/images/clip_artisan_coffee_1796311313979.jpg';
import studioPodcastImg from '../assets/images/clip_studio_podcast_1796311318627.jpg';

export const STUDIO_ASSETS = {
  heroSuite: heroSuiteImg,
  desertCinema: desertCinemaImg,
  cityNight: cityNightImg,
  artisanCoffee: artisanCoffeeImg,
  studioPodcast: studioPodcastImg,
};

export interface MediaAssetItem {
  id: string;
  titleAr: string;
  titleEn: string;
  src: string;
  duration: number;
  resolution: string;
  fps: number;
}

export const STOCK_MEDIA_LIBRARY: MediaAssetItem[] = [
  {
    id: 'media-desert',
    titleAr: 'كثبان الصحراء — الساعة الذهبية',
    titleEn: 'Desert Dunes — Golden Hour',
    src: STUDIO_ASSETS.desertCinema,
    duration: 6,
    resolution: '4K RAW',
    fps: 60,
  },
  {
    id: 'media-city',
    titleAr: 'أفق المدينة ليلاً — انعكاس مائي',
    titleEn: 'Waterfront Skyline — Twilight',
    src: STUDIO_ASSETS.cityNight,
    duration: 6,
    resolution: '4K UHD',
    fps: 60,
  },
  {
    id: 'media-coffee',
    titleAr: 'صب القهوة المختصة — إعلان تجاري',
    titleEn: 'Artisan Coffee Pour — Commercial',
    src: STUDIO_ASSETS.artisanCoffee,
    duration: 6,
    resolution: '4K ProRes',
    fps: 120,
  },
  {
    id: 'media-podcast',
    titleAr: 'كواليس التصوير والعدسة السينمائية',
    titleEn: 'Cinema Lens Calibration — Stage',
    src: STUDIO_ASSETS.studioPodcast,
    duration: 6,
    resolution: '4K Log',
    fps: 24,
  },
];

export interface AfshatPreset {
  id: string;
  titleAr: string;
  titleEn: string;
  overlayText: string;
  subtext: string;
  category: 'comedy' | 'reaction' | 'dramatic' | 'transition';
  soundType: SfxType;
  accentColor: string;
  duration: number;
}

export const AFSHAT_LIBRARY: AfshatPreset[] = [
  {
    id: 'ya-sater',
    titleAr: 'أفشة: يا ساتر استر!',
    titleEn: 'Stinger: Plot Twist!',
    overlayText: 'يا ساتر استر!',
    subtext: 'صدمة درامية + ضربة باس',
    category: 'comedy',
    soundType: 'boom',
    accentColor: '#F59E0B',
    duration: 2.5,
  },
  {
    id: 'lahzat-edrak',
    titleAr: 'أفشة: لحظة إدراك...',
    titleEn: 'Stinger: Moment of Realization',
    overlayText: 'لحظة إدراك...',
    subtext: 'توقف درامي + خدش أسطوانة',
    category: 'reaction',
    soundType: 'scratch',
    accentColor: '#EF4444',
    duration: 2.8,
  },
  {
    id: 'eih-elgamal',
    titleAr: 'أفشة: إيه الجمال ده!',
    titleEn: 'Stinger: Pure Perfection!',
    overlayText: 'إيه الجمال ده!',
    subtext: 'تشجيع + تصفيق حيوي',
    category: 'comedy',
    soundType: 'applause',
    accentColor: '#10B981',
    duration: 2.5,
  },
  {
    id: 'qafsha',
    titleAr: 'أفشة: قفشة عالمية',
    titleEn: 'Stinger: Punchline Hit',
    overlayText: 'قفشة عالمية!',
    subtext: 'طبول كوميدية Ba-Dum-Tss',
    category: 'comedy',
    soundType: 'drumroll',
    accentColor: '#38BDF8',
    duration: 2.4,
  },
  {
    id: 'baad-qalil',
    titleAr: 'فاصل: بعد قليل...',
    titleEn: 'Break: Coming Up Next...',
    overlayText: 'بعد قليل...',
    subtext: 'انتقال هوائي سريع Whoosh',
    category: 'transition',
    soundType: 'whoosh',
    accentColor: '#E2E8F0',
    duration: 2.2,
  },
  {
    id: 'boom-sync',
    titleAr: 'تأثير: دخول سينمائي',
    titleEn: 'Stinger: Cinematic Reveal',
    overlayText: 'المشهد الحاسم',
    subtext: 'تصاعد تشويقي Riser',
    category: 'dramatic',
    soundType: 'riser',
    accentColor: '#F97316',
    duration: 3.0,
  },
];

export interface LutPreset {
  id: string;
  nameAr: string;
  nameEn: string;
  settings: ColorGradeSettings;
}

export const COLOR_LUTS: LutPreset[] = [
  {
    id: 'desert-gold',
    nameAr: 'ذهب الصحراء السينمائي',
    nameEn: 'Desert Gold Cinema',
    settings: { presetName: 'Desert Gold', exposure: 6, contrast: 18, saturation: 14, warmth: 22, vignette: 24 },
  },
  {
    id: 'teal-amber',
    nameAr: 'تباين ليلي (Teal & Amber)',
    nameEn: 'Nocturne Teal & Amber',
    settings: { presetName: 'Nocturne Teal', exposure: -4, contrast: 26, saturation: 10, warmth: -12, vignette: 35 },
  },
  {
    id: 'commercial-crisp',
    nameAr: 'إعلان تجاري ناصع',
    nameEn: 'Commercial Crisp',
    settings: { presetName: 'Commercial Crisp', exposure: 10, contrast: 14, saturation: 20, warmth: 6, vignette: 10 },
  },
  {
    id: 'noir-film',
    nameAr: 'أبيض وأسود كلاسيكي (Noir)',
    nameEn: 'Classic 35mm Noir',
    settings: { presetName: '35mm Noir', exposure: 2, contrast: 36, saturation: -50, warmth: 0, vignette: 45 },
  },
  {
    id: 'matte-doc',
    nameAr: 'وثائقي هادئ (Matte)',
    nameEn: 'Documentary Matte',
    settings: { presetName: 'Doc Matte', exposure: 0, contrast: -8, saturation: -14, warmth: 8, vignette: 18 },
  },
  {
    id: 'neutral',
    nameAr: 'الألوان الأصلية (REC.709)',
    nameEn: 'Neutral REC.709',
    settings: { presetName: 'Neutral', exposure: 0, contrast: 0, saturation: 0, warmth: 0, vignette: 0 },
  },
];

export const TRANSITION_OPTIONS: { id: TransitionType; labelAr: string; labelEn: string }[] = [
  { id: 'dissolve', labelAr: 'تلاشي ناعم (Dissolve)', labelEn: 'Cross Dissolve' },
  { id: 'whip', labelAr: 'انزلاق سريع (Whip Pan)', labelEn: 'Whip Pan' },
  { id: 'zoom', labelAr: 'تكبير حركي (Zoom Blur)', labelEn: 'Zoom Blur' },
  { id: 'glitch', labelAr: 'وميض رقمي (Glitch)', labelEn: 'Digital Glitch' },
  { id: 'burn', labelAr: 'احتراق فيلم (Film Burn)', labelEn: 'Film Burn' },
  { id: 'fade', labelAr: 'تعتيم سينمائي (Fade)', labelEn: 'Cinema Fade' },
  { id: 'none', labelAr: 'قطع مباشر (Hard Cut)', labelEn: 'Hard Cut' },
];

export interface AudioSfxPreset {
  id: string;
  titleAr: string;
  titleEn: string;
  category: 'sfx' | 'music' | 'comedy';
  soundType: SfxType;
  duration: number;
  bpm: number;
  peaks: number[];
}

export const AUDIO_LIBRARY: AudioSfxPreset[] = [
  {
    id: 'sfx-cinematic',
    titleAr: 'ضربة سينمائية عميقة (Sub Hit)',
    titleEn: 'Deep Cinema Sub Impact',
    category: 'sfx',
    soundType: 'cinematic',
    duration: 3.5,
    bpm: 100,
    peaks: [95, 82, 68, 54, 42, 34, 24, 18, 12, 8],
  },
  {
    id: 'sfx-whoosh',
    titleAr: 'انتقال هوائي سريع (Whoosh)',
    titleEn: 'Fast Air Whoosh',
    category: 'sfx',
    soundType: 'whoosh',
    duration: 2.0,
    bpm: 120,
    peaks: [18, 36, 72, 94, 86, 52, 28, 14],
  },
  {
    id: 'sfx-drumroll',
    titleAr: 'طبلة القفشة الكوميدية',
    titleEn: 'Comedy Rimshot Drum',
    category: 'comedy',
    soundType: 'drumroll',
    duration: 2.5,
    bpm: 118,
    peaks: [48, 22, 52, 20, 66, 95, 70, 35, 16],
  },
  {
    id: 'sfx-scratch',
    titleAr: 'توقف مفاجئ (Record Scratch)',
    titleEn: 'Vinyl Record Scratch',
    category: 'comedy',
    soundType: 'scratch',
    duration: 2.0,
    bpm: 110,
    peaks: [88, 74, 42, 92, 60, 26, 12],
  },
  {
    id: 'sfx-riser',
    titleAr: 'تصاعد تشويقي قبل الكشف',
    titleEn: 'Tension Build Riser',
    category: 'sfx',
    soundType: 'riser',
    duration: 4.0,
    bpm: 124,
    peaks: [12, 18, 26, 36, 48, 62, 76, 88, 98, 40],
  },
  {
    id: 'sfx-lofi',
    titleAr: 'خلفية موسيقية هادئة (Lo-Fi)',
    titleEn: 'Warm Studio Lo-Fi Bed',
    category: 'music',
    soundType: 'lofi',
    duration: 12.0,
    bpm: 96,
    peaks: [44, 62, 50, 74, 58, 46, 68, 54, 72, 60, 48, 66, 52, 70, 44, 36],
  },
  {
    id: 'sfx-applause',
    titleAr: 'تصفيق جمهور استوديو',
    titleEn: 'Studio Audience Applause',
    category: 'comedy',
    soundType: 'applause',
    duration: 3.5,
    bpm: 112,
    peaks: [64, 86, 92, 84, 78, 68, 54, 42, 28, 16],
  },
];

export const STUDIO_TEMPLATES: StudioTemplate[] = [
  {
    id: 'tpl-desert-doc',
    titleAr: 'وثائقي سينمائي 4K — رحلة الصحراء',
    titleEn: '4K Cinema Documentary — Desert Journey',
    category: 'cinema',
    aspectRatio: '16:9',
    duration: 24,
    fps: 60,
    thumbnail: STUDIO_ASSETS.desertCinema,
    colorGrade: COLOR_LUTS[0].settings,
    defaultCaptionsAr: ['حين تبدأ الرحلة عند شروق الشمس', 'كل إطار يروي قصة لا تُنسى', 'مدار ستوديو — دقة 4K سينمائية'],
    defaultCaptionsEn: ['When the journey begins at golden hour', 'Every frame tells an unforgettable story', 'Madar Studio — 4K Cinema Precision'],
    transition: 'dissolve',
    syncBpm: 96,
  },
  {
    id: 'tpl-coffee-reels',
    titleAr: 'إعلان ريلز سريع — قهوة مختصة',
    titleEn: 'High-Impact Reels — Artisan Coffee',
    category: 'reels',
    aspectRatio: '9:16',
    duration: 18,
    fps: 60,
    thumbnail: STUDIO_ASSETS.artisanCoffee,
    colorGrade: COLOR_LUTS[2].settings,
    defaultCaptionsAr: ['نكهة محمصة بعناية فائقة', 'تفاصيل دقيقة بسرعة 120 إطار', 'جرّب الإيقاع السينمائي الآن'],
    defaultCaptionsEn: ['Roasted to artisan perfection', 'Crisp detail at 120 frames per second', 'Cut on the beat with AI sync'],
    transition: 'whip',
    syncBpm: 124,
  },
  {
    id: 'tpl-city-promo',
    titleAr: 'عرض معماري ليلي — أفق المدينة',
    titleEn: 'Night Architecture Showcase — Skyline',
    category: 'commercial',
    aspectRatio: '2.39:1',
    duration: 24,
    fps: 24,
    thumbnail: STUDIO_ASSETS.cityNight,
    colorGrade: COLOR_LUTS[1].settings,
    defaultCaptionsAr: ['أضواء المساء تلتقي بجمال التصميم', 'تباين سينمائي فائق الوضوح', 'تصدير فوري بصيغة ProRes 4K'],
    defaultCaptionsEn: ['Twilight illumination meets architecture', 'High-contrast nocturnal grading', 'Instant 4K ProRes delivery'],
    transition: 'zoom',
    syncBpm: 108,
  },
  {
    id: 'tpl-creator-comedy',
    titleAr: 'بودكاست ومونتاج يوتيوب بالأفشات',
    titleEn: 'YouTube Creator & Afshat Montage',
    category: 'comedy',
    aspectRatio: '16:9',
    duration: 24,
    fps: 60,
    thumbnail: STUDIO_ASSETS.studioPodcast,
    colorGrade: COLOR_LUTS[4].settings,
    defaultCaptionsAr: ['كواليس التصوير لحظة بلحظة', 'أضف القفشة المناسبة في الثانية الصحيحة', 'مونتاج أسرع بثلاثة أضعاف بالذكاء الاصطناعي'],
    defaultCaptionsEn: ['Behind the lens, frame by frame', 'Drop reaction stingers on the exact beat', 'Cut three times faster with AI'],
    transition: 'glitch',
    syncBpm: 118,
  },
];

export interface TutorialLesson {
  id: string;
  levelAr: string;
  levelEn: string;
  durationMin: number;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  targetTab: 'media' | 'templates' | 'afshat' | 'effects' | 'audio' | 'ai';
  stepsAr: string[];
  stepsEn: string[];
}

export const INTERACTIVE_TUTORIALS: TutorialLesson[] = [
  {
    id: 'tut-basics',
    levelAr: 'مبتدئ',
    levelEn: 'Beginner',
    durationMin: 4,
    titleAr: 'القص والترتيب السريع على الخط الزمني متعدد المسارات',
    titleEn: 'Fast Multi-Track Cutting & Trimming',
    descAr: 'تعرّف على أدوات التحديد والشفرة (Razor) وتقسيم اللقطات عند مؤشر التشغيل مع التراجع الفوري.',
    descEn: 'Master the Select and Razor tools, playhead splitting, and non-destructive undo/redo.',
    targetTab: 'media',
    stepsAr: [
      'حرّك مؤشر التشغيل الذهبي على شريط الوقت لاختيار لحظة القطع.',
      'اضغط على أداة "قص عند المؤشر" لتقسيم اللقطة الحالية إلى جزأين مستقلين.',
      'اختر أي لقطة وعدّل مدتها أو سرعتها من لوحة الخصائص الجانبية.',
    ],
    stepsEn: [
      'Scrub the amber playhead across the timeline ruler to pick your cut frame.',
      'Click "Split at Playhead" to divide the active video clip cleanly.',
      'Select any clip to fine-tune duration, scale, or playback speed in the Inspector.',
    ],
  },
  {
    id: 'tut-ai-edit',
    levelAr: 'متوسط',
    levelEn: 'Intermediate',
    durationMin: 6,
    titleAr: 'التحرير التلقائي ومزامنة الصوت بالذكاء الاصطناعي',
    titleEn: 'AI Auto-Edit & Beat Sync Workflow',
    descAr: 'استخدم محرك الذكاء الاصطناعي لبناء خطة مونتاج كاملة، ضبط الإيقاع على الصوت، وتوليد الترجمة تلقائياً.',
    descEn: 'Use the AI orchestrator to build a full edit plan, align cuts to beats, and generate synced captions.',
    targetTab: 'ai',
    stepsAr: [
      'افتح تبويب "الذكاء الاصطناعي" من مكتبة الأدوات الجانبية.',
      'اكتب وصفاً مختصراً لموضوع الفيديو ثم اضغط "توليد وتطبيق خطة المونتاج".',
      'اضغط على "ضبط القطع على نبضات الصوت" لمحاذاة جميع اللقطات بدقة.',
    ],
    stepsEn: [
      'Open the AI Assist tab in the studio browser.',
      'Describe your video brief and click "Generate & Apply Edit Plan".',
      'Trigger "Snap Cuts to Audio Beats" to align video cuts to rhythm markers.',
    ],
  },
  {
    id: 'tut-afshat',
    levelAr: 'مبتدئ',
    levelEn: 'Beginner',
    durationMin: 5,
    titleAr: 'إضافة الأفشات العربية والمؤثرات الصوتية الجاهزة',
    titleEn: 'Adding Arabic Afshat & Sound Stingers',
    descAr: 'اجعل فيديوهات يوتيوب وريلز أكثر حيوية باستخدام الأفشات الحركية والمؤثرات الصوتية المتزامنة.',
    descEn: 'Bring YouTube and Reels edits to life using kinetic reaction stingers and synthesized SFX.',
    targetTab: 'afshat',
    stepsAr: [
      'انتقل إلى تبويب "الأفشات" واستمع لمعاينة الصوت قبل الإضافة.',
      'اضغط على أي أفشة لإضافتها تلقائياً على مسار V2 مع صوتها على مسار A1.',
      'اضغط تشغيل لمعاينة تزامن الحركة والصوت مباشرة على شاشة العرض.',
    ],
    stepsEn: [
      'Switch to the Afshat tab and preview each audio stinger.',
      'Click any preset to insert its graphic overlay on V2 and synced SFX on A1.',
      'Press Play to preview live kinetic timing on the canvas monitor.',
    ],
  },
  {
    id: 'tut-color-4k',
    levelAr: 'محترف',
    levelEn: 'Pro',
    durationMin: 7,
    titleAr: 'التلوين السينمائي (Color Grading) والتصدير بجودة 4K',
    titleEn: 'Cinema Color Grading & 4K Delivery',
    descAr: 'طبّق فلاتر LUT احترافية، اضبط التعريض والدفء اللوني، ثم صدّر مشروعك بجودة 4K 60fps.',
    descEn: 'Apply professional LUTs, balance exposure and warmth, and deliver crisp 4K 60fps exports.',
    targetTab: 'effects',
    stepsAr: [
      'اختر قالب تلوين من تبويب "المؤثرات" أو استخدم التلوين الذكي بالوصف النصي.',
      'وازن التعريض والتباين والتظليل المحيطي من لوحة الخصائص.',
      'اضغط زر "تصدير 4K" في الأعلى واختر الصيغة والترميز المناسبين لمنصتك.',
    ],
    stepsEn: [
      'Pick a cinematic LUT in the Effects tab or prompt the AI Color Grader.',
      'Fine-tune exposure, contrast, warmth, and vignette in the Inspector.',
      'Click "Export 4K" at the top to render and download your video.',
    ],
  },
];

export const CHANGELOG_RELEASES = [
  {
    version: '4.2',
    dateAr: 'ديسمبر 2026',
    dateEn: 'December 2026',
    titleAr: 'محرك المزامنة الصوتية الذكي وتصدير 4K بمعدل 120 إطار',
    titleEn: 'AI Beat-Sync Engine & 4K 120fps Hardware Export',
    notesAr: [
      'تسريع تصدير مقاطع 4K بنسبة 42% عبر معالجة الرسوميات.',
      'إضافة 6 أفشات عربية حركية جديدة مع مؤثرات صوتية متزامنة.',
      'دعم التثبيت الكامل كتطبيق مستقل (PWA) على الكمبيوتر والهاتف.',
    ],
    notesEn: [
      'Accelerated 4K rendering throughput by 42% with GPU pipeline tuning.',
      'Added 6 kinetic Arabic Afshat stingers with synchronized SFX.',
      'Full standalone installable PWA support across Windows, macOS, Android, and iOS.',
    ],
  },
  {
    version: '4.1',
    dateAr: 'أكتوبر 2026',
    dateEn: 'October 2026',
    titleAr: 'التشفير السحابي AES-256-GCM والنسخ الاحتياطي التلقائي',
    titleEn: 'AES-256-GCM Cloud Vault & Automatic Snapshots',
    notesAr: [
      'تشفير محلي وسحابي كامل لملفات المشاريع قبل المزامنة.',
      'استرجاع أي نسخة احتياطية سابقة بضغطة واحدة بين الهاتف والحاسوب.',
      'تحسين استهلاك الذاكرة أثناء تحرير خطوط زمنية طويلة.',
    ],
    notesEn: [
      'End-to-end AES-256-GCM project backup encryption prior to cloud sync.',
      'One-click snapshot restoration across desktop and mobile devices.',
      'Reduced memory footprint during multi-track timeline scrubbing.',
    ],
  },
];

export function createInitialProject(): ProjectState {
  const defaultAfshat: AfshatOverlay = {
    id: 'af-init-1',
    presetId: 'eih-elgamal',
    text: 'إيه الجمال ده!',
    subtext: 'تأثير حركي متزامن',
    soundType: 'chime',
    accentColor: '#F59E0B',
    start: 12.2,
    duration: 2.6,
    position: 'top',
  };

  const defaultAudio: AudioClip[] = [
    {
      id: 'aud-1',
      title: 'خلفية موسيقية سينمائية (Lo-Fi Bed)',
      soundType: 'lofi',
      start: 0,
      duration: 24,
      volume: 0.65,
      bpm: 100,
      peaks: [42, 64, 52, 78, 60, 48, 72, 58, 84, 62, 50, 76, 66, 54, 70, 56, 80, 62, 46, 58, 68, 52, 44, 32],
    },
    {
      id: 'aud-2',
      title: 'انتقال هوائي (Whoosh)',
      soundType: 'whoosh',
      start: 5.6,
      duration: 1.8,
      volume: 0.8,
      peaks: [22, 48, 88, 96, 62, 24],
    },
    {
      id: 'aud-3',
      title: 'ضربة سينمائية (Sub Hit)',
      soundType: 'boom',
      start: 12.0,
      duration: 2.2,
      volume: 0.85,
      peaks: [96, 82, 64, 48, 32, 18],
    },
  ];

  return {
    id: 'proj-desert-doc',
    name: 'فيلم وثائقي: رحلة الصحراء 4K',
    aspectRatio: '16:9',
    fps: 60,
    resolution: '3840x2160',
    duration: 24,
    colorGrade: COLOR_LUTS[0].settings,
    videoClips: [
      {
        id: 'clip-1',
        title: 'كثبان الصحراء — الساعة الذهبية',
        src: STUDIO_ASSETS.desertCinema,
        mediaType: 'image',
        start: 0,
        duration: 6,
        transition: 'dissolve',
        scale: 1.04,
        opacity: 1,
        speed: 1,
      },
      {
        id: 'clip-2',
        title: 'أفق المدينة ليلاً',
        src: STUDIO_ASSETS.cityNight,
        mediaType: 'image',
        start: 6,
        duration: 6,
        transition: 'whip',
        scale: 1.02,
        opacity: 1,
        speed: 1,
      },
      {
        id: 'clip-3',
        title: 'صب القهوة المختصة',
        src: STUDIO_ASSETS.artisanCoffee,
        mediaType: 'image',
        start: 12,
        duration: 6,
        transition: 'zoom',
        scale: 1.06,
        opacity: 1,
        speed: 1,
      },
      {
        id: 'clip-4',
        title: 'كواليس العدسة السينمائية',
        src: STUDIO_ASSETS.studioPodcast,
        mediaType: 'image',
        start: 18,
        duration: 6,
        transition: 'fade',
        scale: 1.0,
        opacity: 1,
        speed: 1,
      },
    ],
    afshatOverlays: [defaultAfshat],
    captions: [
      {
        id: 'cap-1',
        text: 'حين تبدأ الرحلة مع أول خيوط الشروق',
        start: 1.0,
        duration: 4.2,
        fontSize: 22,
        position: 'bottom',
      },
      {
        id: 'cap-2',
        text: 'مزامنة صوت وصورة بدقة سينمائية 4K',
        start: 7.2,
        duration: 4.0,
        fontSize: 22,
        position: 'bottom',
      },
      {
        id: 'cap-3',
        text: 'تفاصيل دقيقة محرّرة بسرعة الذكاء الاصطناعي',
        start: 13.5,
        duration: 4.0,
        fontSize: 22,
        position: 'bottom',
      },
    ],
    audioClips: defaultAudio,
    beatMarkers: [0, 3, 6, 9, 12, 15, 18, 21],
    syncBpm: 100,
    autoBackupEnabled: true,
    autoBackupMinutes: 5,
  };
}
