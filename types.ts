
export interface Sentence {
  english: string;
  chinese: string;
}

export interface WordDetails {
  word: string;
  phonetic: string;
  partOfSpeech: string;
  chineseDefinition: string;
  etymology: string; // Roots/Origins
  mnemonic: string; // Memory aid
  sentences: Sentence[];
}

export interface WordEntry {
  id: string;
  rawWord: string; // The initial text input
  data?: WordDetails; // Populated by AI
  loading: boolean;
  error?: string;
}

export interface AudioState {
  isPlaying: boolean;
  isLoading: boolean;
}
