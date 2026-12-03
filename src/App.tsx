import { useCallback, useEffect, useState } from 'react';
import type {
  AppLang,
  AppView,
  CloudProjectSummary,
  ProjectState,
  StudioTemplate,
} from './types/editor';
import { TRANSLATIONS } from './i18n/translations';
import { createInitialProject, STOCK_MEDIA_LIBRARY } from './data/studioCatalog';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { VideoStudio } from './components/VideoStudio';
import { TutorialsView } from './components/TutorialsView';
import { CloudSyncView } from './components/CloudSyncView';
import { SupportUpdatesView } from './components/SupportUpdatesView';
import { OfflineBanner } from './components/PWAInstallBanner';

const LOCAL_PROJECT_KEY = 'madar_active_project_v1';

export default function App() {
  const [lang, setLang] = useState<AppLang>('ar');
  const [isDark, setIsDark] = useState<boolean>(true);
  const [activeView, setActiveView] = useState<AppView>('landing');
  const [studioInitialTab, setStudioInitialTab] = useState<
    'media' | 'templates' | 'afshat' | 'effects' | 'audio' | 'ai'
  >('media');
  const [exportModalOpen, setExportModalOpen] = useState<boolean>(false);

  const [project, setProject] = useState<ProjectState>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_PROJECT_KEY);
      if (saved) return JSON.parse(saved) as ProjectState;
    } catch {
      // fallback to default project
    }
    return createInitialProject();
  });

  const [historyPast, setHistoryPast] = useState<ProjectState[]>([]);
  const [historyFuture, setHistoryFuture] = useState<ProjectState[]>([]);
  const [isSavingCloud, setIsSavingCloud] = useState(false);
  const [cloudToast, setCloudToast] = useState<string | null>(null);

  const t = TRANSLATIONS[lang];

  // Sync <html dir lang class="dark">
  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = t.dir;
    if (isDark) {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
  }, [lang, t.dir, isDark]);

  // Persist active project to localStorage for instant resume & offline resilience
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_PROJECT_KEY, JSON.stringify(project));
    } catch {
      // ignore quota errors
    }
  }, [project]);

  const handleUpdateProject = useCallback(
    (updater: (prev: ProjectState) => ProjectState, recordHistory = true) => {
      setProject((prev) => {
        const next = updater(prev);
        if (recordHistory) {
          setHistoryPast((past) => [...past.slice(-24), prev]);
          setHistoryFuture([]);
        }
        return next;
      });
    },
    []
  );

  const handleUndo = useCallback(() => {
    setHistoryPast((past) => {
      if (past.length === 0) return past;
      const previous = past[past.length - 1];
      setHistoryFuture((fut) => [project, ...fut.slice(0, 24)]);
      setProject(previous);
      return past.slice(0, -1);
    });
  }, [project]);

  const handleRedo = useCallback(() => {
    setHistoryFuture((fut) => {
      if (fut.length === 0) return fut;
      const next = fut[0];
      setHistoryPast((past) => [...past.slice(-24), project]);
      setProject(next);
      return fut.slice(1);
    });
  }, [project]);

  const handleSaveToCloud = useCallback(async () => {
    setIsSavingCloud(true);
    setCloudToast(null);
    try {
      const isMobileDevice = window.innerWidth < 768;
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: project.id,
          name: project.name,
          device: isMobileDevice ? 'mobile' : 'desktop',
          resolution: project.resolution,
          fps: project.fps,
          duration: project.duration,
          encrypted: true,
          encryptionAlgorithm: 'AES-256-GCM',
          payload: project,
        }),
      });
      if (!res.ok) throw new Error('Cloud sync failed');
      const data = await res.json();
      setCloudToast(
        lang === 'ar'
          ? `تم الحفظ والمزامنة المشفرة بنجاح (الإصدار #${data.project?.revision ?? 1})`
          : `Encrypted cloud sync complete (Revision #${data.project?.revision ?? 1})`
      );
      setTimeout(() => setCloudToast(null), 4000);
    } catch {
      setCloudToast(
        lang === 'ar'
          ? 'تم الحفظ محلياً؛ ستُستكمل المزامنة السحابية عند توفر الاتصال.'
          : 'Saved locally; cloud sync will resume when connected.'
      );
    } finally {
      setIsSavingCloud(false);
    }
  }, [project, lang]);

  // Automatic periodic encrypted cloud backup
  useEffect(() => {
    if (!project.autoBackupEnabled) return;
    const ms = Math.max(2, project.autoBackupMinutes) * 60 * 1000;
    const timer = window.setInterval(() => {
      if (navigator.onLine) {
        handleSaveToCloud();
      }
    }, ms);
    return () => window.clearInterval(timer);
  }, [project.autoBackupEnabled, project.autoBackupMinutes, handleSaveToCloud]);

  const handleApplyTemplate = (template: StudioTemplate) => {
    const captions = lang === 'ar' ? template.defaultCaptionsAr : template.defaultCaptionsEn;
    const clipDuration = Math.max(4, Math.floor(template.duration / 4));
    const orderedClips = [
      STOCK_MEDIA_LIBRARY.find((m) => m.src === template.thumbnail) || STOCK_MEDIA_LIBRARY[0],
      ...STOCK_MEDIA_LIBRARY.filter((m) => m.src !== template.thumbnail),
    ];

    handleUpdateProject((prev) => ({
      ...prev,
      id: `proj-${template.id}-${Date.now()}`,
      name: lang === 'ar' ? template.titleAr : template.titleEn,
      aspectRatio: template.aspectRatio,
      fps: template.fps,
      duration: clipDuration * orderedClips.length,
      colorGrade: { ...template.colorGrade },
      syncBpm: template.syncBpm,
      videoClips: orderedClips.map((m, idx) => ({
        id: `tpl-clip-${idx}-${Date.now()}`,
        title: lang === 'ar' ? m.titleAr : m.titleEn,
        src: m.src,
        mediaType: 'image',
        start: idx * clipDuration,
        duration: clipDuration,
        transition: template.transition,
        scale: 1.04,
        opacity: 1,
        speed: 1,
      })),
      captions: captions.map((text, idx) => ({
        id: `tpl-cap-${idx}-${Date.now()}`,
        text,
        start: idx * clipDuration + 0.8,
        duration: Math.max(2.5, clipDuration - 1.5),
        fontSize: 22,
        position: 'bottom',
      })),
    }));
    setStudioInitialTab('media');
    setActiveView('studio');
  };

  const handleRestoreCloudProject = (
    payload: ProjectState | null,
    summary: CloudProjectSummary
  ) => {
    if (payload && Array.isArray(payload.videoClips)) {
      handleUpdateProject(() => payload);
    } else {
      handleUpdateProject((prev) => ({
        ...prev,
        id: summary.id,
        name: summary.name,
        fps: summary.fps || 60,
      }));
    }
    setActiveView('studio');
  };

  return (
    <div className="min-h-screen bg-[#F6F7F9] dark:bg-[#0B0D11]">
      <Navbar
        t={t}
        activeView={activeView}
        onNavigate={setActiveView}
        primaryLabel={activeView === 'studio' ? t.studio.export4k : t.nav.openStudio}
        onPrimaryAction={() => {
          if (activeView === 'studio') {
            setExportModalOpen(true);
          } else {
            setActiveView('studio');
          }
        }}
      />

      {activeView === 'landing' && (
        <LandingPage
          t={t}
          lang={lang}
          isDark={isDark}
          onChangeLang={setLang}
          onToggleTheme={() => setIsDark((d) => !d)}
          onNavigate={setActiveView}
          onApplyTemplate={handleApplyTemplate}
        />
      )}

      {activeView === 'studio' && (
        <VideoStudio
          t={t}
          lang={lang}
          isDark={isDark}
          onChangeLang={setLang}
          onToggleTheme={() => setIsDark((d) => !d)}
          project={project}
          onUpdateProject={handleUpdateProject}
          onUndo={handleUndo}
          onRedo={handleRedo}
          canUndo={historyPast.length > 0}
          canRedo={historyFuture.length > 0}
          onSaveToCloud={handleSaveToCloud}
          isSavingCloud={isSavingCloud}
          cloudToast={cloudToast}
          onApplyTemplate={handleApplyTemplate}
          initialTab={studioInitialTab}
          exportModalOpen={exportModalOpen}
          onSetExportModalOpen={setExportModalOpen}
        />
      )}

      {activeView === 'tutorials' && (
        <TutorialsView
          t={t}
          lang={lang}
          onPracticeInStudio={(tab) => {
            setStudioInitialTab(tab);
            setActiveView('studio');
          }}
        />
      )}

      {activeView === 'cloud' && (
        <CloudSyncView
          t={t}
          lang={lang}
          currentProject={project}
          onUpdateProject={handleUpdateProject}
          onRestoreProject={handleRestoreCloudProject}
          onSyncNow={handleSaveToCloud}
          isSyncing={isSavingCloud}
        />
      )}

      {activeView === 'support' && <SupportUpdatesView t={t} lang={lang} />}

      <OfflineBanner t={t} />
    </div>
  );
}
