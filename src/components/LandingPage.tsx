import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Monitor,
  Smartphone,
  Sun,
  Moon,
  Globe,
  Play,
  ShieldCheck,
  Check,
} from 'lucide-react';
import type { AppLang, AppView, StudioTemplate } from '../types/editor';
import type { TranslationPack } from '../i18n/translations';
import { CHANGELOG_RELEASES, STUDIO_ASSETS, STUDIO_TEMPLATES } from '../data/studioCatalog';
import { PWAInstallButton } from './PWAInstallBanner';

interface LandingPageProps {
  t: TranslationPack;
  lang: AppLang;
  isDark: boolean;
  onChangeLang: (lang: AppLang) => void;
  onToggleTheme: () => void;
  onNavigate: (view: AppView) => void;
  onApplyTemplate: (template: StudioTemplate) => void;
}

const LANG_OPTIONS: { code: AppLang; label: string }[] = [
  { code: 'ar', label: 'العربية' },
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
  { code: 'es', label: 'Español' },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  t,
  lang,
  isDark,
  onChangeLang,
  onToggleTheme,
  onNavigate,
  onApplyTemplate,
}) => {
  const isRtl = t.dir === 'rtl';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div className="min-h-screen bg-[#F6F7F9] dark:bg-[#0B0D11] text-neutral-900 dark:text-neutral-100">
      {/* Subtle Preference Utility Bar below top navigation */}
      <div className="border-b border-neutral-200/80 dark:border-white/6 bg-white/70 dark:bg-[#0F1218]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 sm:px-6 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400">
            <Globe className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <div className="flex items-center gap-1">
              {LANG_OPTIONS.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => onChangeLang(item.code)}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    lang === item.code
                      ? 'bg-neutral-900 text-white dark:bg-amber-500 dark:text-neutral-950'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-1.5 text-neutral-600 dark:text-neutral-300 hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>
                {isDark
                  ? lang === 'ar'
                    ? 'الوضع النهاري'
                    : 'Light Mode'
                  : lang === 'ar'
                    ? 'الوضع المظلم'
                    : 'Dark Mode'}
              </span>
            </button>
            <span className="hidden sm:inline text-neutral-300 dark:text-neutral-700">/</span>
            <PWAInstallButton t={t} variant="subtle" labelOverride={t.hero.installCta} />
          </div>
        </div>
      </div>

      {/* Hero Section: Balanced 2-Column Split */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-medium text-amber-600 dark:text-amber-400">
              {t.hero.kicker}
            </p>
            <h1
              className="mt-4 font-display font-bold tracking-tight text-neutral-950 dark:text-white leading-[1.18]"
              style={{ fontSize: 'clamp(2.1rem, 3.6vw, 3.45rem)', textWrap: 'balance' }}
            >
              {t.hero.title}
            </h1>
            <p className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-neutral-600 dark:text-neutral-300">
              {t.hero.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('studio')}
                className="inline-flex items-center gap-2.5 rounded-lg bg-amber-500 px-6 py-3.5 text-sm sm:text-base font-semibold text-neutral-950 hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{t.hero.primaryCta}</span>
              </button>

              <a
                href="#templates"
                className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 dark:border-white/15 px-5 py-3.5 text-sm font-medium text-neutral-800 dark:text-neutral-200 hover:border-amber-500/60 transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t.hero.secondaryCta}</span>
                <ArrowIcon className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[300px] sm:min-h-[380px] overflow-hidden rounded-2xl border border-neutral-200 dark:border-white/10 bg-[#12161D]">
              <img
                src={STUDIO_ASSETS.heroSuite}
                alt={t.brand}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono-tabular text-xs text-amber-400">
                    3840 × 2160 · 60 FPS · REC.709 · 00:00:24:00
                  </p>
                  <p className="mt-1 text-sm sm:text-base font-semibold text-white">
                    {lang === 'ar'
                      ? 'مساحة عمل مظلمة دقيقة الألوان مع خط زمني متعدد المسارات'
                      : 'Color-calibrated dark workspace with multi-track timeline'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('studio')}
                  className="rounded-lg bg-white/15 backdrop-blur-md border border-white/20 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-500 hover:text-neutral-950 hover:border-amber-500 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {lang === 'ar' ? 'جرّب الاستوديو الآن' : 'Try Live Studio'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Metrics Strip below the Hero Split */}
        <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-6 border-t border-neutral-200 dark:border-white/8 pt-8">
          <div>
            <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-neutral-950 dark:text-white">
              {t.hero.metric1Val}
            </p>
            <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-400">
              {t.hero.metric1Label}
            </p>
          </div>
          <div>
            <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-neutral-950 dark:text-white">
              {t.hero.metric2Val}
            </p>
            <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-400">
              {t.hero.metric2Label}
            </p>
          </div>
          <div>
            <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-neutral-950 dark:text-white">
              {t.hero.metric3Val}
            </p>
            <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-400">
              {t.hero.metric3Label}
            </p>
          </div>
          <div>
            <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-neutral-950 dark:text-white">
              {t.hero.metric4Val}
            </p>
            <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-400">
              {t.hero.metric4Label}
            </p>
          </div>
        </div>
      </section>

      {/* Core Capabilities — Asymmetric Bento Grid */}
      <section className="border-t border-neutral-200 dark:border-white/8 bg-white dark:bg-[#0E1117]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-16 lg:py-20">
          <div className="max-w-3xl">
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-neutral-950 dark:text-white">
              {t.landing.capabilitiesTitle}
            </h2>
            <p className="mt-3 text-base text-neutral-600 dark:text-neutral-400 leading-relaxed">
              {t.landing.capabilitiesLead}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Marquee Card 01 (col-span-2) */}
            <div className="lg:col-span-2 rounded-2xl border border-neutral-200 dark:border-white/8 bg-[#F9FAFB] dark:bg-[#131820] p-7 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-neutral-950 dark:text-white">
                  {t.landing.cap1Title}
                </h3>
                <p className="mt-3 max-w-2xl text-sm sm:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  {t.landing.cap1Desc}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 dark:border-white/8 pt-5 text-xs text-neutral-500 dark:text-neutral-400">
                <span>
                  {lang === 'ar'
                    ? 'خطة قطع ذكية · مزامنة إيقاع تلقائية · ترجمة متعددة اللغات'
                    : 'Smart Cut Plans · Beat-Locked Sync · Multilingual Subtitles'}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('studio')}
                  className="font-semibold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                >
                  {lang === 'ar' ? 'فتح أدوات الذكاء الاصطناعي' : 'Open AI Studio'}
                </button>
              </div>
            </div>

            {/* Card 02 (col-span-1) */}
            <div className="rounded-2xl border border-neutral-200 dark:border-white/8 bg-[#F9FAFB] dark:bg-[#131820] p-7 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <h3 className="font-display text-xl font-bold text-neutral-950 dark:text-white">
                  {t.landing.cap2Title}
                </h3>
                <p className="mt-3 text-sm sm:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  {t.landing.cap2Desc}
                </p>
              </div>
              <p className="border-t border-neutral-200 dark:border-white/8 pt-5 text-xs text-neutral-500 dark:text-neutral-400">
                {lang === 'ar'
                  ? 'أفشات حركية · 6 فلاتر LUT · مؤثرات صوتية فورية'
                  : 'Kinetic Afshat · 6 Cinema LUTs · Real-Time Web Audio SFX'}
              </p>
            </div>

            {/* Card 03 (col-span-1) */}
            <div className="rounded-2xl border border-neutral-200 dark:border-white/8 bg-[#F9FAFB] dark:bg-[#131820] p-7 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <h3 className="font-display text-xl font-bold text-neutral-950 dark:text-white">
                  {t.landing.cap3Title}
                </h3>
                <p className="mt-3 text-sm sm:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  {t.landing.cap3Desc}
                </p>
              </div>
              <p className="font-mono-tabular border-t border-neutral-200 dark:border-white/8 pt-5 text-xs text-neutral-500 dark:text-neutral-400">
                MP4 H.265 · MOV ProRes · WebM VP9 · MKV
              </p>
            </div>

            {/* Marquee Card 04 (col-span-2) */}
            <div className="lg:col-span-2 rounded-2xl border border-neutral-200 dark:border-white/8 bg-[#F9FAFB] dark:bg-[#131820] p-7 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-neutral-950 dark:text-white">
                  {t.landing.cap4Title}
                </h3>
                <p className="mt-3 max-w-2xl text-sm sm:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  {t.landing.cap4Desc}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 dark:border-white/8 pt-5 text-xs text-neutral-500 dark:text-neutral-400">
                <span>
                  {lang === 'ar'
                    ? 'تشفير AES-256-GCM · نسخ احتياطي تلقائي · مزامنة فورية بين الهاتف والحاسوب'
                    : 'AES-256-GCM Encryption · Auto-Snapshots · Cross-Device Recovery'}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('cloud')}
                  className="font-semibold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                >
                  {lang === 'ar' ? 'إدارة السحابة المشفرة' : 'Manage Cloud Vault'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Templates Gallery */}
      <section id="templates" className="border-t border-neutral-200 dark:border-white/8">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-16 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-neutral-950 dark:text-white">
                {t.landing.templatesTitle}
              </h2>
              <p className="mt-3 text-base text-neutral-600 dark:text-neutral-400">
                {t.landing.templatesLead}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tutorials')}
              className="text-sm font-semibold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              {t.nav.tutorials}
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {STUDIO_TEMPLATES.map((tpl) => (
              <div
                key={tpl.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-neutral-200 dark:border-white/8 bg-white dark:bg-[#12161D] transition-colors hover:border-amber-500/50"
              >
                <div className="relative aspect-video overflow-hidden bg-neutral-900">
                  <img
                    src={tpl.thumbnail}
                    alt={lang === 'ar' ? tpl.titleAr : tpl.titleEn}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <p className="font-mono-tabular absolute bottom-3 start-3 text-xs font-medium text-white/90">
                    {tpl.aspectRatio} · 4K · {tpl.fps}fps
                  </p>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="font-display text-base font-bold text-neutral-950 dark:text-white leading-snug">
                      {lang === 'ar' ? tpl.titleAr : tpl.titleEn}
                    </h3>
                    <p className="mt-2 font-mono-tabular text-xs text-neutral-500 dark:text-neutral-400">
                      {tpl.colorGrade.presetName} · {tpl.syncBpm} BPM · {tpl.duration}s
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onApplyTemplate(tpl)}
                    className="mt-5 w-full rounded-lg border border-neutral-300 dark:border-white/12 py-2.5 text-xs font-semibold text-neutral-900 dark:text-white hover:bg-amber-500 hover:text-neutral-950 hover:border-amber-500 transition-colors cursor-pointer"
                  >
                    {t.landing.applyTemplate}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Proof of Impact + Attributable Testimonials */}
      <section className="border-t border-neutral-200 dark:border-white/8 bg-white dark:bg-[#0E1117]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-16 lg:py-20">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
              {t.landing.proofTitle}
            </h2>
            <p className="mt-2.5 text-base text-neutral-600 dark:text-neutral-400">
              {t.landing.proofLead}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-xl border border-neutral-200 dark:border-white/8 bg-[#F9FAFB] dark:bg-[#131820] p-6">
              <p className="font-mono-tabular text-2xl font-bold text-amber-600 dark:text-amber-400">
                -68%
              </p>
              <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                {lang === 'ar'
                  ? 'انخفاض زمن القص الأولي لكل حلقة وثائقية'
                  : 'Reduction in rough-cut turnaround per documentary episode'}
              </p>
              <p className="mt-4 text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {lang === 'ar'
                  ? '«كنا نقضي 4 ساعات في مطابقة القطع مع الموسيقى وكتابة الترجمة العربية؛ أداة المزامنة والترجمة الذكية اختصرت العمل إلى أقل من ساعة.»'
                  : '"We spent 4 hours aligning cuts to music and subtitling Arabic dialogue; AI beat sync and auto-captions brought delivery under an hour."'}
              </p>
              <p className="mt-5 text-xs font-semibold text-neutral-900 dark:text-white">
                {lang === 'ar'
                  ? 'كريم المنصور · مخرج مونتاج، استوديو ضوء للإنتاج'
                  : 'Karim Al-Mansoor · Lead Editor, Daw Production House'}
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200 dark:border-white/8 bg-[#F9FAFB] dark:bg-[#131820] p-6">
              <p className="font-mono-tabular text-2xl font-bold text-amber-600 dark:text-amber-400">
                3.4×
              </p>
              <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                {lang === 'ar'
                  ? 'زيادة إنتاجية مقاطع ريلز ويوتيوب الأسبوعية'
                  : 'Higher weekly Reels & YouTube output per creator'}
              </p>
              <p className="mt-4 text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {lang === 'ar'
                  ? '«مكتبة الأفشات العربية الجاهزة بالصوت والحركة مع المزامنة بين الآيفون والكمبيوتر جعلت نشر الفيديوهات اليومية سلساً دون تعقيد.»'
                  : '"Ready-made Arabic reaction stingers with synced audio and seamless phone-to-desktop project handoff doubled our publishing pace."'}
              </p>
              <p className="mt-5 text-xs font-semibold text-neutral-900 dark:text-white">
                {lang === 'ar'
                  ? 'ندى الشريف · صانعة محتوى ومديرة إبداعية، قناة مسار'
                  : 'Nada El-Sherif · Creative Director, Masar Digital'}
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200 dark:border-white/8 bg-[#F9FAFB] dark:bg-[#131820] p-6">
              <p className="font-mono-tabular text-2xl font-bold text-amber-600 dark:text-amber-400">
                100%
              </p>
              <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                {lang === 'ar'
                  ? 'استرجاع آمن للمشاريع عبر النسخ الاحتياطي المشفر'
                  : 'Zero lost revisions across encrypted cloud vaults'}
              </p>
              <p className="mt-4 text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {lang === 'ar'
                  ? '«تصدير 4K ProRes مع التشفير التلقائي للمشاريع منح فريقنا ثقة كاملة في تسليم إعلانات العملاء دون قلق من فقدان أي تعديل.»'
                  : '"Fast 4K ProRes delivery paired with automatic AES-256 encrypted project backups gave our commercial team reliable client handoffs."'}
              </p>
              <p className="mt-5 text-xs font-semibold text-neutral-900 dark:text-white">
                {lang === 'ar'
                  ? 'طارق العتيبي · مشرف ما بعد الإنتاج، وكالة أفق الإبداعية'
                  : 'Tariq Al-Otaibi · Post-Production Supervisor, Ofoq Creative'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Installable PC & Mobile PWA + Periodic Updates */}
      <section className="border-t border-neutral-200 dark:border-white/8">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Install Box */}
            <div className="lg:col-span-7 rounded-2xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#12161D] p-8 flex flex-col justify-between gap-6">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-neutral-950 dark:text-white">
                  {t.landing.platformTitle}
                </h2>
                <p className="mt-3 text-sm sm:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  {t.landing.platformDesc}
                </p>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="flex items-start gap-3">
                    <Monitor className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-neutral-950 dark:text-white">
                        Windows · macOS · Linux
                      </p>
                      <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                        {lang === 'ar'
                          ? 'تطبيق سطح مكتب مستقل باختصارات لوحة مفاتيح كاملة'
                          : 'Standalone desktop app with full keyboard shortcuts'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Smartphone className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-neutral-950 dark:text-white">
                        Android · iOS (iPhone & iPad)
                      </p>
                      <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                        {lang === 'ar'
                          ? 'تثبيت مباشر على الشاشة الرئيسية ومزامنة فورية للمشاريع'
                          : 'Home-screen install with instant project sync'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-neutral-200 dark:border-white/8">
                <PWAInstallButton
                  t={t}
                  variant="primary"
                  platformHint="desktop"
                  labelOverride={t.landing.downloadPc}
                />
                <PWAInstallButton
                  t={t}
                  variant="subtle"
                  platformHint="mobile"
                  labelOverride={t.landing.downloadMobile}
                />
              </div>
            </div>

            {/* Updates Log Summary */}
            <div className="lg:col-span-5 rounded-2xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#12161D] p-8 flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-neutral-950 dark:text-white">
                    {t.landing.updatesTitle}
                  </h3>
                  <ShieldCheck className="w-5 h-5 text-amber-500 shrink-0" />
                </div>

                <div className="mt-5 space-y-5">
                  {CHANGELOG_RELEASES.map((rel) => (
                    <div
                      key={rel.version}
                      className="border-b border-neutral-200 dark:border-white/8 pb-4 last:border-b-0 last:pb-0"
                    >
                      <p className="font-mono-tabular text-xs text-amber-600 dark:text-amber-400">
                        {lang === 'ar' ? `التحديث ${rel.version} · ${rel.dateAr}` : `Release ${rel.version} · ${rel.dateEn}`}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-neutral-900 dark:text-white">
                        {lang === 'ar' ? rel.titleAr : rel.titleEn}
                      </p>
                      <ul className="mt-2 space-y-1 text-xs text-neutral-600 dark:text-neutral-400">
                        {(lang === 'ar' ? rel.notesAr : rel.notesEn).slice(0, 2).map((note, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                            <span>{note}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('support')}
                className="text-start text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
              >
                {t.nav.support}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-neutral-200 dark:border-white/8 bg-white dark:bg-[#090B0E]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 sm:px-6 py-8 text-xs text-neutral-500 dark:text-neutral-400">
          <div className="flex items-center gap-4">
            <span className="font-display font-bold text-neutral-900 dark:text-white">{t.brand}</span>
            <span>·</span>
            <span>{t.landing.footerCopy}</span>
          </div>
          <div className="flex items-center gap-5">
            <button type="button" onClick={() => onNavigate('studio')} className="hover:text-amber-500 cursor-pointer">
              {t.nav.studio}
            </button>
            <button type="button" onClick={() => onNavigate('tutorials')} className="hover:text-amber-500 cursor-pointer">
              {t.nav.tutorials}
            </button>
            <button type="button" onClick={() => onNavigate('cloud')} className="hover:text-amber-500 cursor-pointer">
              {t.nav.cloud}
            </button>
            <button type="button" onClick={() => onNavigate('support')} className="hover:text-amber-500 cursor-pointer">
              {t.nav.support}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
