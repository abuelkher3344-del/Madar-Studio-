export type AppLang = 'ar' | 'en' | 'fr' | 'es';
export type AppView = 'landing' | 'studio' | 'tutorials' | 'cloud' | 'support';
export type WorkspacePreset = 'standard' | 'color' | 'audio' | 'beginner';
export type AspectRatio = '16:9' | '9:16' | '1:1' | '2.39:1';
export type TransitionType = 'none' | 'dissolve' | 'whip' | 'zoom' | 'glitch' | 'fade' | 'burn';
export type ToolMode = 'select' | 'razor' | 'trim' | 'text';

export interface ColorGradeSettings {
  presetName: string;
  exposure: number;    // -40..40
  contrast: number;    // -30..50
  saturation: number;  // -50..50
  warmth: number;      // -35..45
  vignette: number;    // 0..70
}

export interface VideoClip {
  id: string;
  title: string;
  src: string;
  mediaType: 'image' | 'video';
  start: number;       // seconds on timeline
  duration: number;    // seconds
  transition: TransitionType;
  scale: number;       // 1..1.4
  opacity: number;     // 0..1
  speed: number;       // 0.5..2
  muted?: boolean;
}

export interface AfshatOverlay {
  id: string;
  presetId: string;
  text: string;
  subtext: string;
  soundType: SfxType;
  accentColor: string;
  start: number;
  duration: number;
  position: 'top' | 'center' | 'bottom';
}

export interface CaptionItem {
  id: string;
  text: string;
  start: number;
  duration: number;
  fontSize: number;
  position: 'bottom' | 'center' | 'top';
}

export type SfxType =
  | 'whoosh'
  | 'boom'
  | 'drumroll'
  | 'scratch'
  | 'pop'
  | 'riser'
  | 'chime'
  | 'applause'
  | 'lofi'
  | 'cinematic';

export interface AudioClip {
  id: string;
  title: string;
  soundType: SfxType;
  start: number;
  duration: number;
  volume: number; // 0..1
  bpm?: number;
  peaks: number[];
}

export interface ProjectState {
  id: string;
  name: string;
  aspectRatio: AspectRatio;
  fps: number;
  resolution: '3840x2160' | '2560x1440' | '1920x1080' | '1280x720';
  duration: number;
  colorGrade: ColorGradeSettings;
  videoClips: VideoClip[];
  afshatOverlays: AfshatOverlay[];
  captions: CaptionItem[];
  audioClips: AudioClip[];
  beatMarkers: number[];
  syncBpm: number;
  autoBackupEnabled: boolean;
  autoBackupMinutes: number;
}

export interface CloudProjectSummary {
  id: string;
  name: string;
  device: 'desktop' | 'mobile';
  resolution: string;
  fps: number;
  duration: number;
  encrypted: boolean;
  encryptionAlgorithm: string;
  checksum: string;
  revision: number;
  updatedAt: string;
  payload?: ProjectState | null;
}

export interface StudioTemplate {
  id: string;
  titleAr: string;
  titleEn: string;
  category: 'cinema' | 'reels' | 'commercial' | 'youtube' | 'comedy';
  aspectRatio: AspectRatio;
  duration: number;
  fps: number;
  thumbnail: string;
  colorGrade: ColorGradeSettings;
  defaultCaptionsAr: string[];
  defaultCaptionsEn: string[];
  transition: TransitionType;
  syncBpm: number;
}
