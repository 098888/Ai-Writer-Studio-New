
export type TabType = 'recap' | 'story' | 'idea' | 'editor' | 'proshot' | 'chat';

export interface RecapFormData {
  contentType: 'Movie' | 'TV Series';
  title: string;
  season?: string;
  episode?: string;
  length: string;
  style: string;
  specialRequest: string;
}

export interface StoryFormData {
  genre: string;
  tone: string;
  length: string;
  prompt: string;
  specialRequest: string;
}

export interface IdeaFormData {
  topic: string;
  platform: string;
}

export interface EditorFormData {
  text: string;
  command: string;
}

export interface VideoPackData {
  titles: string[];
  description: string;
  thumbnails: Array<{
    text: string;
    visual: string;
  }>;
}

export type BlurStyle = 'gaussian' | 'frosted' | 'pixelated' | 'solid';

export interface ProShotState {
  inputType: 'youtube' | 'file';
  url?: string;
  videoId?: string;
  fileName?: string;
  videoUrl?: string; // Local blob URL
  videoData?: string; // Base64 for processing
  mimeType?: string;
  isBlurMode: boolean;
  blurRegions: Array<{ x: number; y: number; width: number; height: number }>;
  blurIntensity: number; // 0-100
  blurStyle: BlurStyle;
  lang: string;
  voice: string;
  ratio: string;
  style: string;
  isMuted: boolean;
  isProcessed: boolean;
  processLog: string;
}

export enum ProcessStatus {
  IDLE = 'idle',
  LOADING = 'loading',
  SUCCESS = 'success',
  ERROR = 'error'
}

export interface UserStats {
  credits: number;
  isPremium: boolean;
  lastDailyBonus: number; // Timestamp
  rewardAdsWatchedToday: number;
  lastAdWatchDate: string; // YYYY-MM-DD
}

export interface AdState {
  isOpen: boolean;
  duration: number; // seconds
  type: 'interstitial' | 'reward' | 'banner';
  message: string;
  onComplete?: () => void;
}
