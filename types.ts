export type Language = 'zh-CN' | 'en-US';
export type Theme = 'dark' | 'light';

export enum GenerationMode {
  TEXT_TO_IMAGE = 'TEXT_TO_IMAGE',
  IMAGE_TO_IMAGE = 'IMAGE_TO_IMAGE',
  IMAGE_TO_VIDEO = 'IMAGE_TO_VIDEO',
  CHAT_ASSISTANT = 'CHAT_ASSISTANT',
  DIGITAL_HUMAN = 'DIGITAL_HUMAN',
  ASSETS = 'ASSETS'
}

export enum ModelProvider {
  GEMINI = 'Gemini (Google)',
  JIMENG = 'Jimeng (ByteDance)', // Placeholder for UI
  QIANWEN = 'Qianwen (Alibaba)'  // Placeholder for UI
}

export interface GeneratedAsset {
  id: string;
  type: 'image' | 'video' | 'audio';
  url: string;
  prompt?: string;
  createdAt: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

// Helper for type augmentation for the window object
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    aistudio?: AIStudio;
  }
}