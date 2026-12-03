import React, { useEffect, useState } from 'react';
import {
  CloudUpload,
  ShieldCheck,
  Monitor,
  Smartphone,
  Download,
  Trash2,
  FolderOpen,
  Lock,
  Loader2,
  Check,
} from 'lucide-react';
import type { AppLang, CloudProjectSummary, ProjectState } from '../types/editor';
import type { TranslationPack } from '../i18n/translations';
import { createEncryptedBackup, downloadJsonFile } from '../utils/cryptoBackup';

interface CloudSyncViewProps {
  t: TranslationPack;
  lang: AppLang;
  currentProject: ProjectState;
  onUpdateProject: (updater: (prev: ProjectState) => ProjectState, recordHistory?: boolean) => void;
  onRestoreProject: (payload: ProjectState | null, summary: CloudProjectSummary) => void;
  onSyncNow: () => Promise<void>;
  isSyncing: boolean;
}

export const CloudSyncView: React.FC<CloudSyncViewProps> = ({
  t,
  lang,
  currentProject,
  onUpdateProject,
  onRestoreProject,
  onSyncNow,
  isSyncing,
}) => {
  const [projects, setProjects] = useState<CloudProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [passphrase, setPassphrase] = useState('');
  const [encrypting, setEncrypting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadCloudProjects = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/projects');
      const data = await res.json();
      if (Array.isArray(data.projects)) {
        setProjects(data.projects);
      }
    } catch {
      // handled gracefully
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCloudProjects();
  }, []);

  const handleSync = async () => {
    await onSyncNow();
    await loadCloudProjects();
    setStatusMsg(
      lang === 'ar'
        ? 'تمت مزامنة المشروع وتشفيره بنجاح على السحابة.'
        : 'Project synced and encrypted to cloud storage.'
    );
  };

  const handleDownloadEncrypted = async () => {
    setEncrypting(true);
    try {
      const envelope = await createEncryptedBackup(currentProject, passphrase);
      const safeName = (currentProject.name || 'madar-project').replace(/[^\w\u0600-\u06FF-]+/g, '_');
      downloadJsonFile(`${safeName}.madar.enc.json`, envelope);
      setStatusMsg(
        lang === 'ar'
          ? `تم إنشاء وتحميل النسخة الاحتياطية المشفرة (${envelope.checksum}).`
          : `Encrypted backup downloaded (${envelope.checksum}).`
      );
    } finally {
      setEncrypting(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/projects/${encodeURIComponent(id)}`, { method: 'DELETE' });
    const data = await res.json();
    if (Array.isArray(data.projects)) {
      setProjects(data.projects);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#F6F7F9] dark:bg-[#0B0D11] text-neutral-900 dark:text-neutral-100">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10 lg:py-14 space-y-8">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-neutral-200 dark:border-white/8 pb-7">
          <div className="max-w-2xl">
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-neutral-950 dark:text-white">
              {t.cloud.title}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-neutral-600 dark:text-neutral-400">
              {t.cloud.lead}
            </p>
          </div>
          <button
            type="button"
            onClick={handleSync}
            disabled={isSyncing}
            className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-amber-400 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {isSyncing ? <Loader2 className="w-4 h-4 animate-spin" /> : <CloudUpload className="w-4 h-4" />}
            <span>{t.cloud.syncNow}</span>
          </button>
        </div>

        {statusMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-xs sm:text-sm text-emerald-700 dark:text-emerald-300">
            <Check className="w-4 h-4 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        {/* Encrypted Auto-Backup Controls + Offline Vault */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 rounded-2xl border border-neutral-200 dark:border-white/8 bg-white dark:bg-[#12161D] p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-amber-500" />
                <h2 className="font-display text-base font-bold text-neutral-950 dark:text-white">
                  {t.cloud.autoBackup}
                </h2>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={currentProject.autoBackupEnabled}
                  onChange={(e) =>
                    onUpdateProject((prev) => ({ ...prev, autoBackupEnabled: e.target.checked }), false)
                  }
                  className="accent-amber-500 w-4 h-4"
                />
                <span>{currentProject.autoBackupEnabled ? 'ON' : 'OFF'}</span>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-neutral-200 dark:border-white/8 text-xs">
              <span className="text-neutral-500 dark:text-neutral-400">{t.cloud.intervalLabel}</span>
              <div className="flex items-center gap-1.5">
                {[2, 5, 10, 15].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() =>
                      onUpdateProject((prev) => ({ ...prev, autoBackupMinutes: mins }), false)
                    }
                    className={`font-mono-tabular rounded-md px-2.5 py-1 font-medium cursor-pointer ${
                      currentProject.autoBackupMinutes === mins
                        ? 'bg-amber-500 text-neutral-950 font-semibold'
                        : 'border border-neutral-200 dark:border-white/10 text-neutral-600 dark:text-neutral-300'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-neutral-200 dark:border-white/8 bg-white dark:bg-[#12161D] p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Lock className="w-5 h-5 text-amber-500" />
              <h2 className="font-display text-base font-bold text-neutral-950 dark:text-white">
                {t.cloud.downloadEncrypted}
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="password"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                placeholder={t.cloud.passphrasePlaceholder}
                className="flex-1 rounded-lg border border-neutral-300 dark:border-white/12 bg-neutral-50 dark:bg-[#0B0D11] px-3 py-2 text-xs text-neutral-900 dark:text-white focus:border-amber-500 focus:outline-none"
              />
              <button
                type="button"
                disabled={encrypting}
                onClick={handleDownloadEncrypted}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-amber-500/60 bg-amber-500/10 px-4 py-2 text-xs font-semibold text-amber-600 dark:text-amber-400 hover:bg-amber-500 hover:text-neutral-950 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {encrypting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                <span>AES-256 .enc</span>
              </button>
            </div>
          </div>
        </div>

        {/* Synced Cloud Projects Table / List */}
        <div className="rounded-2xl border border-neutral-200 dark:border-white/8 bg-white dark:bg-[#12161D] overflow-hidden">
          <div className="border-b border-neutral-200 dark:border-white/8 px-6 py-4 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-neutral-950 dark:text-white">
              {lang === 'ar' ? 'المشاريع المتزامنة بين الكمبيوتر والموبايل' : 'Synced Desktop & Mobile Projects'}
            </h2>
            <span className="font-mono-tabular text-xs text-neutral-500 dark:text-neutral-400">
              {projects.length} {lang === 'ar' ? 'مشروع' : 'projects'}
            </span>
          </div>

          {loading ? (
            <div className="p-8 space-y-3">
              {[1, 2].map((n) => (
                <div key={n} className="h-14 rounded-xl bg-neutral-100 dark:bg-white/5 animate-pulse" />
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="p-10 text-center text-sm text-neutral-500 dark:text-neutral-400">
              {t.cloud.emptyProjects}
            </div>
          ) : (
            <div className="divide-y divide-neutral-200 dark:divide-white/8">
              {projects.map((proj) => (
                <div
                  key={proj.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 hover:bg-neutral-50 dark:hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#0B0D11] text-amber-500">
                      {proj.device === 'mobile' ? (
                        <Smartphone className="w-5 h-5" />
                      ) : (
                        <Monitor className="w-5 h-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-neutral-950 dark:text-white truncate">
                        {proj.name}
                      </p>
                      <p className="font-mono-tabular mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                        {proj.device === 'mobile' ? t.cloud.deviceMobile : t.cloud.deviceDesktop} ·{' '}
                        {proj.resolution} · {proj.fps}fps · {t.cloud.revision} #{proj.revision} ·{' '}
                        {t.cloud.encryptedLabel} · {proj.checksum}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onRestoreProject(proj.payload ?? null, proj)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 dark:border-white/12 px-3.5 py-2 text-xs font-semibold text-neutral-800 dark:text-neutral-100 hover:border-amber-500 hover:text-amber-500 transition-colors cursor-pointer"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      <span>{t.cloud.restoreProject}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(proj.id)}
                      className="p-2 rounded-lg border border-neutral-200 dark:border-white/10 text-neutral-500 hover:text-red-500 hover:border-red-500/40 transition-colors cursor-pointer"
                      aria-label={t.cloud.deleteProject}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
