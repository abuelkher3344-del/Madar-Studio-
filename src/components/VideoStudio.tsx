import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Scissors,
  MousePointer2,
  Type as TypeIcon,
  Copy,
  Trash2,
  Undo2,
  Redo2,
  Upload,
  CloudUpload,
  Download,
  Volume2,
  VolumeX,
  Sliders,
  Sparkles,
  Music,
  Film,
  LayoutGrid,
  Smile,
  Wand2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sun,
  Moon,
  PanelLeft,
  PanelRight,
  Check,
  Loader2,
  AlertCircle,
  Plus,
  X,
  FolderPlus,
  Image as ImageIcon,
  Video,
} from 'lucide-react';
import type {
  AfshatOverlay,
  AppLang,
  AspectRatio,
  AudioClip,
  CaptionItem,
  ColorGradeSettings,
  ProjectState,
  StudioTemplate,
  ToolMode,
  TransitionType,
  VideoClip,
  WorkspacePreset,
} from '../types/editor';
import type { TranslationPack } from '../i18n/translations';
import {
  AFSHAT_LIBRARY,
  AUDIO_LIBRARY,
  COLOR_LUTS,
  STOCK_MEDIA_LIBRARY,
  STUDIO_TEMPLATES,
  TRANSITION_OPTIONS,
} from '../data/studioCatalog';
import { playSynthSound } from '../utils/audioSynth';
import { ExportModal } from './ExportModal';
import { PWAInstallButton } from './PWAInstallBanner';

type LibraryTab = 'media' | 'templates' | 'afshat' | 'effects' | 'audio' | 'ai';

interface ImportedMediaItem {
  id: string;
  title: string;
  src: string;
  mediaType: 'image' | 'video';
  duration: number;
  sizeLabel: string;
}

interface VideoStudioProps {
  t: TranslationPack;
  lang: AppLang;
  isDark: boolean;
  onChangeLang: (lang: AppLang) => void;
  onToggleTheme: () => void;
  project: ProjectState;
  onUpdateProject: (updater: (prev: ProjectState) => ProjectState, recordHistory?: boolean) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onSaveToCloud: () => Promise<void>;
  isSavingCloud: boolean;
  cloudToast: string | null;
  onApplyTemplate: (template: StudioTemplate) => void;
  initialTab?: LibraryTab;
  exportModalOpen: boolean;
  onSetExportModalOpen: (open: boolean) => void;
}

function formatTimecode(sec: number, fps: number): string {
  const clamped = Math.max(0, sec);
  const mins = Math.floor(clamped / 60);
  const secs = Math.floor(clamped % 60);
  const frames = Math.floor((clamped % 1) * fps);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;
}

export const VideoStudio: React.FC<VideoStudioProps> = ({
  t,
  lang,
  isDark,
  onChangeLang,
  onToggleTheme,
  project,
  onUpdateProject,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onSaveToCloud,
  isSavingCloud,
  cloudToast,
  onApplyTemplate,
  initialTab = 'media',
  exportModalOpen,
  onSetExportModalOpen,
}) => {
  const [activeTab, setActiveTab] = useState<LibraryTab>(initialTab);
  const [workspacePreset, setWorkspacePreset] = useState<WorkspacePreset>('standard');
  const [showLeftPanel, setShowLeftPanel] = useState(true);
  const [showRightPanel, setShowRightPanel] = useState(true);
  const [toolMode, setToolMode] = useState<ToolMode>('select');
  const [playhead, setPlayhead] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [masterVolume, setMasterVolume] = useState<number>(0.75);
  const [audioMuted, setAudioMuted] = useState<boolean>(false);
  const [timelineZoom, setTimelineZoom] = useState<number>(1);

  const [selectedKind, setSelectedKind] = useState<'video' | 'afshat' | 'caption' | 'audio' | null>('video');
  const [selectedId, setSelectedId] = useState<string | null>(project.videoClips[0]?.id ?? null);
  const [importedBin, setImportedBin] = useState<ImportedMediaItem[]>([]);
  const [isDraggingFiles, setIsDraggingFiles] = useState<boolean>(false);

  // AI states
  const [aiBrief, setAiBrief] = useState('');
  const [aiStyle, setAiStyle] = useState('cinematic');
  const [aiMood, setAiMood] = useState('');
  const [aiCaptionTopic, setAiCaptionTopic] = useState('');
  const [aiLoading, setAiLoading] = useState<string | null>(null);
  const [aiFeedback, setAiFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const timelineScrollRef = useRef<HTMLDivElement | null>(null);
  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const videoCacheRef = useRef<Map<string, HTMLVideoElement>>(new Map());
  const lastAudioTriggerRef = useRef<number>(-1);
  const playheadRef = useRef<number>(0);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    playheadRef.current = playhead;
  }, [playhead]);

  // Apply workspace preset layout preferences
  const applyWorkspacePreset = (preset: WorkspacePreset) => {
    setWorkspacePreset(preset);
    if (preset === 'beginner') {
      setShowLeftPanel(true);
      setShowRightPanel(false);
    } else if (preset === 'color') {
      setShowLeftPanel(true);
      setShowRightPanel(true);
      setActiveTab('effects');
    } else if (preset === 'audio') {
      setShowLeftPanel(true);
      setShowRightPanel(false);
      setActiveTab('audio');
    } else {
      setShowLeftPanel(true);
      setShowRightPanel(true);
    }
  };

  // Preload media assets into memory for smooth 60fps canvas compositing
  useEffect(() => {
    project.videoClips.forEach((clip) => {
      if (clip.mediaType === 'image') {
        if (!imageCacheRef.current.has(clip.src)) {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.src = clip.src;
          imageCacheRef.current.set(clip.src, img);
        }
      } else if (clip.mediaType === 'video') {
        if (!videoCacheRef.current.has(clip.src)) {
          const vid = document.createElement('video');
          vid.src = clip.src;
          vid.muted = true;
          vid.playsInline = true;
          vid.preload = 'auto';
          videoCacheRef.current.set(clip.src, vid);
        }
      }
    });
  }, [project.videoClips]);

  // Playback loop + Audio/Afshat SFX sync triggers
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = ((now - lastTs) / 1000) * playbackRate;
      lastTs = now;
      const prevTime = playheadRef.current;
      let nextTime = prevTime + dt;
      if (nextTime >= project.duration) {
        nextTime = 0;
        lastAudioTriggerRef.current = -1;
      }

      // Trigger real synthesized audio when playhead enters an AudioClip or Afshat overlay
      if (!audioMuted) {
        project.audioClips.forEach((ac) => {
          if (prevTime <= ac.start && nextTime > ac.start && Math.abs(lastAudioTriggerRef.current - ac.start) > 0.15) {
            playSynthSound(ac.soundType, ac.volume * masterVolume);
            lastAudioTriggerRef.current = ac.start;
          }
        });
        project.afshatOverlays.forEach((af) => {
          if (prevTime <= af.start && nextTime > af.start && Math.abs(lastAudioTriggerRef.current - af.start) > 0.15) {
            playSynthSound(af.soundType, masterVolume * 0.8);
            lastAudioTriggerRef.current = af.start;
          }
        });
      }

      playheadRef.current = nextTime;
      setPlayhead(nextTime);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, playbackRate, project.duration, project.audioClips, project.afshatOverlays, audioMuted, masterVolume]);

  // Compute canvas dimensions from Aspect Ratio
  const canvasDims = useMemo(() => {
    switch (project.aspectRatio) {
      case '9:16':
        return { w: 540, h: 960 };
      case '1:1':
        return { w: 720, h: 720 };
      case '2.39:1':
        return { w: 1148, h: 480 };
      default:
        return { w: 960, h: 540 };
    }
  }, [project.aspectRatio]);

  // Real-time Canvas Frame Renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { w, h } = canvasDims;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    ctx.fillStyle = '#07090C';
    ctx.fillRect(0, 0, w, h);

    // Find active clip on V1
    const activeClip = project.videoClips.find(
      (c) => playhead >= c.start && playhead < c.start + c.duration
    ) || project.videoClips[project.videoClips.length - 1];

    const grade = project.colorGrade;
    const brightness = 100 + grade.exposure;
    const contrast = 100 + grade.contrast;
    const saturate = 100 + grade.saturation;
    const sepia = grade.warmth > 0 ? Math.min(45, grade.warmth * 0.8) : 0;
    const hueRotate = grade.warmth < 0 ? grade.warmth * 0.7 : 0;

    if (activeClip) {
      const localT = Math.max(0, playhead - activeClip.start);
      const progress = activeClip.duration > 0 ? localT / activeClip.duration : 0;
      const transDur = 0.55;
      const inTrans = localT < transDur && activeClip.transition !== 'none';
      const transProgress = inTrans ? localT / transDur : 1;

      ctx.save();
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%) sepia(${sepia}%) hue-rotate(${hueRotate}deg)`;

      let alpha = activeClip.opacity;
      let offsetX = 0;
      let extraScale = 1 + progress * 0.05; // Subtle cinema Ken Burns push

      if (inTrans) {
        if (activeClip.transition === 'dissolve' || activeClip.transition === 'fade') {
          alpha *= transProgress;
        } else if (activeClip.transition === 'whip') {
          offsetX = (1 - transProgress) * w * 0.35;
        } else if (activeClip.transition === 'zoom') {
          extraScale += (1 - transProgress) * 0.32;
        } else if (activeClip.transition === 'glitch') {
          offsetX = (Math.sin(localT * 90) * 14) * (1 - transProgress);
        }
      }

      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      const finalScale = activeClip.scale * extraScale;

      const drawMediaCover = (source: HTMLImageElement | HTMLVideoElement, natW: number, natH: number) => {
        if (!natW || !natH) return;
        const scaleFit = Math.max(w / natW, h / natH) * finalScale;
        const dw = natW * scaleFit;
        const dh = natH * scaleFit;
        const dx = (w - dw) / 2 + offsetX;
        const dy = (h - dh) / 2;
        ctx.drawImage(source, dx, dy, dw, dh);
      };

      if (activeClip.mediaType === 'image') {
        const img = imageCacheRef.current.get(activeClip.src);
        if (img && img.complete && img.naturalWidth > 0) {
          drawMediaCover(img, img.naturalWidth, img.naturalHeight);
        }
      } else {
        const vid = videoCacheRef.current.get(activeClip.src);
        if (vid && vid.readyState >= 2) {
          if (Math.abs(vid.currentTime - localT) > 0.25) {
            vid.currentTime = localT % (vid.duration || 10);
          }
          drawMediaCover(vid, vid.videoWidth, vid.videoHeight);
        }
      }

      ctx.restore();

      // Film burn transition flare
      if (inTrans && activeClip.transition === 'burn') {
        const burnAlpha = Math.sin(transProgress * Math.PI) * 0.65;
        const grad = ctx.createRadialGradient(w * 0.65, h * 0.4, 20, w * 0.5, h * 0.5, w * 0.75);
        grad.addColorStop(0, `rgba(255, 175, 45, ${burnAlpha})`);
        grad.addColorStop(1, 'rgba(255, 70, 10, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
    }

    // Vignette overlay
    if (grade.vignette > 0) {
      const vigStrength = (grade.vignette / 100) * 0.85;
      const rad = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.26, w / 2, h / 2, Math.max(w, h) * 0.72);
      rad.addColorStop(0, 'rgba(0,0,0,0)');
      rad.addColorStop(1, `rgba(0,0,0,${vigStrength})`);
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);
    }

    // Render Active Afshat Kinetic Overlay (V2)
    const activeAfshat = project.afshatOverlays.find(
      (af) => playhead >= af.start && playhead <= af.start + af.duration
    );
    if (activeAfshat) {
      const localA = playhead - activeAfshat.start;
      const popScale = Math.min(1, 0.75 + localA * 1.4);
      const cy = activeAfshat.position === 'top' ? h * 0.2 : activeAfshat.position === 'center' ? h * 0.48 : h * 0.72;

      ctx.save();
      ctx.translate(w / 2, cy);
      ctx.scale(popScale, popScale);
      ctx.font = '700 32px Alexandria, sans-serif';
      const textWidth = ctx.measureText(activeAfshat.text).width;
      const boxW = Math.max(240, textWidth + 64);
      const boxH = 84;

      ctx.fillStyle = 'rgba(11, 13, 17, 0.88)';
      ctx.beginPath();
      ctx.roundRect(-boxW / 2, -boxH / 2, boxW, boxH, 14);
      ctx.fill();

      ctx.strokeStyle = activeAfshat.accentColor;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = activeAfshat.accentColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(activeAfshat.text, 0, -10);

      ctx.font = '500 14px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillStyle = '#E5E7EB';
      ctx.fillText(activeAfshat.subtext, 0, 22);
      ctx.restore();
    }

    // Render Active Subtitle / Caption (T1)
    const activeCaption = project.captions.find(
      (cap) => playhead >= cap.start && playhead <= cap.start + cap.duration
    );
    if (activeCaption) {
      ctx.save();
      const fontSize = Math.max(16, Math.round((activeCaption.fontSize / 540) * h));
      ctx.font = `600 ${fontSize}px "IBM Plex Sans Arabic", Alexandria, sans-serif`;
      const metrics = ctx.measureText(activeCaption.text);
      const padX = 24;
      const boxW = Math.min(w - 48, metrics.width + padX * 2);
      const boxH = fontSize + 24;
      const bx = (w - boxW) / 2;
      const by =
        activeCaption.position === 'top'
          ? 28
          : activeCaption.position === 'center'
            ? (h - boxH) / 2
            : h - boxH - 28;

      ctx.fillStyle = 'rgba(9, 11, 15, 0.78)';
      ctx.beginPath();
      ctx.roundRect(bx, by, boxW, boxH, 10);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(activeCaption.text, w / 2, by + boxH / 2 + 1, w - 72);
      ctx.restore();
    }
  }, [playhead, project, canvasDims]);

  // Selected items lookup
  const selectedVideoClip = selectedKind === 'video' ? project.videoClips.find((c) => c.id === selectedId) : null;
  const selectedCaption = selectedKind === 'caption' ? project.captions.find((c) => c.id === selectedId) : null;
  const selectedAfshat = selectedKind === 'afshat' ? project.afshatOverlays.find((a) => a.id === selectedId) : null;

  // Timeline helpers
  const recalcProjectDuration = (clips: VideoClip[]): number => {
    const maxEnd = clips.reduce((acc, c) => Math.max(acc, c.start + c.duration), 12);
    return Math.max(12, Math.ceil(maxEnd));
  };

  const stageFilesToBin = (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter(
      (f) => f.type.startsWith('video/') || f.type.startsWith('image/')
    );
    if (files.length === 0) return;

    files.forEach((file, index) => {
      const url = URL.createObjectURL(file);
      const isVideo = file.type.startsWith('video/');
      const id = `bin-${Date.now()}-${index}-${Math.random().toString(16).slice(2, 6)}`;
      const sizeMb = file.size / (1024 * 1024);
      const sizeLabel = sizeMb >= 1 ? `${sizeMb.toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`;
      const baseItem: ImportedMediaItem = {
        id,
        title: file.name.replace(/\.[^.]+$/, ''),
        src: url,
        mediaType: isVideo ? 'video' : 'image',
        duration: isVideo ? 6 : 5,
        sizeLabel,
      };

      setImportedBin((prev) => [baseItem, ...prev]);

      if (isVideo) {
        const probe = document.createElement('video');
        probe.preload = 'metadata';
        probe.src = url;
        probe.onloadedmetadata = () => {
          const detected = Number.isFinite(probe.duration) && probe.duration > 0.5
            ? Math.min(20, Math.max(2, Math.round(probe.duration)))
            : 6;
          setImportedBin((prev) =>
            prev.map((item) => (item.id === id ? { ...item, duration: detected } : item))
          );
        };
      }
    });
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      stageFilesToBin(e.target.files);
    }
    e.target.value = '';
  };

  const handleAddImportedToTimeline = (item: ImportedMediaItem) => {
    onUpdateProject((prev) => {
      const endPos = prev.videoClips.reduce((acc, c) => Math.max(acc, c.start + c.duration), 0);
      const newClip: VideoClip = {
        id: `clip-${Date.now()}-${Math.random().toString(16).slice(2, 5)}`,
        title: item.title,
        src: item.src,
        mediaType: item.mediaType,
        start: Number(endPos.toFixed(2)),
        duration: item.duration,
        transition: 'dissolve',
        scale: 1,
        opacity: 1,
        speed: 1,
      };
      const nextClips = [...prev.videoClips, newClip];
      setSelectedKind('video');
      setSelectedId(newClip.id);
      return {
        ...prev,
        videoClips: nextClips,
        duration: recalcProjectDuration(nextClips),
      };
    });
  };

  const handleAddAllImportedToTimeline = () => {
    if (importedBin.length === 0) return;
    onUpdateProject((prev) => {
      let cursor = prev.videoClips.reduce((acc, c) => Math.max(acc, c.start + c.duration), 0);
      const addedClips: VideoClip[] = [...importedBin].reverse().map((item, idx) => {
        const clip: VideoClip = {
          id: `clip-batch-${Date.now()}-${idx}`,
          title: item.title,
          src: item.src,
          mediaType: item.mediaType,
          start: Number(cursor.toFixed(2)),
          duration: item.duration,
          transition: 'dissolve',
          scale: 1,
          opacity: 1,
          speed: 1,
        };
        cursor += item.duration;
        return clip;
      });
      const nextClips = [...prev.videoClips, ...addedClips];
      return {
        ...prev,
        videoClips: nextClips,
        duration: recalcProjectDuration(nextClips),
      };
    });
  };

  const handleRemoveImportedItem = (id: string) => {
    setImportedBin((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddStockClip = (item: typeof STOCK_MEDIA_LIBRARY[number]) => {
    onUpdateProject((prev) => {
      const endPos = prev.videoClips.reduce((acc, c) => Math.max(acc, c.start + c.duration), 0);
      const clip: VideoClip = {
        id: `clip-${Date.now()}`,
        title: lang === 'ar' ? item.titleAr : item.titleEn,
        src: item.src,
        mediaType: 'image',
        start: endPos,
        duration: item.duration,
        transition: 'dissolve',
        scale: 1.02,
        opacity: 1,
        speed: 1,
      };
      const nextClips = [...prev.videoClips, clip];
      setSelectedKind('video');
      setSelectedId(clip.id);
      return {
        ...prev,
        videoClips: nextClips,
        duration: recalcProjectDuration(nextClips),
      };
    });
  };

  const handleAddAfshat = (preset: typeof AFSHAT_LIBRARY[number]) => {
    playSynthSound(preset.soundType, masterVolume * 0.8);
    const insertTime = Math.min(playhead, Math.max(0, project.duration - preset.duration));
    const newOverlay: AfshatOverlay = {
      id: `af-${Date.now()}`,
      presetId: preset.id,
      text: preset.overlayText,
      subtext: preset.subtext,
      soundType: preset.soundType,
      accentColor: preset.accentColor,
      start: Number(insertTime.toFixed(2)),
      duration: preset.duration,
      position: 'top',
    };
    const syncedAudio: AudioClip = {
      id: `aud-af-${Date.now()}`,
      title: lang === 'ar' ? preset.titleAr : preset.titleEn,
      soundType: preset.soundType,
      start: Number(insertTime.toFixed(2)),
      duration: preset.duration,
      volume: 0.85,
      peaks: [88, 96, 72, 54, 38, 22],
    };

    onUpdateProject((prev) => ({
      ...prev,
      afshatOverlays: [...prev.afshatOverlays, newOverlay],
      audioClips: [...prev.audioClips, syncedAudio],
    }));
    setSelectedKind('afshat');
    setSelectedId(newOverlay.id);
  };

  const handleAddAudioPreset = (preset: typeof AUDIO_LIBRARY[number]) => {
    playSynthSound(preset.soundType, masterVolume * 0.8);
    const clip: AudioClip = {
      id: `aud-${Date.now()}`,
      title: lang === 'ar' ? preset.titleAr : preset.titleEn,
      soundType: preset.soundType,
      start: Number(Math.min(playhead, Math.max(0, project.duration - 2)).toFixed(2)),
      duration: Math.min(preset.duration, project.duration),
      volume: 0.78,
      bpm: preset.bpm,
      peaks: preset.peaks,
    };
    onUpdateProject((prev) => ({
      ...prev,
      audioClips: [...prev.audioClips, clip],
    }));
    setSelectedKind('audio');
    setSelectedId(clip.id);
  };

  const handleAddCaption = () => {
    const cap: CaptionItem = {
      id: `cap-${Date.now()}`,
      text: lang === 'ar' ? 'عنوان سينمائي جديد قابل للتعديل' : 'New Editable Cinema Title',
      start: Number(Math.min(playhead, Math.max(0, project.duration - 3)).toFixed(2)),
      duration: 3.5,
      fontSize: 22,
      position: 'bottom',
    };
    onUpdateProject((prev) => ({
      ...prev,
      captions: [...prev.captions, cap],
    }));
    setSelectedKind('caption');
    setSelectedId(cap.id);
    setShowRightPanel(true);
  };

  const handleSplitAtTime = (cutTime: number) => {
    const target = project.videoClips.find(
      (c) => cutTime > c.start + 0.6 && cutTime < c.start + c.duration - 0.6
    );
    if (!target) return;
    const leftDur = Number((cutTime - target.start).toFixed(2));
    const rightDur = Number((target.duration - leftDur).toFixed(2));

    const leftPart: VideoClip = { ...target, duration: leftDur };
    const rightPart: VideoClip = {
      ...target,
      id: `clip-${Date.now()}`,
      title: `${target.title} (2)`,
      start: Number(cutTime.toFixed(2)),
      duration: rightDur,
    };

    onUpdateProject((prev) => {
      const idx = prev.videoClips.findIndex((c) => c.id === target.id);
      const next = [...prev.videoClips];
      next.splice(idx, 1, leftPart, rightPart);
      return { ...prev, videoClips: next };
    });
    setSelectedKind('video');
    setSelectedId(rightPart.id);
  };

  const handleDuplicateSelected = () => {
    if (selectedKind === 'video' && selectedVideoClip) {
      onUpdateProject((prev) => {
        const endPos = prev.videoClips.reduce((acc, c) => Math.max(acc, c.start + c.duration), 0);
        const dup: VideoClip = {
          ...selectedVideoClip,
          id: `clip-${Date.now()}`,
          title: `${selectedVideoClip.title} (Copy)`,
          start: endPos,
        };
        const nextClips = [...prev.videoClips, dup];
        return { ...prev, videoClips: nextClips, duration: recalcProjectDuration(nextClips) };
      });
    } else if (selectedKind === 'caption' && selectedCaption) {
      onUpdateProject((prev) => ({
        ...prev,
        captions: [
          ...prev.captions,
          { ...selectedCaption, id: `cap-${Date.now()}`, start: Math.min(prev.duration - 2, selectedCaption.start + 2) },
        ],
      }));
    }
  };

  const handleDeleteSelected = () => {
    if (!selectedId || !selectedKind) return;
    onUpdateProject((prev) => {
      if (selectedKind === 'video' && prev.videoClips.length > 1) {
        const remaining = prev.videoClips.filter((c) => c.id !== selectedId);
        // Pack clips cleanly without gaps
        let cursor = 0;
        const repacked = remaining.map((c) => {
          const item = { ...c, start: cursor };
          cursor += c.duration;
          return item;
        });
        return { ...prev, videoClips: repacked, duration: recalcProjectDuration(repacked) };
      }
      if (selectedKind === 'afshat') {
        return { ...prev, afshatOverlays: prev.afshatOverlays.filter((a) => a.id !== selectedId) };
      }
      if (selectedKind === 'caption') {
        return { ...prev, captions: prev.captions.filter((c) => c.id !== selectedId) };
      }
      if (selectedKind === 'audio') {
        return { ...prev, audioClips: prev.audioClips.filter((a) => a.id !== selectedId) };
      }
      return prev;
    });
    setSelectedId(null);
  };

  // Precision Audio-Video Beat Sync Algorithm
  const handleAutoBeatSync = () => {
    const bpm = project.syncBpm || 110;
    const beatInterval = Number(((60 / bpm) * 4).toFixed(2)); // 1 bar = 4 beats
    const markers: number[] = [];
    for (let tMark = 0; tMark <= project.duration; tMark += beatInterval) {
      markers.push(Number(tMark.toFixed(2)));
    }

    onUpdateProject((prev) => {
      let cursor = 0;
      const syncedClips = prev.videoClips.map((clip, i) => {
        const alignedDur = Math.max(beatInterval, Math.round(clip.duration / beatInterval) * beatInterval);
        const updated: VideoClip = {
          ...clip,
          start: Number(cursor.toFixed(2)),
          duration: Number(alignedDur.toFixed(2)),
          transition: i === 0 ? 'fade' : 'whip',
        };
        cursor += alignedDur;
        return updated;
      });
      return {
        ...prev,
        videoClips: syncedClips,
        beatMarkers: markers,
        duration: recalcProjectDuration(syncedClips),
      };
    });

    playSynthSound('chime', masterVolume * 0.6);
    setAiFeedback({
      type: 'ok',
      text:
        lang === 'ar'
          ? `تمت مزامنة ${project.videoClips.length} لقطات بدقة على إيقاع ${bpm} BPM (فاصل ${beatInterval} ثانية).`
          : `Aligned ${project.videoClips.length} video cuts precisely to ${bpm} BPM (${beatInterval}s bars).`,
    });
  };

  // Real Gemini AI Call 1: Auto-Edit Plan
  const handleRunAiAutoEdit = async () => {
    if (!aiBrief.trim()) return;
    setAiLoading('auto-edit');
    setAiFeedback(null);
    try {
      const res = await fetch('/api/ai/auto-edit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: aiBrief,
          style: aiStyle,
          language: lang,
          duration: project.duration,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI request failed');

      onUpdateProject((prev) => {
        const nextTransitions = Array.isArray(data.transitions) ? data.transitions : [];
        const updatedClips = prev.videoClips.map((c, idx) => ({
          ...c,
          transition: (nextTransitions[idx % nextTransitions.length] as TransitionType) || c.transition,
        }));

        const generatedCaptions: CaptionItem[] = Array.isArray(data.captions)
          ? data.captions.map((cap: { start: number; duration: number; text: string }, idx: number) => ({
              id: `ai-cap-${Date.now()}-${idx}`,
              text: cap.text,
              start: Math.max(0, Number(cap.start) || idx * 4),
              duration: Math.max(2, Number(cap.duration) || 3.5),
              fontSize: 22,
              position: 'bottom',
            }))
          : prev.captions;

        const generatedAfshat: AfshatOverlay[] = Array.isArray(data.afshatMarkers)
          ? data.afshatMarkers.map((mk: { time: number; id: string; label: string }, idx: number) => {
              const preset = AFSHAT_LIBRARY.find((a) => a.id === mk.id) || AFSHAT_LIBRARY[idx % AFSHAT_LIBRARY.length];
              return {
                id: `ai-af-${Date.now()}-${idx}`,
                presetId: preset.id,
                text: mk.label || preset.overlayText,
                subtext: preset.subtext,
                soundType: preset.soundType,
                accentColor: preset.accentColor,
                start: Math.max(0.5, Math.min(prev.duration - 2.5, Number(mk.time) || 4)),
                duration: preset.duration,
                position: 'top',
              };
            })
          : prev.afshatOverlays;

        const bpm = Number(data.pacingBpm) || 110;
        const step = Number(((60 / bpm) * 4).toFixed(2));
        const markers: number[] = [];
        for (let m = 0; m <= prev.duration; m += step) markers.push(Number(m.toFixed(2)));

        return {
          ...prev,
          colorGrade: data.colorGrade ? { ...prev.colorGrade, ...data.colorGrade } : prev.colorGrade,
          videoClips: updatedClips,
          captions: generatedCaptions,
          afshatOverlays: generatedAfshat,
          syncBpm: bpm,
          beatMarkers: markers,
        };
      });

      playSynthSound('chime', masterVolume * 0.5);
      setAiFeedback({ type: 'ok', text: data.summary || t.studio.aiPanel.applied });
    } catch (err) {
      setAiFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'AI Auto-Edit failed.',
      });
    } finally {
      setAiLoading(null);
    }
  };

  // Real Gemini AI Call 2: Smart Color Grading
  const handleRunAiColor = async () => {
    if (!aiMood.trim()) return;
    setAiLoading('color');
    setAiFeedback(null);
    try {
      const res = await fetch('/api/ai/color-grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mood: aiMood, language: lang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Color grading request failed');

      onUpdateProject((prev) => ({
        ...prev,
        colorGrade: {
          presetName: data.presetName || 'AI Grade',
          exposure: Number(data.exposure) || 0,
          contrast: Number(data.contrast) || 0,
          saturation: Number(data.saturation) || 0,
          warmth: Number(data.warmth) || 0,
          vignette: Number(data.vignette) || 0,
        },
      }));
      setAiFeedback({ type: 'ok', text: `${data.presetName}: ${data.rationale}` });
    } catch (err) {
      setAiFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Color grading failed.' });
    } finally {
      setAiLoading(null);
    }
  };

  // Real Gemini AI Call 3: Auto Captions
  const handleRunAiCaptions = async () => {
    if (!aiCaptionTopic.trim()) return;
    setAiLoading('captions');
    setAiFeedback(null);
    try {
      const res = await fetch('/api/ai/captions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: aiCaptionTopic, language: lang, duration: project.duration }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Captions request failed');

      if (Array.isArray(data.captions) && data.captions.length > 0) {
        onUpdateProject((prev) => ({
          ...prev,
          captions: data.captions.map((c: { start: number; duration: number; text: string }, idx: number) => ({
            id: `cap-ai-${Date.now()}-${idx}`,
            text: c.text,
            start: Number(c.start) || idx * 4,
            duration: Number(c.duration) || 3.5,
            fontSize: 22,
            position: 'bottom',
          })),
        }));
        setAiFeedback({ type: 'ok', text: t.studio.aiPanel.applied });
      }
    } catch (err) {
      setAiFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Captions failed.' });
    } finally {
      setAiLoading(null);
    }
  };

  // Timeline scrub interaction
  const handleTimelineScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const ratio = relX / rect.width;
    const newTime = Number((ratio * project.duration).toFixed(2));
    setPlayhead(newTime);
  };

  const updateColorSlider = (key: keyof Omit<ColorGradeSettings, 'presetName'>, value: number) => {
    onUpdateProject(
      (prev) => ({
        ...prev,
        colorGrade: { ...prev.colorGrade, [key]: value },
      }),
      false
    );
  };

  const updateSelectedClip = (patch: Partial<VideoClip>) => {
    if (!selectedVideoClip) return;
    onUpdateProject((prev) => {
      const updated = prev.videoClips.map((c) => (c.id === selectedVideoClip.id ? { ...c, ...patch } : c));
      let cursor = 0;
      const repacked = updated.map((c) => {
        const item = { ...c, start: Number(cursor.toFixed(2)) };
        cursor += c.duration;
        return item;
      });
      return { ...prev, videoClips: repacked, duration: recalcProjectDuration(repacked) };
    }, false);
  };

  const tabs: { id: LibraryTab; label: string; icon: React.ReactNode }[] = [
    { id: 'media', label: t.studio.tabs.media, icon: <Film className="w-4 h-4" /> },
    { id: 'templates', label: t.studio.tabs.templates, icon: <LayoutGrid className="w-4 h-4" /> },
    { id: 'afshat', label: t.studio.tabs.afshat, icon: <Smile className="w-4 h-4" /> },
    { id: 'effects', label: t.studio.tabs.effects, icon: <Wand2 className="w-4 h-4" /> },
    { id: 'audio', label: t.studio.tabs.audio, icon: <Music className="w-4 h-4" /> },
    { id: 'ai', label: t.studio.tabs.ai, icon: <Sparkles className="w-4 h-4" /> },
  ];

  const pxPerSecond = 44 * timelineZoom;
  const timelineWidth = Math.max(760, Math.round(project.duration * pxPerSecond));

  return (
    <div className="flex min-h-[calc(100vh-64px)] flex-col bg-[#EEF0F3] dark:bg-[#0B0D11] text-neutral-900 dark:text-neutral-100">
      {/* Hidden local multi-file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*,image/*"
        multiple
        onChange={handleImportFile}
        className="hidden"
      />

      {/* Top Studio Utility Toolbar */}
      <div className="border-b border-neutral-200 dark:border-white/8 bg-white dark:bg-[#11151C] px-3 sm:px-5 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Project Title & History */}
          <div className="flex items-center gap-2.5 min-w-0">
            <input
              type="text"
              value={project.name}
              onChange={(e) => onUpdateProject((prev) => ({ ...prev, name: e.target.value }), false)}
              placeholder={t.studio.projectPlaceholder}
              className="w-44 sm:w-64 rounded-lg border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#0B0D11] px-3 py-1.5 text-sm font-semibold text-neutral-950 dark:text-white focus:border-amber-500 focus:outline-none truncate"
            />
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onUndo}
                disabled={!canUndo}
                title={t.studio.undo}
                className="p-2 rounded-lg text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/8 disabled:opacity-35 cursor-pointer"
              >
                <Undo2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onRedo}
                disabled={!canRedo}
                title={t.studio.redo}
                className="p-2 rounded-lg text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/8 disabled:opacity-35 cursor-pointer"
              >
                <Redo2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Workspace Preset & Panel Customization */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="hidden lg:flex items-center gap-1 rounded-lg bg-neutral-100 dark:bg-[#0B0D11] p-1 border border-neutral-200 dark:border-white/8">
              {(['standard', 'color', 'audio', 'beginner'] as WorkspacePreset[]).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => applyWorkspacePreset(preset)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    workspacePreset === preset
                      ? 'bg-white dark:bg-[#1B222E] text-neutral-950 dark:text-amber-400 shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                  }`}
                >
                  {t.studio.presets[preset]}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowLeftPanel((v) => !v)}
              title="Toggle Library Panel"
              className={`p-2 rounded-lg border text-xs cursor-pointer ${
                showLeftPanel
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                  : 'border-neutral-200 dark:border-white/10 text-neutral-500'
              }`}
            >
              <PanelLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setShowRightPanel((v) => !v)}
              title="Toggle Inspector Panel"
              className={`p-2 rounded-lg border text-xs cursor-pointer ${
                showRightPanel
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                  : 'border-neutral-200 dark:border-white/10 text-neutral-500'
              }`}
            >
              <PanelRight className="w-4 h-4" />
            </button>

            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => onChangeLang(e.target.value as AppLang)}
              className="rounded-lg border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#0B0D11] px-2 py-1.5 text-xs font-medium text-neutral-800 dark:text-neutral-200 cursor-pointer"
            >
              <option value="ar">العربية</option>
              <option value="en">EN</option>
              <option value="fr">FR</option>
              <option value="es">ES</option>
            </select>

            <button
              type="button"
              onClick={onToggleTheme}
              className="p-2 rounded-lg border border-neutral-200 dark:border-white/10 text-neutral-600 dark:text-neutral-300 hover:border-amber-500/50 cursor-pointer"
              aria-label="Toggle Dark Mode"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={handleAutoBeatSync}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 dark:border-white/12 px-3 py-1.5 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:border-amber-500/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Music className="w-3.5 h-3.5 text-amber-500" />
              <span>{t.studio.aiSync}</span>
            </button>

            <button
              type="button"
              onClick={onSaveToCloud}
              disabled={isSavingCloud}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 dark:border-white/12 px-3 py-1.5 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:border-amber-500/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {isSavingCloud ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CloudUpload className="w-3.5 h-3.5 text-amber-500" />}
              <span>{t.studio.saveCloud}</span>
            </button>

            <div className="hidden md:block">
              <PWAInstallButton
                t={t}
                variant="subtle"
                labelOverride={lang === 'ar' ? 'تحميل للكمبيوتر والموبايل' : 'Get App'}
              />
            </div>

            <button
              type="button"
              onClick={() => onSetExportModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-neutral-950 hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.studio.export4k}</span>
            </button>
          </div>
        </div>

        {cloudToast && (
          <div className="mt-2 flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400">
            <Check className="w-3.5 h-3.5" />
            <span>{cloudToast}</span>
          </div>
        )}
      </div>

      {/* Middle 3-Pane Studio Area */}
      <div className="flex flex-1 flex-col lg:flex-row overflow-hidden border-b border-neutral-200 dark:border-white/8">
        {/* Left Resource Drawer */}
        {showLeftPanel && (
          <aside className="w-full lg:w-[340px] xl:w-[370px] shrink-0 border-b lg:border-b-0 lg:border-e border-neutral-200 dark:border-white/8 bg-white dark:bg-[#10141B] flex flex-col max-h-[420px] lg:max-h-[540px]">
            {/* Tab Strip */}
            <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-3 gap-1 border-b border-neutral-200 dark:border-white/8 p-2 bg-neutral-50 dark:bg-[#0D1016]">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-amber-500 text-neutral-950 font-semibold'
                      : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-white/6'
                  }`}
                >
                  {tab.icon}
                  <span className="truncate">{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Active Tab Body */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
              {/* MEDIA TAB: Multi-File Staging Import Bin + Built-in Stock */}
              {activeTab === 'media' && (
                <>
                  {/* Multi-File Dropzone */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingFiles(true);
                    }}
                    onDragLeave={() => setIsDraggingFiles(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingFiles(false);
                      if (e.dataTransfer.files?.length) {
                        stageFilesToBin(e.dataTransfer.files);
                      }
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
                    }}
                    className={`flex w-full flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed p-4 text-center transition-colors cursor-pointer ${
                      isDraggingFiles
                        ? 'border-amber-500 bg-amber-500/20'
                        : 'border-amber-500/50 bg-amber-500/8 hover:bg-amber-500/14'
                    }`}
                  >
                    <FolderPlus className="w-5 h-5 text-amber-500" />
                    <span className="text-xs font-bold text-neutral-900 dark:text-white">
                      {lang === 'ar'
                        ? 'استيراد صور وفيديوهات متعددة'
                        : 'Import Multiple Photos & Videos'}
                    </span>
                    <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      {lang === 'ar'
                        ? 'اسحب الملفات هنا أو اضغط للاختيار قبل وضعها في المونتاج'
                        : 'Drag & drop files or click to stage before adding to timeline'}
                    </span>
                  </div>

                  {/* Staged Imported Media Bin */}
                  <div className="rounded-xl border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#0D1016] p-3 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-neutral-900 dark:text-white">
                        {lang === 'ar'
                          ? `ملفاتي المستوردة (${importedBin.length})`
                          : `Imported Media Bin (${importedBin.length})`}
                      </span>
                      {importedBin.length > 1 && (
                        <button
                          type="button"
                          onClick={handleAddAllImportedToTimeline}
                          className="rounded-md bg-amber-500 px-2.5 py-1 text-[11px] font-semibold text-neutral-950 hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {lang === 'ar' ? 'إضافة الكل للمونتاج' : 'Add All to Timeline'}
                        </button>
                      )}
                    </div>

                    {importedBin.length === 0 ? (
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-relaxed">
                        {lang === 'ar'
                          ? 'الملفات التي تستوردها ستظهر هنا أولاً لتعاينها وتختار ما تريد إضافته إلى الخط الزمني بالأسفل.'
                          : 'Imported photos and videos appear here first so you can review and add them to the timeline below.'}
                      </p>
                    ) : (
                      <div className="space-y-2 max-h-48 overflow-y-auto pe-1">
                        {importedBin.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center gap-2.5 rounded-lg border border-neutral-200 dark:border-white/8 bg-white dark:bg-[#141923] p-2"
                          >
                            <div className="relative h-11 w-16 shrink-0 overflow-hidden rounded-md bg-neutral-900 flex items-center justify-center">
                              {item.mediaType === 'image' ? (
                                <img
                                  src={item.src}
                                  alt={item.title}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <video
                                  src={item.src}
                                  muted
                                  className="h-full w-full object-cover"
                                />
                              )}
                              <span className="absolute bottom-0.5 end-0.5 rounded bg-black/75 px-1 text-[9px] font-mono-tabular text-white">
                                {item.duration}s
                              </span>
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                                {item.title}
                              </p>
                              <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-neutral-500 dark:text-neutral-400">
                                {item.mediaType === 'video' ? (
                                  <Video className="w-3 h-3 text-amber-500" />
                                ) : (
                                  <ImageIcon className="w-3 h-3 text-sky-400" />
                                )}
                                <span>{item.mediaType === 'video' ? (lang === 'ar' ? 'فيديو' : 'Video') : lang === 'ar' ? 'صورة' : 'Image'}</span>
                                <span>·</span>
                                <span className="font-mono-tabular">{item.sizeLabel}</span>
                              </p>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleAddImportedToTimeline(item)}
                                title={lang === 'ar' ? 'إضافة إلى الخط الزمني' : 'Add to Timeline'}
                                className="inline-flex items-center gap-1 rounded-md bg-amber-500 px-2 py-1.5 text-[11px] font-semibold text-neutral-950 hover:bg-amber-400 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                                <span>{lang === 'ar' ? 'للمونتاج' : 'Add'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveImportedItem(item.id)}
                                title={lang === 'ar' ? 'إزالة من القائمة' : 'Remove'}
                                className="p-1.5 rounded-md text-neutral-400 hover:text-red-500 hover:bg-red-500/10 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <p className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 pt-1">
                    {lang === 'ar' ? 'لقطات سينمائية جاهزة (4K Stock)' : 'Ready 4K Stock Clips'}
                  </p>

                  <div className="grid grid-cols-2 gap-2.5">
                    {STOCK_MEDIA_LIBRARY.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleAddStockClip(item)}
                        className="group overflow-hidden rounded-xl border border-neutral-200 dark:border-white/8 bg-neutral-50 dark:bg-[#151A23] text-start hover:border-amber-500/60 transition-colors cursor-pointer"
                      >
                        <div className="relative aspect-video overflow-hidden bg-neutral-900">
                          <img
                            src={item.src}
                            alt={lang === 'ar' ? item.titleAr : item.titleEn}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-200"
                          />
                          <span className="font-mono-tabular absolute bottom-1.5 end-1.5 rounded bg-black/75 px-1.5 py-0.5 text-[10px] text-white">
                            {item.duration}s
                          </span>
                        </div>
                        <div className="p-2">
                          <p className="text-xs font-medium text-neutral-900 dark:text-neutral-100 truncate">
                            {lang === 'ar' ? item.titleAr : item.titleEn}
                          </p>
                          <p className="font-mono-tabular text-[10px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                            {item.resolution} · {item.fps}fps
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {/* TEMPLATES TAB */}
              {activeTab === 'templates' && (
                <div className="space-y-2.5">
                  {STUDIO_TEMPLATES.map((tpl) => (
                    <div
                      key={tpl.id}
                      className="flex items-center gap-3 rounded-xl border border-neutral-200 dark:border-white/8 bg-neutral-50 dark:bg-[#151A23] p-2.5"
                    >
                      <img
                        src={tpl.thumbnail}
                        alt={lang === 'ar' ? tpl.titleAr : tpl.titleEn}
                        referrerPolicy="no-referrer"
                        className="h-14 w-20 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                          {lang === 'ar' ? tpl.titleAr : tpl.titleEn}
                        </p>
                        <p className="font-mono-tabular text-[10px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                          {tpl.aspectRatio} · {tpl.fps}fps · {tpl.syncBpm} BPM
                        </p>
                        <button
                          type="button"
                          onClick={() => onApplyTemplate(tpl)}
                          className="mt-1.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                        >
                          {t.landing.applyTemplate}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* AFSHAT (ARABIC STINGERS & COMEDY OVERLAYS) TAB */}
              {activeTab === 'afshat' && (
                <div className="space-y-2.5">
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {lang === 'ar'
                      ? 'اضغط على أي أفشة لإضافتها بالصوت والحركة مباشرة عند مؤشر التشغيل.'
                      : 'Click any kinetic stinger to insert both its overlay (V2) and synced SFX (A1).'}
                  </p>
                  {AFSHAT_LIBRARY.map((af) => (
                    <div
                      key={af.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 dark:border-white/8 bg-neutral-50 dark:bg-[#151A23] p-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-neutral-950 dark:text-white">
                          {lang === 'ar' ? af.titleAr : af.titleEn}
                        </p>
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5 truncate">
                          {af.subtext} · {af.duration}s
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => playSynthSound(af.soundType, masterVolume)}
                          className="rounded-lg border border-neutral-300 dark:border-white/12 p-2 text-neutral-700 dark:text-neutral-200 hover:border-amber-500 cursor-pointer"
                          title="Preview Sound"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddAfshat(af)}
                          className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-neutral-950 hover:bg-amber-400 cursor-pointer"
                        >
                          {lang === 'ar' ? 'إضافة' : 'Add'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* EFFECTS & LUTS TAB */}
              {activeTab === 'effects' && (
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 mb-2">
                      {lang === 'ar' ? 'قوالب التلوين السينمائي (Cinema LUTs)' : 'Cinema Color LUTs'}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {COLOR_LUTS.map((lut) => {
                        const isActive = project.colorGrade.presetName === lut.settings.presetName;
                        return (
                          <button
                            key={lut.id}
                            type="button"
                            onClick={() =>
                              onUpdateProject((prev) => ({ ...prev, colorGrade: { ...lut.settings } }))
                            }
                            className={`rounded-xl border p-2.5 text-start transition-colors cursor-pointer ${
                              isActive
                                ? 'border-amber-500 bg-amber-500/12'
                                : 'border-neutral-200 dark:border-white/8 bg-neutral-50 dark:bg-[#151A23] hover:border-amber-500/40'
                            }`}
                          >
                            <p className="text-xs font-semibold text-neutral-900 dark:text-white">
                              {lang === 'ar' ? lut.nameAr : lut.nameEn}
                            </p>
                            <p className="font-mono-tabular text-[10px] text-neutral-500 dark:text-neutral-400 mt-1">
                              C:{lut.settings.contrast} · S:{lut.settings.saturation} · W:{lut.settings.warmth}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 mb-2">
                      {lang === 'ar' ? 'الانتقالات البصرية (Transitions)' : 'Clip Transitions'}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {TRANSITION_OPTIONS.map((tr) => (
                        <button
                          key={tr.id}
                          type="button"
                          onClick={() => {
                            if (selectedVideoClip) {
                              updateSelectedClip({ transition: tr.id });
                            } else {
                              onUpdateProject((prev) => ({
                                ...prev,
                                videoClips: prev.videoClips.map((c) => ({ ...c, transition: tr.id })),
                              }));
                            }
                          }}
                          className="rounded-lg border border-neutral-200 dark:border-white/8 bg-neutral-50 dark:bg-[#151A23] px-3 py-2 text-start text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:border-amber-500/60 cursor-pointer"
                        >
                          {lang === 'ar' ? tr.labelAr : tr.labelEn}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* AUDIO & SFX TAB */}
              {activeTab === 'audio' && (
                <div className="space-y-2.5">
                  {AUDIO_LIBRARY.map((sfx) => (
                    <div
                      key={sfx.id}
                      className="rounded-xl border border-neutral-200 dark:border-white/8 bg-neutral-50 dark:bg-[#151A23] p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                            {lang === 'ar' ? sfx.titleAr : sfx.titleEn}
                          </p>
                          <p className="font-mono-tabular text-[10px] text-neutral-500 dark:text-neutral-400">
                            {sfx.duration}s · {sfx.bpm} BPM
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => playSynthSound(sfx.soundType, masterVolume)}
                            className="rounded-lg border border-neutral-300 dark:border-white/12 p-1.5 text-neutral-700 dark:text-neutral-200 hover:border-amber-500 cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAddAudioPreset(sfx)}
                            className="rounded-lg bg-amber-500 px-2.5 py-1.5 text-xs font-semibold text-neutral-950 hover:bg-amber-400 cursor-pointer"
                          >
                            + A1
                          </button>
                        </div>
                      </div>
                      {/* Waveform visual */}
                      <div className="mt-2.5 flex h-5 items-end gap-0.5">
                        {sfx.peaks.map((pk, idx) => (
                          <span
                            key={idx}
                            className="flex-1 rounded-xs bg-amber-500/60"
                            style={{ height: `${Math.max(18, pk)}%` }}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* AI ASSIST TAB (Real Gemini API) */}
              {activeTab === 'ai' && (
                <div className="space-y-4">
                  {aiFeedback && (
                    <div
                      className={`rounded-xl border p-3 text-xs leading-relaxed flex items-start gap-2 ${
                        aiFeedback.type === 'ok'
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                          : 'border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300'
                      }`}
                    >
                      {aiFeedback.type === 'ok' ? (
                        <Check className="w-4 h-4 shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      )}
                      <span>{aiFeedback.text}</span>
                    </div>
                  )}

                  {/* AI Auto-Edit */}
                  <div className="rounded-xl border border-neutral-200 dark:border-white/8 bg-neutral-50 dark:bg-[#151A23] p-3.5 space-y-2.5">
                    <p className="text-xs font-bold text-neutral-950 dark:text-white">
                      {t.studio.aiPanel.autoEditTitle}
                    </p>
                    <textarea
                      rows={2}
                      value={aiBrief}
                      onChange={(e) => setAiBrief(e.target.value)}
                      placeholder={t.studio.aiPanel.autoEditHint}
                      className="w-full rounded-lg border border-neutral-300 dark:border-white/12 bg-white dark:bg-[#0B0D11] p-2.5 text-xs text-neutral-900 dark:text-white focus:border-amber-500 focus:outline-none"
                    />
                    <div className="flex items-center gap-2">
                      <select
                        value={aiStyle}
                        onChange={(e) => setAiStyle(e.target.value)}
                        className="rounded-lg border border-neutral-300 dark:border-white/12 bg-white dark:bg-[#0B0D11] px-2.5 py-2 text-xs text-neutral-800 dark:text-neutral-200"
                      >
                        <option value="cinematic">Cinema</option>
                        <option value="fast-reels">Fast Reels</option>
                        <option value="comedy-youtube">Comedy / Afshat</option>
                        <option value="documentary">Documentary</option>
                      </select>
                      <button
                        type="button"
                        disabled={aiLoading !== null || !aiBrief.trim()}
                        onClick={handleRunAiAutoEdit}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-xs font-semibold text-neutral-950 hover:bg-amber-400 disabled:opacity-45 cursor-pointer"
                      >
                        {aiLoading === 'auto-edit' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                        <span>{aiLoading === 'auto-edit' ? t.studio.aiPanel.working : t.studio.aiPanel.autoEditBtn}</span>
                      </button>
                    </div>
                  </div>

                  {/* AI Color Grade */}
                  <div className="rounded-xl border border-neutral-200 dark:border-white/8 bg-neutral-50 dark:bg-[#151A23] p-3.5 space-y-2.5">
                    <p className="text-xs font-bold text-neutral-950 dark:text-white">
                      {t.studio.aiPanel.colorMoodTitle}
                    </p>
                    <input
                      type="text"
                      value={aiMood}
                      onChange={(e) => setAiMood(e.target.value)}
                      placeholder={t.studio.aiPanel.colorMoodHint}
                      className="w-full rounded-lg border border-neutral-300 dark:border-white/12 bg-white dark:bg-[#0B0D11] px-2.5 py-2 text-xs text-neutral-900 dark:text-white focus:border-amber-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={aiLoading !== null || !aiMood.trim()}
                      onClick={handleRunAiColor}
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-500/60 py-2 text-xs font-semibold text-amber-600 dark:text-amber-400 hover:bg-amber-500 hover:text-neutral-950 disabled:opacity-45 transition-colors cursor-pointer"
                    >
                      {aiLoading === 'color' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>{t.studio.aiPanel.colorMoodBtn}</span>
                    </button>
                  </div>

                  {/* AI Timed Captions */}
                  <div className="rounded-xl border border-neutral-200 dark:border-white/8 bg-neutral-50 dark:bg-[#151A23] p-3.5 space-y-2.5">
                    <p className="text-xs font-bold text-neutral-950 dark:text-white">
                      {t.studio.aiPanel.captionsTitle}
                    </p>
                    <input
                      type="text"
                      value={aiCaptionTopic}
                      onChange={(e) => setAiCaptionTopic(e.target.value)}
                      placeholder={t.studio.aiPanel.captionsHint}
                      className="w-full rounded-lg border border-neutral-300 dark:border-white/12 bg-white dark:bg-[#0B0D11] px-2.5 py-2 text-xs text-neutral-900 dark:text-white focus:border-amber-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={aiLoading !== null || !aiCaptionTopic.trim()}
                      onClick={handleRunAiCaptions}
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-neutral-300 dark:border-white/15 py-2 text-xs font-semibold text-neutral-800 dark:text-neutral-100 hover:border-amber-500 disabled:opacity-45 transition-colors cursor-pointer"
                    >
                      {aiLoading === 'captions' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>{t.studio.aiPanel.captionsBtn}</span>
                    </button>
                  </div>

                  {/* Audio Beat Sync */}
                  <div className="rounded-xl border border-neutral-200 dark:border-white/8 bg-neutral-50 dark:bg-[#151A23] p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-neutral-950 dark:text-white">
                        {t.studio.aiPanel.beatSyncTitle}
                      </span>
                      <span className="font-mono-tabular text-amber-500">{project.syncBpm} BPM</span>
                    </div>
                    <input
                      type="range"
                      min={80}
                      max={140}
                      value={project.syncBpm}
                      onChange={(e) =>
                        onUpdateProject((prev) => ({ ...prev, syncBpm: Number(e.target.value) }), false)
                      }
                      className="studio-slider w-full"
                    />
                    <button
                      type="button"
                      onClick={handleAutoBeatSync}
                      className="w-full rounded-lg bg-neutral-900 dark:bg-white py-2 text-xs font-semibold text-white dark:text-neutral-950 hover:opacity-90 cursor-pointer"
                    >
                      {t.studio.aiPanel.beatSyncBtn}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </aside>
        )}

        {/* Center Program Monitor Canvas */}
        <main className="flex-1 flex flex-col justify-between bg-[#E3E6EC] dark:bg-[#080A0E] p-3 sm:p-4 min-w-0">
          {/* Monitor Header Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 text-xs">
            <div className="flex items-center gap-1.5">
              {(['16:9', '9:16', '1:1', '2.39:1'] as AspectRatio[]).map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => onUpdateProject((prev) => ({ ...prev, aspectRatio: ratio }))}
                  className={`font-mono-tabular rounded-md px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    project.aspectRatio === ratio
                      ? 'bg-amber-500 text-neutral-950 font-semibold'
                      : 'bg-white/70 dark:bg-white/6 text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                  }`}
                >
                  {ratio}
                </button>
              ))}
            </div>

            <div className="font-mono-tabular text-[11px] text-neutral-600 dark:text-neutral-400">
              {project.resolution} · {project.fps} FPS · {project.colorGrade.presetName}
            </div>
          </div>

          {/* Canvas Preview Viewport */}
          <div className="flex flex-1 items-center justify-center overflow-hidden py-2">
            <div className="relative flex items-center justify-center rounded-xl overflow-hidden border border-neutral-300 dark:border-white/10 bg-black shadow-xl max-h-[380px] w-full">
              <canvas
                ref={canvasRef}
                className="max-h-[376px] max-w-full w-auto h-auto object-contain block"
              />
            </div>
          </div>

          {/* Transport Controls Bar */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 dark:border-white/8 bg-white dark:bg-[#11151C] px-4 py-2.5">
            <div className="font-mono-tabular text-xs sm:text-sm font-semibold text-amber-600 dark:text-amber-400">
              {formatTimecode(playhead, project.fps)}{' '}
              <span className="text-neutral-400 dark:text-neutral-500">
                / {formatTimecode(project.duration, project.fps)}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPlayhead(0)}
                className="p-2 rounded-lg text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/8 cursor-pointer"
                title="Jump to start"
              >
                <SkipBack className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-500 text-neutral-950 hover:bg-amber-400 transition-colors cursor-pointer"
                title={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
              </button>
              <button
                type="button"
                onClick={() => setPlayhead((p) => Math.min(project.duration, Number((p + 1).toFixed(2))))}
                className="p-2 rounded-lg text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/8 cursor-pointer"
                title="Forward 1s"
              >
                <SkipForward className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <select
                value={playbackRate}
                onChange={(e) => setPlaybackRate(Number(e.target.value))}
                className="font-mono-tabular rounded-md border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#0B0D11] px-2 py-1 text-xs text-neutral-800 dark:text-neutral-200"
              >
                <option value={0.5}>0.5×</option>
                <option value={1}>1.0×</option>
                <option value={1.5}>1.5×</option>
                <option value={2}>2.0×</option>
              </select>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAudioMuted((m) => !m)}
                  className="p-1.5 text-neutral-600 dark:text-neutral-300 hover:text-amber-500 cursor-pointer"
                  aria-label="Mute"
                >
                  {audioMuted ? <VolumeX className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={audioMuted ? 0 : masterVolume}
                  onChange={(e) => {
                    setAudioMuted(false);
                    setMasterVolume(Number(e.target.value));
                  }}
                  className="studio-slider w-16 sm:w-20"
                />
              </div>
            </div>
          </div>
        </main>

        {/* Right Scene & Color Grading Inspector */}
        {showRightPanel && (
          <aside className="w-full lg:w-[300px] xl:w-[320px] shrink-0 border-t lg:border-t-0 lg:border-s border-neutral-200 dark:border-white/8 bg-white dark:bg-[#10141B] p-4 overflow-y-auto max-h-[380px] lg:max-h-[540px] space-y-5">
            <div className="flex items-center justify-between border-b border-neutral-200 dark:border-white/8 pb-3">
              <span className="flex items-center gap-2 text-xs font-bold text-neutral-950 dark:text-white">
                <Sliders className="w-4 h-4 text-amber-500" />
                {t.studio.inspector.title}
              </span>
            </div>

            {/* Selected Clip / Caption Controls */}
            {selectedVideoClip && (
              <div className="space-y-3 border-b border-neutral-200 dark:border-white/8 pb-4">
                <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 truncate">
                  {t.studio.inspector.clipSettings} · {selectedVideoClip.title}
                </p>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-neutral-500 dark:text-neutral-400">{t.studio.inspector.duration}</span>
                    <span className="font-mono-tabular">{selectedVideoClip.duration}s</span>
                  </div>
                  <input
                    type="range"
                    min={1.5}
                    max={14}
                    step={0.5}
                    value={selectedVideoClip.duration}
                    onChange={(e) => updateSelectedClip({ duration: Number(e.target.value) })}
                    className="studio-slider w-full"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-neutral-500 dark:text-neutral-400">{t.studio.inspector.scale}</span>
                    <span className="font-mono-tabular">{Math.round(selectedVideoClip.scale * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={1.4}
                    step={0.02}
                    value={selectedVideoClip.scale}
                    onChange={(e) => updateSelectedClip({ scale: Number(e.target.value) })}
                    className="studio-slider w-full"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-neutral-500 dark:text-neutral-400">{t.studio.inspector.opacity}</span>
                    <span className="font-mono-tabular">{Math.round(selectedVideoClip.opacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.2}
                    max={1}
                    step={0.05}
                    value={selectedVideoClip.opacity}
                    onChange={(e) => updateSelectedClip({ opacity: Number(e.target.value) })}
                    className="studio-slider w-full"
                  />
                </div>

                <div>
                  <label className="block text-xs text-neutral-500 dark:text-neutral-400 mb-1">
                    {t.studio.inspector.transition}
                  </label>
                  <select
                    value={selectedVideoClip.transition}
                    onChange={(e) => updateSelectedClip({ transition: e.target.value as TransitionType })}
                    className="w-full rounded-lg border border-neutral-300 dark:border-white/12 bg-neutral-50 dark:bg-[#0B0D11] px-2.5 py-1.5 text-xs text-neutral-900 dark:text-white"
                  >
                    {TRANSITION_OPTIONS.map((tr) => (
                      <option key={tr.id} value={tr.id}>
                        {lang === 'ar' ? tr.labelAr : tr.labelEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {selectedCaption && (
              <div className="space-y-3 border-b border-neutral-200 dark:border-white/8 pb-4">
                <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                  {t.studio.inspector.captionText}
                </p>
                <textarea
                  rows={2}
                  value={selectedCaption.text}
                  onChange={(e) =>
                    onUpdateProject(
                      (prev) => ({
                        ...prev,
                        captions: prev.captions.map((c) =>
                          c.id === selectedCaption.id ? { ...c, text: e.target.value } : c
                        ),
                      }),
                      false
                    )
                  }
                  className="w-full rounded-lg border border-neutral-300 dark:border-white/12 bg-neutral-50 dark:bg-[#0B0D11] p-2 text-xs text-neutral-900 dark:text-white"
                />
                <div className="flex gap-1.5">
                  {(['top', 'center', 'bottom'] as const).map((pos) => (
                    <button
                      key={pos}
                      type="button"
                      onClick={() =>
                        onUpdateProject((prev) => ({
                          ...prev,
                          captions: prev.captions.map((c) =>
                            c.id === selectedCaption.id ? { ...c, position: pos } : c
                          ),
                        }))
                      }
                      className={`flex-1 rounded-md py-1 text-[11px] font-medium cursor-pointer ${
                        selectedCaption.position === pos
                          ? 'bg-amber-500 text-neutral-950'
                          : 'border border-neutral-300 dark:border-white/10 text-neutral-500'
                      }`}
                    >
                      {pos}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {selectedAfshat && (
              <div className="space-y-2.5 border-b border-neutral-200 dark:border-white/8 pb-4">
                <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                  {selectedAfshat.text}
                </p>
                <input
                  type="text"
                  value={selectedAfshat.text}
                  onChange={(e) =>
                    onUpdateProject(
                      (prev) => ({
                        ...prev,
                        afshatOverlays: prev.afshatOverlays.map((a) =>
                          a.id === selectedAfshat.id ? { ...a, text: e.target.value } : a
                        ),
                      }),
                      false
                    )
                  }
                  className="w-full rounded-lg border border-neutral-300 dark:border-white/12 bg-neutral-50 dark:bg-[#0B0D11] px-2.5 py-1.5 text-xs text-neutral-900 dark:text-white"
                />
              </div>
            )}

            {!selectedVideoClip && !selectedCaption && !selectedAfshat && (
              <p className="text-xs text-neutral-500 dark:text-neutral-400 border-b border-neutral-200 dark:border-white/8 pb-4">
                {t.studio.inspector.noSelection}
              </p>
            )}

            {/* Color Grading Sliders */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-neutral-900 dark:text-white">
                  {t.studio.inspector.colorGrading}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateProject((prev) => ({
                      ...prev,
                      colorGrade: { ...COLOR_LUTS[5].settings },
                    }))
                  }
                  className="inline-flex items-center gap-1 text-[11px] text-neutral-500 hover:text-amber-500 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{t.studio.inspector.resetColor}</span>
                </button>
              </div>

              {(
                [
                  { key: 'exposure', label: t.studio.inspector.exposure, min: -40, max: 40 },
                  { key: 'contrast', label: t.studio.inspector.contrast, min: -30, max: 50 },
                  { key: 'saturation', label: t.studio.inspector.saturation, min: -50, max: 50 },
                  { key: 'warmth', label: t.studio.inspector.warmth, min: -35, max: 45 },
                  { key: 'vignette', label: t.studio.inspector.vignette, min: 0, max: 70 },
                ] as const
              ).map((slider) => (
                <div key={slider.key}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-neutral-600 dark:text-neutral-400">{slider.label}</span>
                    <span className="font-mono-tabular text-neutral-900 dark:text-neutral-200">
                      {project.colorGrade[slider.key]}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={slider.min}
                    max={slider.max}
                    value={project.colorGrade[slider.key]}
                    onChange={(e) => updateColorSlider(slider.key, Number(e.target.value))}
                    className="studio-slider w-full"
                  />
                </div>
              ))}
            </div>
          </aside>
        )}
      </div>

      {/* Bottom Interactive Multi-Track Timeline */}
      <section className="bg-white dark:bg-[#0D1016] flex flex-col">
        {/* Timeline Tool Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 dark:border-white/8 px-4 py-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setToolMode('select')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                toolMode === 'select'
                  ? 'bg-amber-500 text-neutral-950 font-semibold'
                  : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/6'
              }`}
            >
              <MousePointer2 className="w-3.5 h-3.5" />
              <span>{t.studio.tools.select}</span>
            </button>

            <button
              type="button"
              onClick={() => setToolMode('razor')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                toolMode === 'razor'
                  ? 'bg-amber-500 text-neutral-950 font-semibold'
                  : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/6'
              }`}
            >
              <Scissors className="w-3.5 h-3.5" />
              <span>{t.studio.tools.razor}</span>
            </button>

            <button
              type="button"
              onClick={() => handleSplitAtTime(playhead)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 dark:border-white/10 px-2.5 py-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:border-amber-500/60 cursor-pointer"
            >
              <Scissors className="w-3.5 h-3.5 text-amber-500" />
              <span>{t.studio.tools.splitAtHead}</span>
            </button>

            <button
              type="button"
              onClick={handleAddCaption}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 dark:border-white/10 px-2.5 py-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:border-amber-500/60 cursor-pointer"
            >
              <TypeIcon className="w-3.5 h-3.5 text-amber-500" />
              <span>{t.studio.tools.text}</span>
            </button>

            <button
              type="button"
              onClick={handleDuplicateSelected}
              disabled={!selectedId}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 dark:border-white/10 px-2.5 py-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:border-amber-500/60 disabled:opacity-35 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.studio.tools.duplicate}</span>
            </button>

            <button
              type="button"
              onClick={handleDeleteSelected}
              disabled={!selectedId}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 dark:border-white/10 px-2.5 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 disabled:opacity-35 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.studio.tools.deleteClip}</span>
            </button>
          </div>

          {/* Timeline Zoom Controls */}
          <div className="flex items-center gap-2 text-xs text-neutral-500">
            <button
              type="button"
              onClick={() => setTimelineZoom((z) => Math.max(0.6, Number((z - 0.2).toFixed(1))))}
              className="p-1.5 rounded hover:bg-neutral-100 dark:hover:bg-white/8 cursor-pointer"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="font-mono-tabular w-10 text-center">{Math.round(timelineZoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setTimelineZoom((z) => Math.min(2.2, Number((z + 0.2).toFixed(1))))}
              className="p-1.5 rounded hover:bg-neutral-100 dark:hover:bg-white/8 cursor-pointer"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Multi-Track Lanes (Force LTR direction internally for standard horizontal timecode axis) */}
        <div className="flex overflow-hidden" dir="ltr">
          {/* Track Headers */}
          <div className="w-32 sm:w-40 shrink-0 border-r border-neutral-200 dark:border-white/8 bg-neutral-50 dark:bg-[#11151C] text-[11px] font-medium">
            <div className="h-8 border-b border-neutral-200 dark:border-white/8 px-3 flex items-center justify-between text-neutral-500">
              <span className="font-mono-tabular">TC</span>
              <span className="font-mono-tabular text-amber-500">{project.syncBpm} BPM</span>
            </div>
            <div className="h-14 border-b border-neutral-200 dark:border-white/8 px-3 flex items-center text-neutral-800 dark:text-neutral-200 truncate">
              {t.studio.tracks.v1}
            </div>
            <div className="h-10 border-b border-neutral-200 dark:border-white/8 px-3 flex items-center text-neutral-600 dark:text-neutral-400 truncate">
              {t.studio.tracks.v2}
            </div>
            <div className="h-10 border-b border-neutral-200 dark:border-white/8 px-3 flex items-center text-neutral-600 dark:text-neutral-400 truncate">
              {t.studio.tracks.t1}
            </div>
            <div className="h-12 px-3 flex items-center justify-between text-neutral-600 dark:text-neutral-400">
              <span className="truncate">{t.studio.tracks.a1}</span>
              <button
                type="button"
                onClick={() => setAudioMuted((m) => !m)}
                className="p-1 hover:text-amber-500 cursor-pointer"
              >
                {audioMuted ? <VolumeX className="w-3.5 h-3.5 text-red-500" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Scrollable Timeline Canvas */}
          <div ref={timelineScrollRef} className="flex-1 overflow-x-auto relative select-none">
            <div className="relative" style={{ width: `${timelineWidth}px` }}>
              {/* Playhead Vertical Needle */}
              <div
                className="pointer-events-none absolute top-0 bottom-0 z-30 w-0.5 bg-amber-500"
                style={{ left: `${(playhead / project.duration) * 100}%` }}
              >
                <div className="absolute -top-0.5 -left-1.5 h-3 w-3.5 bg-amber-500 rounded-b-sm" />
              </div>

              {/* Timecode Ruler + Beat Sync Markers */}
              <div
                onClick={handleTimelineScrub}
                className="relative h-8 border-b border-neutral-200 dark:border-white/8 bg-neutral-100/70 dark:bg-[#131822] cursor-pointer"
              >
                {Array.from({ length: Math.ceil(project.duration / 2) + 1 }).map((_, idx) => {
                  const sec = idx * 2;
                  const pct = (sec / project.duration) * 100;
                  if (pct > 100) return null;
                  return (
                    <div
                      key={sec}
                      className="absolute top-0 bottom-0 border-l border-neutral-300 dark:border-white/10 pl-1 pt-1 font-mono-tabular text-[10px] text-neutral-500"
                      style={{ left: `${pct}%` }}
                    >
                      00:{String(sec).padStart(2, '0')}
                    </div>
                  );
                })}
                {/* Beat Markers */}
                {project.beatMarkers.map((bm, i) => (
                  <div
                    key={i}
                    title={`Beat ${bm}s`}
                    className="absolute bottom-1 h-2 w-2 -translate-x-1/2 rotate-45 bg-amber-500/75"
                    style={{ left: `${(bm / project.duration) * 100}%` }}
                  />
                ))}
              </div>

              {/* Track V1: Video Clips */}
              <div className="relative h-14 border-b border-neutral-200 dark:border-white/8 bg-neutral-50/50 dark:bg-[#0E1219]">
                {project.videoClips.map((clip) => {
                  const leftPct = (clip.start / project.duration) * 100;
                  const widthPct = (clip.duration / project.duration) * 100;
                  const isSel = selectedKind === 'video' && selectedId === clip.id;
                  return (
                    <div
                      key={clip.id}
                      onClick={(e) => {
                        if (toolMode === 'razor') {
                          const rect = e.currentTarget.getBoundingClientRect();
                          const clickRatio = (e.clientX - rect.left) / rect.width;
                          const cutAt = clip.start + clickRatio * clip.duration;
                          handleSplitAtTime(cutAt);
                          return;
                        }
                        setSelectedKind('video');
                        setSelectedId(clip.id);
                      }}
                      style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                      className={`absolute top-1.5 bottom-1.5 rounded-lg overflow-hidden border transition-colors ${
                        toolMode === 'razor' ? 'cursor-crosshair' : 'cursor-pointer'
                      } ${
                        isSel
                          ? 'border-amber-500 ring-1 ring-amber-500'
                          : 'border-neutral-300 dark:border-white/15 hover:border-amber-500/60'
                      }`}
                    >
                      {clip.mediaType === 'image' && (
                        <img
                          src={clip.src}
                          alt={clip.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover opacity-55"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-black/55 px-2.5 py-1 flex flex-col justify-between">
                        <span className="text-[11px] font-semibold text-white truncate">
                          {clip.title}
                        </span>
                        <span className="font-mono-tabular text-[10px] text-amber-300">
                          {clip.duration}s · {clip.transition}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Track V2: Afshat & Visual Stingers */}
              <div className="relative h-10 border-b border-neutral-200 dark:border-white/8 bg-neutral-50/30 dark:bg-[#0B0E14]">
                {project.afshatOverlays.map((af) => {
                  const leftPct = (af.start / project.duration) * 100;
                  const widthPct = Math.max(4, (af.duration / project.duration) * 100);
                  const isSel = selectedKind === 'afshat' && selectedId === af.id;
                  return (
                    <button
                      key={af.id}
                      type="button"
                      onClick={() => {
                        setSelectedKind('afshat');
                        setSelectedId(af.id);
                        setPlayhead(af.start + 0.2);
                      }}
                      style={{ left: `${leftPct}%`, width: `${widthPct}%`, borderColor: af.accentColor }}
                      className={`absolute top-1.5 bottom-1.5 rounded-md border px-2 text-start text-[11px] font-semibold truncate cursor-pointer ${
                        isSel
                          ? 'bg-amber-500/30 text-neutral-950 dark:text-white'
                          : 'bg-amber-500/15 text-neutral-900 dark:text-amber-200'
                      }`}
                    >
                      {af.text}
                    </button>
                  );
                })}
              </div>

              {/* Track T1: Captions / Subtitles */}
              <div className="relative h-10 border-b border-neutral-200 dark:border-white/8 bg-neutral-50/20 dark:bg-[#0D1017]">
                {project.captions.map((cap) => {
                  const leftPct = (cap.start / project.duration) * 100;
                  const widthPct = Math.max(5, (cap.duration / project.duration) * 100);
                  const isSel = selectedKind === 'caption' && selectedId === cap.id;
                  return (
                    <button
                      key={cap.id}
                      type="button"
                      onClick={() => {
                        setSelectedKind('caption');
                        setSelectedId(cap.id);
                        setPlayhead(cap.start + 0.3);
                      }}
                      style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                      className={`absolute top-1.5 bottom-1.5 rounded-md border px-2 text-start text-[11px] truncate cursor-pointer ${
                        isSel
                          ? 'border-sky-400 bg-sky-500/25 text-neutral-950 dark:text-white font-semibold'
                          : 'border-sky-500/40 bg-sky-500/12 text-neutral-800 dark:text-sky-200'
                      }`}
                    >
                      {cap.text}
                    </button>
                  );
                })}
              </div>

              {/* Track A1: Audio & SFX Waveforms */}
              <div className="relative h-12 bg-neutral-100/50 dark:bg-[#090C11]">
                {project.audioClips.map((ac) => {
                  const leftPct = (ac.start / project.duration) * 100;
                  const widthPct = Math.max(4, (ac.duration / project.duration) * 100);
                  const isSel = selectedKind === 'audio' && selectedId === ac.id;
                  return (
                    <button
                      key={ac.id}
                      type="button"
                      onClick={() => {
                        setSelectedKind('audio');
                        setSelectedId(ac.id);
                        playSynthSound(ac.soundType, ac.volume * masterVolume);
                      }}
                      style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                      className={`absolute top-1.5 bottom-1.5 rounded-md border px-2 overflow-hidden flex flex-col justify-between cursor-pointer ${
                        isSel
                          ? 'border-emerald-400 bg-emerald-500/25'
                          : 'border-emerald-500/35 bg-emerald-500/12'
                      }`}
                    >
                      <span className="text-[10px] font-medium text-neutral-900 dark:text-emerald-200 truncate w-full text-start">
                        {ac.title}
                      </span>
                      <div className="flex h-3.5 w-full items-end gap-0.5">
                        {ac.peaks.map((pk, idx) => (
                          <span
                            key={idx}
                            className="flex-1 bg-emerald-500/70 rounded-xs"
                            style={{ height: `${Math.max(20, pk)}%` }}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4K Export Modal */}
      <ExportModal
        isOpen={exportModalOpen}
        onClose={() => onSetExportModalOpen(false)}
        t={t}
        project={project}
        canvasRef={canvasRef}
      />
    </div>
  );
};
