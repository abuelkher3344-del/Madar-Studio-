import React, { useState } from 'react';
import {
  MonitorDown,
  Smartphone,
  CheckCircle2,
  WifiOff,
  X,
  Download,
  Copy,
  Check,
  Share2,
  ExternalLink,
  Laptop,
} from 'lucide-react';
import { usePWAInstall, useOnlineStatus } from '../hooks/usePWAInstall';
import type { TranslationPack } from '../i18n/translations';

type DownloadTab = 'desktop' | 'mobile';

interface PWAInstallButtonProps {
  t: TranslationPack;
  variant?: 'primary' | 'subtle';
  labelOverride?: string;
  platformHint?: DownloadTab;
}

function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  t,
  variant = 'subtle',
  labelOverride,
  platformHint = 'desktop',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState<DownloadTab>(platformHint);
  const [copied, setCopied] = useState(false);

  const isAr = t.dir === 'rtl';
  const appUrl = typeof window !== 'undefined' ? window.location.origin : '';

  const handleOpen = () => {
    setActiveTab(platformHint === 'mobile' || isIOS ? 'mobile' : 'desktop');
    setShowModal(true);
  };

  const handleDirectInstall = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) setShowModal(false);
    }
  };

  const handleDownloadWindowsShortcut = () => {
    const content = `[InternetShortcut]\r\nURL=${appUrl}\r\nIconIndex=0\r\n`;
    downloadTextFile('MadarStudio-Windows.url', content);
  };

  const handleDownloadMacShortcut = () => {
    const content = `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0">\n<dict>\n\t<key>URL</key>\n\t<string>${appUrl}</string>\n</dict>\n</plist>\n`;
    downloadTextFile('MadarStudio-macOS.webloc', content, 'application/xml');
  };

  const handleDownloadLinuxDesktop = () => {
    const content = `[Desktop Entry]\nName=Madar Studio\nComment=AI Professional Video Editor\nExec=xdg-open ${appUrl}\nType=Application\nCategories=AudioVideo;Video;AudioVideoEditing;\n`;
    downloadTextFile('MadarStudio-Linux.desktop', content);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(appUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleShareLink = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: t.brand,
          text: t.pwa.installDesc,
          url: appUrl,
        });
      } catch {
        // user dismissed share sheet
      }
    } else {
      await handleCopyUrl();
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className={
          variant === 'primary'
            ? 'inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap shrink-0'
            : 'inline-flex items-center justify-center gap-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3.5 py-2 text-xs sm:text-sm font-medium text-neutral-800 dark:text-neutral-100 hover:border-amber-500/60 transition-colors cursor-pointer whitespace-nowrap shrink-0'
        }
      >
        {platformHint === 'mobile' ? (
          <Smartphone className="w-4 h-4 text-amber-500 shrink-0" />
        ) : (
          <MonitorDown className={`w-4 h-4 shrink-0 ${variant === 'primary' ? 'text-neutral-950' : 'text-amber-500'}`} />
        )}
        <span>{labelOverride || t.pwa.installBtn}</span>
      </button>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#12161D] p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-neutral-200 dark:border-white/8 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
                  {activeTab === 'mobile' ? (
                    <Smartphone className="w-5 h-5" />
                  ) : (
                    <MonitorDown className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-neutral-950 dark:text-white">
                    {isAr ? 'تحميل وتثبيت مدار ستوديو' : t.pwa.installTitle}
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {isAr
                      ? 'روابط التحميل والتثبيت المباشر للكمبيوتر والموبايل'
                      : 'Direct installation & download links for Desktop & Mobile'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
                aria-label={t.pwa.close}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Platform Switch Tabs */}
            <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-neutral-100 dark:bg-[#0B0D11] p-1 border border-neutral-200 dark:border-white/8">
              <button
                type="button"
                onClick={() => setActiveTab('desktop')}
                className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === 'desktop'
                    ? 'bg-amber-500 text-neutral-950'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                <Laptop className="w-4 h-4" />
                <span>{isAr ? 'الكمبيوتر (PC / Mac)' : 'Desktop (PC / Mac)'}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('mobile')}
                className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === 'mobile'
                    ? 'bg-amber-500 text-neutral-950'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span>{isAr ? 'الموبايل (Android / iOS)' : 'Mobile (Android / iOS)'}</span>
              </button>
            </div>

            {/* Direct PWA Install Banner if supported by browser */}
            {isInstalled ? (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{t.pwa.installedBadge}</span>
              </div>
            ) : isInstallable ? (
              <div className="mt-4 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs">
                  <p className="font-bold text-neutral-950 dark:text-white">
                    {isAr ? 'التثبيت المباشر جاهز الآن على جهازك' : 'One-Click Native Install Ready'}
                  </p>
                  <p className="text-neutral-600 dark:text-neutral-300 mt-0.5">
                    {isAr ? 'يثبّت التطبيق فوراً بأيقونة مستقلة ويعمل بدون متصفح' : 'Installs standalone with dedicated icon & offline cache'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDirectInstall}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-neutral-950 hover:bg-amber-400 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isAr ? 'تثبيت فوري' : 'Install Now'}</span>
                </button>
              </div>
            ) : null}

            {/* DESKTOP DOWNLOAD LINKS */}
            {activeTab === 'desktop' && (
              <div className="mt-5 space-y-3">
                <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  {isAr ? 'روابط تنزيل وتثبيت نسخة الكمبيوتر:' : 'Desktop Download & Launcher Files:'}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadWindowsShortcut}
                    className="flex flex-col items-start gap-1 rounded-xl border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#0B0D11] p-3.5 text-start hover:border-amber-500/60 transition-colors cursor-pointer"
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="text-xs font-bold text-neutral-950 dark:text-white">Windows</span>
                      <Download className="w-3.5 h-3.5 text-amber-500" />
                    </div>
                    <span className="font-mono-tabular text-[10px] text-neutral-500">Win 10 / 11 · .url</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadMacShortcut}
                    className="flex flex-col items-start gap-1 rounded-xl border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#0B0D11] p-3.5 text-start hover:border-amber-500/60 transition-colors cursor-pointer"
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="text-xs font-bold text-neutral-950 dark:text-white">macOS</span>
                      <Download className="w-3.5 h-3.5 text-amber-500" />
                    </div>
                    <span className="font-mono-tabular text-[10px] text-neutral-500">Apple Silicon · .webloc</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadLinuxDesktop}
                    className="flex flex-col items-start gap-1 rounded-xl border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#0B0D11] p-3.5 text-start hover:border-amber-500/60 transition-colors cursor-pointer"
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="text-xs font-bold text-neutral-950 dark:text-white">Linux</span>
                      <Download className="w-3.5 h-3.5 text-amber-500" />
                    </div>
                    <span className="font-mono-tabular text-[10px] text-neutral-500">Ubuntu / Fedora · .desktop</span>
                  </button>
                </div>

                <div className="rounded-xl border border-neutral-200 dark:border-white/8 bg-neutral-50 dark:bg-[#0B0D11] p-3.5 text-xs text-neutral-600 dark:text-neutral-300 space-y-1.5 leading-relaxed">
                  <p className="font-semibold text-neutral-900 dark:text-white">
                    {isAr ? 'التثبيت كبرنامج مستقل عبر Chrome أو Edge:' : 'Install as Standalone App via Chrome / Edge:'}
                  </p>
                  <p>
                    {isAr
                      ? 'اضغط على أيقونة التثبيت في شريط العنوان بالأعلى، أو افتح القائمة (⋮) ثم اختر «التطبيقات / Apps ← تثبيت مدار ستوديو».'
                      : 'Click the Install icon in the address bar or open menu (⋮) → Apps → Install Madar Studio.'}
                  </p>
                </div>
              </div>
            )}

            {/* MOBILE DOWNLOAD LINKS */}
            {activeTab === 'mobile' && (
              <div className="mt-5 space-y-3">
                <div className="rounded-xl border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#0B0D11] p-4 space-y-2">
                  <p className="text-xs font-bold text-neutral-950 dark:text-white">
                    {isAr ? 'رابط التطبيق المباشر للموبايل (Android & iOS):' : 'Direct Mobile App Link (Android & iOS):'}
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={appUrl}
                      dir="ltr"
                      className="font-mono-tabular flex-1 rounded-lg border border-neutral-300 dark:border-white/12 bg-white dark:bg-[#12161D] px-3 py-2 text-xs text-neutral-800 dark:text-neutral-200"
                    />
                    <button
                      type="button"
                      onClick={handleCopyUrl}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-xs font-semibold text-neutral-950 hover:bg-amber-400 cursor-pointer shrink-0"
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'نسخ' : 'Copy'}</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleShareLink}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 dark:border-white/12 px-3 py-1.5 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:border-amber-500 cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5 text-amber-500" />
                      <span>{isAr ? 'إرسال الرابط إلى هاتفك' : 'Send Link to Phone'}</span>
                    </button>
                    <a
                      href="/manifest.webmanifest"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 dark:border-white/12 px-3 py-1.5 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:border-amber-500"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-amber-500" />
                      <span>{isAr ? 'ملف حزمة التطبيق (PWA Manifest)' : 'App Package Manifest'}</span>
                    </a>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border border-neutral-200 dark:border-white/8 bg-neutral-50 dark:bg-[#0B0D11] p-3.5 space-y-1.5">
                    <p className="font-bold text-neutral-950 dark:text-white">Android (Chrome)</p>
                    <p className="text-neutral-600 dark:text-neutral-300 leading-relaxed">
                      {isAr
                        ? 'افتح الرابط في Chrome، ثم اضغط القائمة (⋮) واختر «تثبيت التطبيق» ليظهر كبرنامج أندرويد كامل.'
                        : 'Open link in Chrome, tap menu (⋮), then select "Install App" for full standalone launch.'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-neutral-200 dark:border-white/8 bg-neutral-50 dark:bg-[#0B0D11] p-3.5 space-y-1.5">
                    <p className="font-bold text-neutral-950 dark:text-white">iPhone / iPad (Safari)</p>
                    <p className="text-neutral-600 dark:text-neutral-300 leading-relaxed">
                      {t.pwa.iosStep1} {t.pwa.iosStep2}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Footer Action */}
            <div className="mt-6 flex items-center justify-end gap-2 border-t border-neutral-200 dark:border-white/8 pt-4">
              <a
                href={appUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 dark:border-white/12 px-4 py-2 text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:border-amber-500"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>{isAr ? 'فتح في نافذة مستقلة' : 'Open Standalone Tab'}</span>
              </a>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg bg-amber-500 px-5 py-2 text-xs font-semibold text-neutral-950 hover:bg-amber-400 transition-colors cursor-pointer"
              >
                {t.pwa.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineBanner: React.FC<{ t: TranslationPack }> = ({ t }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 start-4 z-50 flex items-center gap-2 rounded-lg border border-amber-500/40 bg-neutral-900 px-3.5 py-2 text-xs font-medium text-amber-300 shadow-lg">
      <WifiOff className="w-3.5 h-3.5" />
      <span>{t.pwa.offlineNotice}</span>
    </div>
  );
};
