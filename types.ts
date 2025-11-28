
export enum GamePhase {
  INTRO = 'INTRO',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER'
}

export enum ModelType {
  TEXT_BASIC = 'gemini-2.5-flash',
  TEXT_COMPLEX = 'gemini-2.5-flash',
  IMAGE_GEN = 'gemini-2.5-flash-image',
  SEARCH = 'gemini-2.5-flash',
}

export interface StoryState {
  health: number;
  mana: number;
  location: string;
  inventory: string[];
  narrativeHistory: StorySegment[];
  bgmMood: string; // Current background music track
}

export interface StorySegment {
  text: string;
  options: string[];
  imageUrl?: string;
  bgmMood?: string; // Optional update to BGM
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface SearchResult {
  title: string;
  uri: string;
}
