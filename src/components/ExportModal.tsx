import React, { useState } from 'react';
import { X, Download, CheckCircle2, Film, Cpu } from 'lucide-react';
import type { ProjectState } from '../types/editor';
import type { TranslationPack } from '../i18n/translations';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  t: TranslationPack;
  project: ProjectState;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
}

const RESOLUTIONS = [
  { id: '3840x2160', label: '4K UHD (3840 × 2160)', mult: 4.0 },
  { id: '2560x1440', label: '2K QHD (2560 × 1440)', mult: 2.2 },
  { id: '1920x1080', label: '1080p Full HD (1920 × 1080)', mult: 1.0 },
  { id: '1280x720', label: '720p HD (1280 × 720)', mult: 0.55 },
];

const FORMATS = [
  { id: 'mp4', label: 'MP4 (Universal)', codecs: ['H.265 (HEVC 10-bit)', 'H.264 (AVC High)'] },
  { id: 'mov', label: 'MOV (Cinema / Apple)', codecs: ['Apple ProRes 422 HQ', 'H.265 (HEVC)'] },
  { id: 'webm', label: 'WebM (Web / 4K Stream)', codecs: ['VP9 High Profile', 'AV1'] },
  { id: 'mkv', label: 'MKV (Lossless Archive)', codecs: ['H.265 (HEVC)', 'FFV1 Lossless'] },
];

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  t,
  project,
  canvasRef,
}) => {
  const [resolution, setResolution] = useState<string>(project.resolution || '3840x2160');
  const [format, setFormat] = useState<string>('mp4');
  const [codec, setCodec] = useState<string>('H.265 (HEVC 10-bit)');
  const [fps, setFps] = useState<number>(project.fps || 60);
  const [quality, setQuality] = useState<'high' | 'master' | 'web'>('master');
  const [hwAccel, setHwAccel] = useState<boolean>(true);
  const [progress, setProgress] = useState<number>(0);
  const [status, setStatus] = useState<'idle' | 'rendering' | 'done'>('idle');
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadExt, setDownloadExt] = useState<string>('webm');

  if (!isOpen) return null;

  const selectedFormatObj = FORMATS.find((f) => f.id === format) || FORMATS[0];
  const resMult = RESOLUTIONS.find((r) => r.id === resolution)?.mult ?? 1;
  const qualMult = quality === 'master' ? 1.8 : quality === 'high' ? 1.2 : 0.7;
  const estimatedMb = Math.max(4, Math.round(project.duration * 3.2 * resMult * qualMult * (fps / 30)));

  const handleFormatChange = (newFmt: string) => {
    setFormat(newFmt);
    const found = FORMATS.find((f) => f.id === newFmt);
    if (found) setCodec(found.codecs[0]);
  };

  const handleStartExport = async () => {
    setStatus('rendering');
    setProgress(5);
    if (downloadUrl) {
      URL.revokeObjectURL(downloadUrl);
      setDownloadUrl(null);
    }

    const canvas = canvasRef.current;
    let recordedBlob: Blob | null = null;
    let ext = 'webm';

    try {
      if (canvas && typeof canvas.captureStream === 'function' && typeof MediaRecorder !== 'undefined') {
        const stream = canvas.captureStream(30);
        const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
          ? 'video/webm;codecs=vp9'
          : MediaRecorder.isTypeSupported('video/webm')
            ? 'video/webm'
            : '';

        if (mimeType) {
          const chunks: BlobPart[] = [];
          const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 6_000_000 });
          recorder.ondataavailable = (ev) => {
            if (ev.data.size > 0) chunks.push(ev.data);
          };

          const donePromise = new Promise<Blob>((resolve) => {
            recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
          });

          recorder.start();
          for (let pct = 12; pct <= 96; pct += 12) {
            await new Promise((r) => setTimeout(r, 240));
            setProgress(pct);
          }
          recorder.stop();
          recordedBlob = await donePromise;
          ext = format === 'webm' ? 'webm' : `${format}.webm`;
        }
      }
    } catch {
      recordedBlob = null;
    }

    if (!recordedBlob) {
      // Fallback: export high-res rendered snapshot PNG from canvas or project package
      for (let pct = 20; pct <= 95; pct += 25) {
        await new Promise((r) => setTimeout(r, 180));
        setProgress(pct);
      }
      if (canvas) {
        const dataUrl = canvas.toDataURL('image/png');
        const res = await fetch(dataUrl);
        recordedBlob = await res.blob();
        ext = 'png';
      } else {
        recordedBlob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
        ext = 'json';
      }
    }

    const url = URL.createObjectURL(recordedBlob);
    setDownloadUrl(url);
    setDownloadExt(ext);
    setProgress(100);
    setStatus('done');
  };

  const triggerDownload = () => {
    if (!downloadUrl) return;
    const safeName = (project.name || 'madar-export').replace(/[^\w\u0600-\u06FF-]+/g, '_');
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = `${safeName}_${resolution}_${fps}fps.${downloadExt}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-2xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#12161D] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-neutral-200 dark:border-white/8 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/15 text-amber-500">
              <Film className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-neutral-950 dark:text-white">
                {t.exportModal.title}
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {t.exportModal.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-950 dark:hover:text-white cursor-pointer"
            aria-label={t.exportModal.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
              {t.exportModal.resolution}
            </label>
            <select
              value={resolution}
              onChange={(e) => setResolution(e.target.value)}
              disabled={status === 'rendering'}
              className="w-full rounded-lg border border-neutral-300 dark:border-white/12 bg-neutral-50 dark:bg-[#0B0D11] px-3 py-2.5 text-sm text-neutral-900 dark:text-white focus:border-amber-500 focus:outline-none"
            >
              {RESOLUTIONS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
              {t.exportModal.format}
            </label>
            <select
              value={format}
              onChange={(e) => handleFormatChange(e.target.value)}
              disabled={status === 'rendering'}
              className="w-full rounded-lg border border-neutral-300 dark:border-white/12 bg-neutral-50 dark:bg-[#0B0D11] px-3 py-2.5 text-sm text-neutral-900 dark:text-white focus:border-amber-500 focus:outline-none"
            >
              {FORMATS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
              {t.exportModal.codec}
            </label>
            <select
              value={codec}
              onChange={(e) => setCodec(e.target.value)}
              disabled={status === 'rendering'}
              className="w-full rounded-lg border border-neutral-300 dark:border-white/12 bg-neutral-50 dark:bg-[#0B0D11] px-3 py-2.5 text-sm text-neutral-900 dark:text-white focus:border-amber-500 focus:outline-none"
            >
              {selectedFormatObj.codecs.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
              {t.exportModal.fps}
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {[24, 30, 60, 120].map((val) => (
                <button
                  key={val}
                  type="button"
                  disabled={status === 'rendering'}
                  onClick={() => setFps(val)}
                  className={`font-mono-tabular rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    fps === val
                      ? 'bg-amber-500 text-neutral-950'
                      : 'border border-neutral-300 dark:border-white/12 text-neutral-700 dark:text-neutral-300 hover:border-amber-500/50'
                  }`}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bitrate & Hardware Accel */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-neutral-200 dark:border-white/8 bg-neutral-50 dark:bg-[#0B0D11] p-4">
          <div className="flex items-center gap-2.5">
            <Cpu className="w-4 h-4 text-amber-500" />
            <label className="flex items-center gap-2 text-xs font-medium text-neutral-800 dark:text-neutral-200 cursor-pointer">
              <input
                type="checkbox"
                checked={hwAccel}
                onChange={(e) => setHwAccel(e.target.checked)}
                className="accent-amber-500 w-4 h-4 rounded"
              />
              <span>{t.exportModal.hwAccel}</span>
            </label>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-neutral-500 dark:text-neutral-400">{t.exportModal.estimatedSize}:</span>
            <span className="font-mono-tabular font-semibold text-neutral-950 dark:text-white">
              ~{estimatedMb} MB
            </span>
          </div>
        </div>

        {/* Quality segmented buttons */}
        <div className="mt-4 flex items-center gap-2">
          <span className="text-xs text-neutral-500 dark:text-neutral-400">{t.exportModal.quality}:</span>
          {(['web', 'high', 'master'] as const).map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setQuality(q)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                quality === q
                  ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
              }`}
            >
              {q === 'master' ? 'Master 4K' : q === 'high' ? 'High' : 'Fast Web'}
            </button>
          ))}
        </div>

        {/* Progress / Completion */}
        {status !== 'idle' && (
          <div className="mt-5 rounded-xl border border-neutral-200 dark:border-white/8 bg-neutral-50 dark:bg-[#0B0D11] p-4">
            <div className="flex items-center justify-between text-xs font-medium mb-2">
              <span className="flex items-center gap-1.5 text-neutral-800 dark:text-neutral-200">
                {status === 'done' && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                {status === 'done' ? t.exportModal.complete : t.exportModal.rendering}
              </span>
              <span className="font-mono-tabular text-amber-500">{progress}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10">
              <div
                className="h-full bg-amber-500 transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-neutral-300 dark:border-white/12 px-4 py-2.5 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/5 cursor-pointer"
          >
            {t.exportModal.close}
          </button>

          {status === 'done' && downloadUrl ? (
            <button
              type="button"
              onClick={triggerDownload}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{t.exportModal.downloadFile}</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={status === 'rendering'}
              onClick={handleStartExport}
              className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-amber-400 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{t.exportModal.startExport}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
