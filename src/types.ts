export type Modality = 'TEXT' | 'IMAGE' | 'VIDEO' | 'AUDIO';

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  type: 'text' | 'image' | 'video' | 'audio';
  mediaUrl?: string;
}

export interface GenerationConfig {
  aspectRatio?: '1:1' | '16:9' | '9:16' | '4:3' | '3:4';
  resolution?: '720p' | '1080p';
  numImages?: number;
}
