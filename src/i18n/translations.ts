import type { AppLang } from '../types/editor';

export interface TranslationPack {
  dir: 'rtl' | 'ltr';
  brand: string;
  nav: {
    home: string;
    studio: string;
    tutorials: string;
    cloud: string;
    support: string;
    openStudio: string;
  };
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    installCta: string;
    metric1Val: string;
    metric1Label: string;
    metric2Val: string;
    metric2Label: string;
    metric3Val: string;
    metric3Label: string;
    metric4Val: string;
    metric4Label: string;
  };
  landing: {
    capabilitiesTitle: string;
    capabilitiesLead: string;
    cap1Title: string;
    cap1Desc: string;
    cap2Title: string;
    cap2Desc: string;
    cap3Title: string;
    cap3Desc: string;
    cap4Title: string;
    cap4Desc: string;
    templatesTitle: string;
    templatesLead: string;
    applyTemplate: string;
    proofTitle: string;
    proofLead: string;
    platformTitle: string;
    platformDesc: string;
    downloadPc: string;
    downloadMobile: string;
    updatesTitle: string;
    footerCopy: string;
  };
  studio: {
    projectPlaceholder: string;
    saveCloud: string;
    export4k: string;
    undo: string;
    redo: string;
    aiSync: string;
    workspace: string;
    presets: {
      standard: string;
      color: string;
      audio: string;
      beginner: string;
    };
    tabs: {
      media: string;
      templates: string;
      afshat: string;
      effects: string;
      audio: string;
      ai: string;
    };
    tools: {
      select: string;
      razor: string;
      trim: string;
      text: string;
      splitAtHead: string;
      duplicate: string;
      deleteClip: string;
      importMedia: string;
    };
    inspector: {
      title: string;
      colorGrading: string;
      exposure: string;
      contrast: string;
      saturation: string;
      warmth: string;
      vignette: string;
      resetColor: string;
      clipSettings: string;
      scale: string;
      opacity: string;
      speed: string;
      transition: string;
      duration: string;
      captionText: string;
      noSelection: string;
    };
    aiPanel: {
      autoEditTitle: string;
      autoEditHint: string;
      autoEditBtn: string;
      colorMoodTitle: string;
      colorMoodHint: string;
      colorMoodBtn: string;
      captionsTitle: string;
      captionsHint: string;
      captionsBtn: string;
      beatSyncTitle: string;
      beatSyncBtn: string;
      working: string;
      applied: string;
    };
    tracks: {
      v1: string;
      v2: string;
      t1: string;
      a1: string;
    };
  };
  exportModal: {
    title: string;
    subtitle: string;
    resolution: string;
    format: string;
    codec: string;
    fps: string;
    quality: string;
    hwAccel: string;
    startExport: string;
    rendering: string;
    complete: string;
    downloadFile: string;
    close: string;
    estimatedSize: string;
  };
  tutorials: {
    title: string;
    lead: string;
    completedCount: string;
    tryInStudio: string;
    markDone: string;
    doneLabel: string;
    stepsTitle: string;
  };
  cloud: {
    title: string;
    lead: string;
    syncNow: string;
    downloadEncrypted: string;
    passphrasePlaceholder: string;
    autoBackup: string;
    intervalLabel: string;
    deviceDesktop: string;
    deviceMobile: string;
    restoreProject: string;
    deleteProject: string;
    encryptedLabel: string;
    revision: string;
    emptyProjects: string;
  };
  support: {
    title: string;
    lead: string;
    chatTitle: string;
    chatPlaceholder: string;
    send: string;
    ticketTitle: string;
    nameLabel: string;
    emailLabel: string;
    categoryLabel: string;
    messageLabel: string;
    submitTicket: string;
    ticketSuccess: string;
    changelogTitle: string;
  };
  pwa: {
    installTitle: string;
    installDesc: string;
    installBtn: string;
    iosGuideTitle: string;
    iosStep1: string;
    iosStep2: string;
    installedBadge: string;
    offlineNotice: string;
    close: string;
  };
}

export const TRANSLATIONS: Record<AppLang, TranslationPack> = {
  ar: {
    dir: 'rtl',
    brand: 'مدار ستوديو',
    nav: {
      home: 'الرئيسية',
      studio: 'استوديو المونتاج',
      tutorials: 'الدروس التفاعلية',
      cloud: 'السحابة والنسخ',
      support: 'الدعم والتحديثات',
      openStudio: 'ابدأ المونتاج الآن',
    },
    hero: {
      kicker: 'مونتاج سينمائي مدعوم بالذكاء الاصطناعي · عربي وعالمي',
      title: 'استوديو مونتاج احترافي يجمع سرعة الذكاء الاصطناعي ودقة الإخراج السينمائي',
      subtitle:
        'حرّر فيديوهاتك بدقة 4K، زامن الصوت بالصورة تلقائياً، أضف مكتبة الأفشات والمؤثرات العربية الجاهزة، وزامن مشاريعك بسحابة مشفرة بين الكمبيوتر والموبايل.',
      primaryCta: 'افتح استوديو المونتاج',
      secondaryCta: 'تصفح القوالب الجاهزة',
      installCta: 'تثبيت التطبيق للكمبيوتر والموبايل',
      metric1Val: '4K / 120fps',
      metric1Label: 'تصدير فائق السرعة بجميع الصيغ',
      metric2Val: 'AES-256',
      metric2Label: 'نسخ احتياطي سحابي مشفر تلقائياً',
      metric3Val: '4 لغات',
      metric3Label: 'واجهة عربية كاملة وتخصيص مرن',
      metric4Val: 'دعم 24/7',
      metric4Label: 'دروس تفاعلية ومساعد فني فوري',
    },
    landing: {
      capabilitiesTitle: 'أدوات متكاملة للمبتدئين والمحترفين في مساحة عمل واحدة',
      capabilitiesLead:
        'صُممت كل أداة لتختصر ساعات القص والتلوين ومزامنة الصوت، مع واجهة مظلمة مريحة للعين وقابلة للتخصيص بالكامل.',
      cap1Title: '01. التحرير التلقائي ومزامنة الصوت والصورة بالذكاء الاصطناعي',
      cap1Desc:
        'اكتب فكرة الفيديو أو أسلوب الإخراج ليقترح النظام خطة القطع، يضبط إيقاع المشاهد على نبضات الصوت، ويولّد الترجمة التلقائية بدقة عالية.',
      cap2Title: '02. مكتبة الأفشات والمؤثرات البصرية والصوتية العربية',
      cap2Desc:
        'مجموعة مختارة من الأفشات والقفشات الجاهزة، انتقالات سينمائية، فلاتر ألوان احترافية، ومؤثرات صوتية مدمجة قابلة للمعاينة الفورية والسحب على الخط الزمني.',
      cap3Title: '03. تصدير سريع بجودة 4K لجميع الصيغ العالمية',
      cap3Desc:
        'صدّر أعمالك بصيغ MP4 (H.264/HEVC) وMOV ProRes وWebM وMKV مع تسريع العتاد وضبط معدل الإطارات والبت ريت لمنصات يوتيوب وريلز والسينما.',
      cap4Title: '04. مزامنة سحابية مشفرة بين الهاتف والحاسوب',
      cap4Desc:
        'ابدأ القص على الموبايل وأكمل التلوين على الكمبيوتر مع حفظ تلقائي للنسخ الاحتياطية المشفرة وإمكانية استرجاع أي إصدار سابق بضغطة واحدة.',
      templatesTitle: 'قوالب احترافية جاهزة وقابلة للتخصيص الكامل',
      templatesLead:
        'اختر أي قالب ليتم تحميله مباشرة داخل استوديو المونتاج بكامل لقطاته، انتقالاته، تدرجه اللوني، ونصوصه القابلة للتعديل.',
      applyTemplate: 'استخدام القالب في الاستوديو',
      proofTitle: 'نتائج ملموسة في سرعة الإنتاج ودقة التزامن',
      proofLead: 'تقييمات حقيقية من فرق إنتاج وصنّاع محتوى انتقلوا إلى سير العمل الذكي داخل مدار ستوديو.',
      platformTitle: 'تطبيق واحد للكمبيوتر والموبايل — يعمل حتى بدون اتصال',
      platformDesc:
        'ثبّت مدار ستوديو كتطبيق مستقل على Windows وmacOS وAndroid وiOS مباشرة من المتصفح، مع تحديثات دورية تلقائية لتحسين الأداء والاستقرار.',
      downloadPc: 'تثبيت على الكمبيوتر',
      downloadMobile: 'تثبيت على الموبايل',
      updatesTitle: 'التحديثات الدورية وسجل استقرار النظام',
      footerCopy: 'مدار ستوديو — منصة المونتاج الاحترافي بالذكاء الاصطناعي. جميع الحقوق محفوظة.',
    },
    studio: {
      projectPlaceholder: 'اسم المشروع...',
      saveCloud: 'حفظ سحابي مشفر',
      export4k: 'تصدير 4K',
      undo: 'تراجع',
      redo: 'إعادة',
      aiSync: 'مزامنة الصوت تلقائياً',
      workspace: 'تخصيص الواجهة',
      presets: {
        standard: 'تحرير قياسي',
        color: 'تلوين سينمائي',
        audio: 'هندسة صوتية',
        beginner: 'وضع المبتدئين',
      },
      tabs: {
        media: 'الوسائط',
        templates: 'القوالب',
        afshat: 'الأفشات',
        effects: 'المؤثرات',
        audio: 'الصوتيات',
        ai: 'الذكاء الاصطناعي',
      },
      tools: {
        select: 'تحديد',
        razor: 'قص بالشفرة',
        trim: 'تهذيب الحواف',
        text: 'إضافة نص',
        splitAtHead: 'قص عند المؤشر',
        duplicate: 'تكرار',
        deleteClip: 'حذف',
        importMedia: 'استيراد فيديو أو صورة',
      },
      inspector: {
        title: 'خصائص المشهد والألوان',
        colorGrading: 'تدرج الألوان (Color Grading)',
        exposure: 'التعريض (Exposure)',
        contrast: 'التباين (Contrast)',
        saturation: 'التشبع (Saturation)',
        warmth: 'الدفء اللوني (Warmth)',
        vignette: 'التظليل المحيطي (Vignette)',
        resetColor: 'إعادة ضبط الألوان',
        clipSettings: 'إعدادات اللقطة المحددة',
        scale: 'التكبير (Scale)',
        opacity: 'الشفافية (Opacity)',
        speed: 'السرعة (Speed)',
        transition: 'الانتقال (Transition)',
        duration: 'المدة (ثانية)',
        captionText: 'نص الترجمة / العنوان',
        noSelection: 'اختر أي لقطة أو نص من الخط الزمني لتعديل خصائصه بدقة.',
      },
      aiPanel: {
        autoEditTitle: 'التحرير التلقائي الذكي (AI Auto-Edit)',
        autoEditHint: 'صف فكرة الفيديو المطلوب (مثال: فيديو ترويجي سريع لقهوة مختصة بلمسة سينمائية)...',
        autoEditBtn: 'توليد وتطبيق خطة المونتاج',
        colorMoodTitle: 'تدرج لوني بالذكاء الاصطناعي',
        colorMoodHint: 'صف الجو اللوني (مثال: غروب صحراوي دافئ بظلال عميقة)...',
        colorMoodBtn: 'تطبيق التلوين الذكي',
        captionsTitle: 'توليد الترجمة التلقائية',
        captionsHint: 'اكتب موضوع الفيديو لتوليد ترجمة متزامنة على الخط الزمني...',
        captionsBtn: 'توليد الترجمة المتزامنة',
        beatSyncTitle: 'مزامنة الصوت والصورة على الإيقاع',
        beatSyncBtn: 'ضبط القطع على نبضات الصوت',
        working: 'جاري المعالجة بالذكاء الاصطناعي...',
        applied: 'تم تطبيق التعديلات بنجاح على الخط الزمني.',
      },
      tracks: {
        v1: 'فيديو أساسي V1',
        v2: 'أفشات وملصقات V2',
        t1: 'الترجمة والنصوص T1',
        a1: 'الصوت والمؤثرات A1',
      },
    },
    exportModal: {
      title: 'تصدير المشروع بجودة 4K والصيغ العالمية',
      subtitle: 'اختر الدقة والصيغة ومعدل الإطارات لتصدير فيديو فعلي قابل للتحميل فوراً.',
      resolution: 'الدقة (Resolution)',
      format: 'الصيغة (Format)',
      codec: 'الترميز (Codec)',
      fps: 'معدل الإطارات (FPS)',
      quality: 'جودة الضغط',
      hwAccel: 'تسريع معالجة الرسوميات (GPU Acceleration)',
      startExport: 'بدء التصدير السريع',
      rendering: 'جاري معالجة الإطارات وتصدير الفيديو...',
      complete: 'اكتمل التصدير بنجاح! الملف جاهز للتحميل.',
      downloadFile: 'تحميل الفيديو المُصدّر',
      close: 'إغلاق',
      estimatedSize: 'الحجم التقديري',
    },
    tutorials: {
      title: 'الدروس التعليمية التفاعلية داخل التطبيق',
      lead: 'تعلّم أساسيات القص، التحرير بالذكاء الاصطناعي، التلوين السينمائي، وإضافة الأفشات بخطوات عملية مباشرة داخل الاستوديو.',
      completedCount: 'الدروس المكتملة',
      tryInStudio: 'طبّق مباشرة في الاستوديو',
      markDone: 'تحديد كمكتمل',
      doneLabel: 'مكتمل',
      stepsTitle: 'خطوات التطبيق العملي',
    },
    cloud: {
      title: 'التخزين السحابي الآمن والنسخ الاحتياطي المشفر',
      lead: 'مزامنة فورية لمشاريعك بين الكمبيوتر والهاتف مع تشفير AES-256-GCM ونسخ احتياطي تلقائي قابل للتحميل والاسترجاع.',
      syncNow: 'مزامنة المشروع الحالي للسحابة',
      downloadEncrypted: 'تحميل نسخة احتياطية مشفرة (.enc)',
      passphrasePlaceholder: 'كلمة مرور التشفير (اختياري)...',
      autoBackup: 'النسخ الاحتياطي التلقائي المشفر',
      intervalLabel: 'تكرار الحفظ التلقائي',
      deviceDesktop: 'الكمبيوتر (Desktop)',
      deviceMobile: 'الهاتف (Mobile)',
      restoreProject: 'فتح في الاستوديو',
      deleteProject: 'حذف',
      encryptedLabel: 'مشفر AES-256',
      revision: 'الإصدار',
      emptyProjects: 'لا توجد مشاريع محفوظة في السحابة بعد. احفظ مشروعك الأول الآن.',
    },
    support: {
      title: 'الدعم الفني المتواصل وسجل التحديثات',
      lead: 'فريق دعم تقني متاح لحل أي مشكلة في التصدير أو الصيغ أو المزامنة، مع مساعد ذكي فوري وسجل تحديثات دوري.',
      chatTitle: 'المساعد التقني الفوري (24/7)',
      chatPlaceholder: 'اسأل عن التصدير 4K، مزامنة الصوت، أو أي مشكلة تقنية...',
      send: 'إرسال',
      ticketTitle: 'فتح تذكرة دعم فني مباشر',
      nameLabel: 'الاسم الكامل',
      emailLabel: 'البريد الإلكتروني',
      categoryLabel: 'نوع المشكلة',
      messageLabel: 'تفاصيل المشكلة',
      submitTicket: 'إرسال التذكرة',
      ticketSuccess: 'تم تسجيل تذكرتك بنجاح وسيتواصل معك فريق الدعم الفني فوراً.',
      changelogTitle: 'التحديثات الدورية وتحسينات الأداء',
    },
    pwa: {
      installTitle: 'تثبيت مدار ستوديو على جهازك',
      installDesc: 'احصل على تجربة تطبيق كامل للكمبيوتر والموبايل بواجهة مستقلة وسرعة استجابة عالية.',
      installBtn: 'تثبيت التطبيق الآن',
      iosGuideTitle: 'طريقة التثبيت على iPhone / iPad',
      iosStep1: '1. اضغط على زر المشاركة (Share) أسفل متصفح Safari.',
      iosStep2: '2. اختر "إضافة إلى الشاشة الرئيسية" (Add to Home Screen) ثم اضغط إضافة.',
      installedBadge: 'التطبيق مثبت على جهازك',
      offlineNotice: 'وضع عدم الاتصال — يتم استخدام النسخة المحلية المحفوظة.',
      close: 'إغلاق',
    },
  },
  en: {
    dir: 'ltr',
    brand: 'Madar Studio',
    nav: {
      home: 'Overview',
      studio: 'Video Studio',
      tutorials: 'Tutorials',
      cloud: 'Cloud Backup',
      support: 'Support',
      openStudio: 'Launch Editor',
    },
    hero: {
      kicker: 'AI-Assisted Cinema Editing · Arabic & Global Workflows',
      title: 'Professional video editing built for AI speed and frame-accurate control',
      subtitle:
        'Edit in 4K, auto-sync audio to beats, drop ready-made visual effects and comedic stingers, and keep every project encrypted across desktop and mobile.',
      primaryCta: 'Open Video Studio',
      secondaryCta: 'Explore Templates',
      installCta: 'Install App (Desktop & Mobile)',
      metric1Val: '4K / 120fps',
      metric1Label: 'Fast export across global formats',
      metric2Val: 'AES-256',
      metric2Label: 'Encrypted automatic cloud backups',
      metric3Val: '4 Languages',
      metric3Label: 'Full RTL Arabic & customizable UI',
      metric4Val: '24/7 Support',
      metric4Label: 'Interactive lessons & live assistance',
    },
    landing: {
      capabilitiesTitle: 'Everything editors need in one clean, customizable workspace',
      capabilitiesLead:
        'Designed for rapid rough cuts and precise finishing, with a restful dark interface that adapts to beginners and seasoned editors.',
      cap1Title: '01. AI Auto-Edit & Precision Audio-Video Sync',
      cap1Desc:
        'Describe your target style to generate structured cut pacing, align scene transitions to beat markers, and create multilingual subtitles automatically.',
      cap2Title: '02. Curated Afshat Stingers, Visual FX & Sound Library',
      cap2Desc:
        'Preview and drag kinetic reaction overlays, cinema LUTs, transitions, and synthesized studio sound effects directly onto your timeline tracks.',
      cap3Title: '03. Fast 4K Export for Every Global Format',
      cap3Desc:
        'Render in MP4 (H.264/HEVC), MOV ProRes, WebM, and MKV with GPU acceleration presets tailored for YouTube, Reels, broadcast, and cinema.',
      cap4Title: '04. Encrypted Cloud Sync Across Phone & Computer',
      cap4Desc:
        'Start rough cuts on mobile and finish grading on desktop with automatic AES-256-GCM backups and instant revision recovery.',
      templatesTitle: 'Fully customizable starter templates',
      templatesLead:
        'Load any template directly into the studio with pre-configured clips, transitions, color grades, and editable titles.',
      applyTemplate: 'Load in Studio',
      proofTitle: 'Measured gains in post-production speed',
      proofLead: 'Verified workflow outcomes from creators and production studios running Madar Studio.',
      platformTitle: 'Installable on Desktop & Mobile — Offline Ready',
      platformDesc:
        'Install Madar Studio as a standalone app on Windows, macOS, Android, and iOS directly from the browser with automatic performance updates.',
      downloadPc: 'Install for Desktop',
      downloadMobile: 'Install for Mobile',
      updatesTitle: 'Regular updates & stability releases',
      footerCopy: 'Madar Studio — Professional AI Video Editing Platform. All rights reserved.',
    },
    studio: {
      projectPlaceholder: 'Project title...',
      saveCloud: 'Encrypted Cloud Save',
      export4k: 'Export 4K',
      undo: 'Undo',
      redo: 'Redo',
      aiSync: 'Auto Audio Sync',
      workspace: 'Workspace',
      presets: {
        standard: 'Standard Edit',
        color: 'Color Grading',
        audio: 'Audio Mix',
        beginner: 'Beginner Simple',
      },
      tabs: {
        media: 'Media',
        templates: 'Templates',
        afshat: 'Afshat',
        effects: 'Effects',
        audio: 'Audio SFX',
        ai: 'AI Assist',
      },
      tools: {
        select: 'Select',
        razor: 'Razor Cut',
        trim: 'Trim',
        text: 'Add Title',
        splitAtHead: 'Split at Playhead',
        duplicate: 'Duplicate',
        deleteClip: 'Delete',
        importMedia: 'Import Video / Image',
      },
      inspector: {
        title: 'Scene & Color Inspector',
        colorGrading: 'Color Grading',
        exposure: 'Exposure',
        contrast: 'Contrast',
        saturation: 'Saturation',
        warmth: 'Warmth',
        vignette: 'Vignette',
        resetColor: 'Reset Grade',
        clipSettings: 'Selected Clip Settings',
        scale: 'Scale',
        opacity: 'Opacity',
        speed: 'Speed',
        transition: 'Transition',
        duration: 'Duration (s)',
        captionText: 'Subtitle / Title Text',
        noSelection: 'Select any clip or caption on the timeline to inspect and fine-tune it.',
      },
      aiPanel: {
        autoEditTitle: 'AI Auto-Edit Orchestrator',
        autoEditHint: 'Describe your video style (e.g. Fast-paced coffee commercial with warm cinema grading)...',
        autoEditBtn: 'Generate & Apply Edit Plan',
        colorMoodTitle: 'AI Smart Color Grade',
        colorMoodHint: 'Describe the color mood (e.g. Warm desert sunset with deep film shadows)...',
        colorMoodBtn: 'Apply Smart Grade',
        captionsTitle: 'AI Timed Subtitles',
        captionsHint: 'Enter your video topic to generate synced captions...',
        captionsBtn: 'Generate Synced Captions',
        beatSyncTitle: 'Audio-Video Beat Sync',
        beatSyncBtn: 'Snap Cuts to Audio Beats',
        working: 'Processing with AI...',
        applied: 'Applied AI edits to your timeline.',
      },
      tracks: {
        v1: 'Main Video V1',
        v2: 'Afshat / FX V2',
        t1: 'Subtitles T1',
        a1: 'Audio & SFX A1',
      },
    },
    exportModal: {
      title: 'Export in 4K & Global Formats',
      subtitle: 'Configure resolution, codec, and frame rate to render a downloadable video file.',
      resolution: 'Resolution',
      format: 'Container Format',
      codec: 'Video Codec',
      fps: 'Frame Rate',
      quality: 'Bitrate Profile',
      hwAccel: 'GPU Hardware Acceleration',
      startExport: 'Start Fast Export',
      rendering: 'Encoding frames & muxing audio...',
      complete: 'Export complete! Your rendered file is ready.',
      downloadFile: 'Download Exported Video',
      close: 'Close',
      estimatedSize: 'Estimated Size',
    },
    tutorials: {
      title: 'Interactive In-App Tutorials',
      lead: 'Learn precision cutting, AI auto-edit workflows, color grading, and 4K delivery with hands-on exercises.',
      completedCount: 'Completed Lessons',
      tryInStudio: 'Practice in Studio',
      markDone: 'Mark Complete',
      doneLabel: 'Completed',
      stepsTitle: 'Guided Practice Steps',
    },
    cloud: {
      title: 'Encrypted Cloud Sync & Auto-Backup',
      lead: 'Sync timelines between desktop and phone with AES-256-GCM encryption and downloadable vault snapshots.',
      syncNow: 'Sync Current Project',
      downloadEncrypted: 'Download Encrypted Backup (.enc)',
      passphrasePlaceholder: 'Encryption passphrase (optional)...',
      autoBackup: 'Encrypted Automatic Backups',
      intervalLabel: 'Auto-backup interval',
      deviceDesktop: 'Desktop',
      deviceMobile: 'Mobile',
      restoreProject: 'Open in Studio',
      deleteProject: 'Delete',
      encryptedLabel: 'AES-256 Encrypted',
      revision: 'Rev',
      emptyProjects: 'No cloud projects synced yet. Save your active project to begin.',
    },
    support: {
      title: '24/7 Technical Support & Updates',
      lead: 'Get instant technical help for codecs, 4K exports, and cloud recovery, plus inspect regular performance updates.',
      chatTitle: 'Instant Technical Assistant',
      chatPlaceholder: 'Ask about 4K export settings, audio sync, or troubleshooting...',
      send: 'Send',
      ticketTitle: 'Open a Direct Support Ticket',
      nameLabel: 'Full Name',
      emailLabel: 'Email Address',
      categoryLabel: 'Issue Category',
      messageLabel: 'Describe the issue',
      submitTicket: 'Submit Ticket',
      ticketSuccess: 'Your support ticket has been logged and our engineers have been notified.',
      changelogTitle: 'Periodic Updates & Performance Releases',
    },
    pwa: {
      installTitle: 'Install Madar Studio',
      installDesc: 'Run as a dedicated standalone app on Windows, macOS, Android, and iOS.',
      installBtn: 'Install App Now',
      iosGuideTitle: 'Install on iPhone / iPad',
      iosStep1: '1. Tap the Share button in Safari.',
      iosStep2: '2. Scroll down and tap "Add to Home Screen", then tap Add.',
      installedBadge: 'Installed on Device',
      offlineNotice: 'Offline Mode — Running from local app cache.',
      close: 'Close',
    },
  },
  fr: {
    dir: 'ltr',
    brand: 'Madar Studio',
    nav: {
      home: 'Accueil',
      studio: 'Studio Vidéo',
      tutorials: 'Tutoriels',
      cloud: 'Cloud Chiffré',
      support: 'Support',
      openStudio: 'Ouvrir le Studio',
    },
    hero: {
      kicker: 'Montage Vidéo IA · Flux Arabe & International',
      title: 'Montage vidéo professionnel alliant rapidité IA et précision cinéma',
      subtitle:
        'Montez en 4K, synchronisez le son et l’image automatiquement, ajoutez effets visuels et stingers, et synchronisez vos projets entre mobile et ordinateur.',
      primaryCta: 'Lancer le Studio',
      secondaryCta: 'Voir les Modèles',
      installCta: 'Installer (PC & Mobile)',
      metric1Val: '4K / 120fps',
      metric1Label: 'Export rapide tous formats',
      metric2Val: 'AES-256',
      metric2Label: 'Sauvegarde cloud chiffrée',
      metric3Val: '4 Langues',
      metric3Label: 'Interface arabe RTL & personnalisable',
      metric4Val: 'Support 24/7',
      metric4Label: 'Tutoriels interactifs intégrés',
    },
    landing: {
      capabilitiesTitle: 'Un espace de montage complet pour débutants et experts',
      capabilitiesLead:
        'Conçu pour accélérer le dérushage, l’étalonnage et la synchronisation audio dans une interface sombre reposante.',
      cap1Title: '01. Montage Automatique IA & Synchro Audio-Vidéo',
      cap1Desc:
        'Décrivez votre objectif pour générer un plan de coupe, caler les transitions sur le rythme audio et créer des sous-titres.',
      cap2Title: '02. Bibliothèque d’Effets, Stingers & Sons Professionnels',
      cap2Desc:
        'Prévisualisez et glissez des effets visuels, LUT cinéma, transitions et effets sonores directement sur la timeline.',
      cap3Title: '03. Export Rapide 4K aux Formats Mondiaux',
      cap3Desc:
        'Exportez en MP4 (H.264/HEVC), MOV ProRes, WebM et MKV avec accélération matérielle GPU.',
      cap4Title: '04. Synchronisation Cloud Chiffrée PC & Mobile',
      cap4Desc:
        'Commencez sur téléphone et finalisez sur ordinateur grâce aux sauvegardes chiffrées automatiques.',
      templatesTitle: 'Modèles personnalisables prêts à l’emploi',
      templatesLead: 'Chargez un modèle complet directement dans le studio avec clips, étalonnage et transitions.',
      applyTemplate: 'Charger dans le Studio',
      proofTitle: 'Des gains mesurés en post-production',
      proofLead: 'Retours concrets de créateurs et studios utilisant Madar Studio.',
      platformTitle: 'Installable sur Ordinateur & Mobile — Mode Hors-Ligne',
      platformDesc:
        'Installez Madar Studio comme application autonome sur Windows, macOS, Android et iOS.',
      downloadPc: 'Installer sur PC',
      downloadMobile: 'Installer sur Mobile',
      updatesTitle: 'Mises à jour régulières et stabilité',
      footerCopy: 'Madar Studio — Plateforme de Montage Vidéo IA. Tous droits réservés.',
    },
    studio: {
      projectPlaceholder: 'Nom du projet...',
      saveCloud: 'Sauvegarde Cloud',
      export4k: 'Exporter 4K',
      undo: 'Annuler',
      redo: 'Rétablir',
      aiSync: 'Synchro Audio IA',
      workspace: 'Espace',
      presets: {
        standard: 'Montage Standard',
        color: 'Étalonnage',
        audio: 'Mixage Audio',
        beginner: 'Mode Débutant',
      },
      tabs: {
        media: 'Médias',
        templates: 'Modèles',
        afshat: 'Stingers',
        effects: 'Effets',
        audio: 'Audio SFX',
        ai: 'IA Studio',
      },
      tools: {
        select: 'Sélection',
        razor: 'Lame',
        trim: 'Raccorder',
        text: 'Texte',
        splitAtHead: 'Couper au curseur',
        duplicate: 'Dupliquer',
        deleteClip: 'Supprimer',
        importMedia: 'Importer Vidéo / Image',
      },
      inspector: {
        title: 'Inspecteur Scène & Couleur',
        colorGrading: 'Étalonnage Couleur',
        exposure: 'Exposition',
        contrast: 'Contraste',
        saturation: 'Saturation',
        warmth: 'Température',
        vignette: 'Vignettage',
        resetColor: 'Réinitialiser',
        clipSettings: 'Réglages du Clip',
        scale: 'Échelle',
        opacity: 'Opacité',
        speed: 'Vitesse',
        transition: 'Transition',
        duration: 'Durée (s)',
        captionText: 'Texte du sous-titre',
        noSelection: 'Sélectionnez un clip ou un titre sur la timeline pour le modifier.',
      },
      aiPanel: {
        autoEditTitle: 'Montage Automatique IA',
        autoEditHint: 'Décrivez votre style vidéo (ex: publicité café dynamique)...',
        autoEditBtn: 'Générer et Appliquer',
        colorMoodTitle: 'Étalonnage IA',
        colorMoodHint: 'Décrivez l’ambiance couleur souhaitée...',
        colorMoodBtn: 'Appliquer l’Étalonnage',
        captionsTitle: 'Sous-titres Automatiques',
        captionsHint: 'Indiquez le sujet de la vidéo...',
        captionsBtn: 'Générer Sous-titres',
        beatSyncTitle: 'Synchro Rythme Audio',
        beatSyncBtn: 'Caler les coupes sur le rythme',
        working: 'Traitement IA en cours...',
        applied: 'Modifications IA appliquées sur la timeline.',
      },
      tracks: {
        v1: 'Vidéo V1',
        v2: 'Effets V2',
        t1: 'Titres T1',
        a1: 'Audio A1',
      },
    },
    exportModal: {
      title: 'Exportation 4K et Formats Mondiaux',
      subtitle: 'Configurez résolution, codec et cadence pour exporter votre vidéo.',
      resolution: 'Résolution',
      format: 'Format',
      codec: 'Codec',
      fps: 'Images/sec',
      quality: 'Qualité',
      hwAccel: 'Accélération Matérielle GPU',
      startExport: 'Démarrer l’Export',
      rendering: 'Rendu vidéo en cours...',
      complete: 'Export terminé ! Votre fichier est prêt.',
      downloadFile: 'Télécharger la Vidéo',
      close: 'Fermer',
      estimatedSize: 'Taille estimée',
    },
    tutorials: {
      title: 'Tutoriels Interactifs Intégrés',
      lead: 'Apprenez le montage, l’IA et l’export 4K directement dans l’application.',
      completedCount: 'Leçons terminées',
      tryInStudio: 'Essayer dans le Studio',
      markDone: 'Marquer terminé',
      doneLabel: 'Terminé',
      stepsTitle: 'Étapes pratiques',
    },
    cloud: {
      title: 'Cloud Sécurisé & Sauvegarde Chiffrée',
      lead: 'Synchronisez vos projets entre PC et mobile avec chiffrement AES-256-GCM.',
      syncNow: 'Synchroniser maintenant',
      downloadEncrypted: 'Télécharger Archive Chiffrée (.enc)',
      passphrasePlaceholder: 'Mot de passe de chiffrement...',
      autoBackup: 'Sauvegarde Automatique Chiffrée',
      intervalLabel: 'Fréquence',
      deviceDesktop: 'Ordinateur',
      deviceMobile: 'Mobile',
      restoreProject: 'Ouvrir',
      deleteProject: 'Supprimer',
      encryptedLabel: 'Chiffré AES-256',
      revision: 'Rév',
      emptyProjects: 'Aucun projet dans le cloud pour le moment.',
    },
    support: {
      title: 'Support Technique 24/7 & Mises à Jour',
      lead: 'Assistance technique instantanée et journal complet des mises à jour.',
      chatTitle: 'Assistant Technique IA',
      chatPlaceholder: 'Posez votre question technique...',
      send: 'Envoyer',
      ticketTitle: 'Ouvrir un Ticket Support',
      nameLabel: 'Nom complet',
      emailLabel: 'Email',
      categoryLabel: 'Catégorie',
      messageLabel: 'Description',
      submitTicket: 'Envoyer le Ticket',
      ticketSuccess: 'Votre ticket a bien été enregistré.',
      changelogTitle: 'Mises à jour périodiques',
    },
    pwa: {
      installTitle: 'Installer Madar Studio',
      installDesc: 'Utilisez l’application en mode autonome sur ordinateur et mobile.',
      installBtn: 'Installer l’Application',
      iosGuideTitle: 'Installer sur iPhone / iPad',
      iosStep1: '1. Appuyez sur Partager dans Safari.',
      iosStep2: '2. Sélectionnez "Sur l’écran d’accueil".',
      installedBadge: 'Application Installée',
      offlineNotice: 'Mode Hors-Ligne actif.',
      close: 'Fermer',
    },
  },
  es: {
    dir: 'ltr',
    brand: 'Madar Studio',
    nav: {
      home: 'Inicio',
      studio: 'Estudio Video',
      tutorials: 'Tutoriales',
      cloud: 'Nube Segura',
      support: 'Soporte',
      openStudio: 'Abrir Editor',
    },
    hero: {
      kicker: 'Edición de Cine con IA · Árabe e Internacional',
      title: 'Edición de video profesional con velocidad de IA y precisión cinematográfica',
      subtitle:
        'Edita en 4K, sincroniza audio y video automáticamente, usa efectos y stingers listos y sincroniza proyectos cifrados entre móvil y computadora.',
      primaryCta: 'Abrir Estudio',
      secondaryCta: 'Ver Plantillas',
      installCta: 'Instalar (PC y Móvil)',
      metric1Val: '4K / 120fps',
      metric1Label: 'Exportación rápida multiformato',
      metric2Val: 'AES-256',
      metric2Label: 'Copia de seguridad cifrada',
      metric3Val: '4 Idiomas',
      metric3Label: 'Interfaz árabe RTL personalizable',
      metric4Val: 'Soporte 24/7',
      metric4Label: 'Lecciones interactivas integradas',
    },
    landing: {
      capabilitiesTitle: 'Un espacio de edición completo para principiantes y profesionales',
      capabilitiesLead:
        'Diseñado para ahorrar horas en corte, color y audio con modo oscuro cómodo para la vista.',
      cap1Title: '01. Edición Automática IA y Sincronización Audio-Video',
      cap1Desc:
        'Describe tu objetivo para generar un plan de edición, ajustar cortes al ritmo musical y crear subtítulos.',
      cap2Title: '02. Biblioteca de Efectos, Stingers y Sonidos Profesionales',
      cap2Desc:
        'Previsualiza y añade overlays de reacción, LUTs de cine, transiciones y efectos de sonido en la línea de tiempo.',
      cap3Title: '03. Exportación Rápida 4K en Formatos Globales',
      cap3Desc:
        'Exporta en MP4 (H.264/HEVC), MOV ProRes, WebM y MKV con aceleración GPU.',
      cap4Title: '04. Sincronización en la Nube Cifrada PC y Móvil',
      cap4Desc:
        'Empieza en el teléfono y termina en el ordenador con respaldo automático AES-256.',
      templatesTitle: 'Plantillas profesionales personalizables',
      templatesLead: 'Carga cualquier plantilla directamente en el estudio con color, clips y transiciones.',
      applyTemplate: 'Cargar en Estudio',
      proofTitle: 'Resultados reales en velocidad de producción',
      proofLead: 'Métricas verificadas de creadores y equipos usando Madar Studio.',
      platformTitle: 'Instalable en PC y Móvil — Listo sin conexión',
      platformDesc:
        'Instala Madar Studio como aplicación independiente en Windows, macOS, Android e iOS.',
      downloadPc: 'Instalar en PC',
      downloadMobile: 'Instalar en Móvil',
      updatesTitle: 'Actualizaciones periódicas y estabilidad',
      footerCopy: 'Madar Studio — Plataforma Profesional de Edición de Video con IA.',
    },
    studio: {
      projectPlaceholder: 'Nombre del proyecto...',
      saveCloud: 'Guardar en Nube',
      export4k: 'Exportar 4K',
      undo: 'Deshacer',
      redo: 'Rehacer',
      aiSync: 'Sincronizar Audio',
      workspace: 'Espacio',
      presets: {
        standard: 'Edición Estándar',
        color: 'Etalonaje',
        audio: 'Mezcla Audio',
        beginner: 'Modo Principiante',
      },
      tabs: {
        media: 'Medios',
        templates: 'Plantillas',
        afshat: 'Stingers',
        effects: 'Efectos',
        audio: 'Audio SFX',
        ai: 'Asistente IA',
      },
      tools: {
        select: 'Seleccionar',
        razor: 'Cuchilla',
        trim: 'Recortar',
        text: 'Texto',
        splitAtHead: 'Dividir aquí',
        duplicate: 'Duplicar',
        deleteClip: 'Eliminar',
        importMedia: 'Importar Video / Imagen',
      },
      inspector: {
        title: 'Inspector de Escena y Color',
        colorGrading: 'Corrección de Color',
        exposure: 'Exposición',
        contrast: 'Contraste',
        saturation: 'Saturación',
        warmth: 'Calidez',
        vignette: 'Viñeta',
        resetColor: 'Restablecer',
        clipSettings: 'Ajustes del Clip',
        scale: 'Escala',
        opacity: 'Opacidad',
        speed: 'Velocidad',
        transition: 'Transición',
        duration: 'Duración (s)',
        captionText: 'Texto del subtítulo',
        noSelection: 'Selecciona un clip o subtítulo en la línea de tiempo para editarlo.',
      },
      aiPanel: {
        autoEditTitle: 'Edición Automática IA',
        autoEditHint: 'Describe el estilo del video deseado...',
        autoEditBtn: 'Generar y Aplicar Plan',
        colorMoodTitle: 'Color Inteligente IA',
        colorMoodHint: 'Describe el ambiente de color...',
        colorMoodBtn: 'Aplicar Color IA',
        captionsTitle: 'Subtítulos Sincronizados IA',
        captionsHint: 'Escribe el tema del video...',
        captionsBtn: 'Generar Subtítulos',
        beatSyncTitle: 'Sincronización de Ritmo',
        beatSyncBtn: 'Ajustar Cortes al Ritmo',
        working: 'Procesando con IA...',
        applied: 'Cambios de IA aplicados a la línea de tiempo.',
      },
      tracks: {
        v1: 'Video V1',
        v2: 'Efectos V2',
        t1: 'Subtítulos T1',
        a1: 'Audio A1',
      },
    },
    exportModal: {
      title: 'Exportación 4K y Formatos Globales',
      subtitle: 'Configura resolución, códec y FPS para descargar tu video renderizado.',
      resolution: 'Resolución',
      format: 'Formato',
      codec: 'Códec',
      fps: 'Fotogramas (FPS)',
      quality: 'Perfil de Calidad',
      hwAccel: 'Aceleración por Hardware GPU',
      startExport: 'Iniciar Exportación',
      rendering: 'Codificando video...',
      complete: '¡Exportación completa! Tu archivo está listo.',
      downloadFile: 'Descargar Video',
      close: 'Cerrar',
      estimatedSize: 'Tamaño estimado',
    },
    tutorials: {
      title: 'Tutoriales Interactivos Integrados',
      lead: 'Aprende edición, IA, color y exportación 4K directamente en el estudio.',
      completedCount: 'Lecciones completadas',
      tryInStudio: 'Practicar en Estudio',
      markDone: 'Completar',
      doneLabel: 'Completado',
      stepsTitle: 'Pasos prácticos',
    },
    cloud: {
      title: 'Nube Segura y Copia Cifrada',
      lead: 'Sincroniza proyectos entre PC y móvil con cifrado AES-256-GCM.',
      syncNow: 'Sincronizar ahora',
      downloadEncrypted: 'Descargar Respaldo Cifrado (.enc)',
      passphrasePlaceholder: 'Contraseña de cifrado...',
      autoBackup: 'Respaldo Automático Cifrado',
      intervalLabel: 'Intervalo',
      deviceDesktop: 'Escritorio',
      deviceMobile: 'Móvil',
      restoreProject: 'Abrir',
      deleteProject: 'Eliminar',
      encryptedLabel: 'Cifrado AES-256',
      revision: 'Rev',
      emptyProjects: 'No hay proyectos en la nube todavía.',
    },
    support: {
      title: 'Soporte Técnico 24/7 y Actualizaciones',
      lead: 'Asistencia instantánea para exportación 4K y registro de mejoras continuas.',
      chatTitle: 'Asistente Técnico 24/7',
      chatPlaceholder: 'Pregunta sobre exportación 4K o sincronización...',
      send: 'Enviar',
      ticketTitle: 'Abrir Ticket de Soporte',
      nameLabel: 'Nombre completo',
      emailLabel: 'Correo electrónico',
      categoryLabel: 'Categoría',
      messageLabel: 'Detalles del problema',
      submitTicket: 'Enviar Ticket',
      ticketSuccess: 'Tu ticket fue registrado correctamente.',
      changelogTitle: 'Actualizaciones periódicas',
    },
    pwa: {
      installTitle: 'Instalar Madar Studio',
      installDesc: 'Instala la app en tu PC o móvil para trabajar con fluidez.',
      installBtn: 'Instalar Aplicación',
      iosGuideTitle: 'Instalar en iPhone / iPad',
      iosStep1: '1. Pulsa el botón Compartir en Safari.',
      iosStep2: '2. Elige "Añadir a pantalla de inicio".',
      installedBadge: 'App Instalada',
      offlineNotice: 'Modo Sin Conexión activo.',
      close: 'Cerrar',
    },
  },
};
