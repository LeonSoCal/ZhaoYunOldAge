export interface Scene {
  id: number;
  title: string;
  narrative: string;
  imagePrompt: string;
  imageUrl?: string;
  isLoadingImage: boolean;
}

export enum AppState {
  IDLE = 'IDLE',
  GENERATING_SCRIPT = 'GENERATING_SCRIPT',
  GENERATING_IMAGES = 'GENERATING_IMAGES',
  READY = 'READY',
  ERROR = 'ERROR'
}
