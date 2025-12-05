export enum CharacterId {
  VINICIUS = 'vinicius',
  KOUTH = 'kouth',
  CARLOS = 'carlos',
  FAB = 'fab',
  CASHLEY = 'cashley',
  MATHEUS = 'matheus',
  RAFA = 'rafa'
}

export interface CharacterData {
  id: CharacterId;
  name: string;
  imageUrl: string;
  baseQuotes: string[]; // Specific quotes from the prompt
  description: string; // Internal description for the AI
  voiceStyle: string; // Clue for the AI on how to speak
  knowledgeBase?: string[]; // Specific Q&A mapping or behavior rules
}

export type InspectionTool = 'eyes' | 'teeth' | 'pockets';

export interface DailyRule {
  day: number;
  headline: string;
  clue: string; // The text the user reads in the newspaper
  mechanic: 'grammar' | 'aggression' | 'repetition' | 'nonsensical' | 'visual_distortion'; // How the AI/Game manifests the anomaly
  unlockedTool?: InspectionTool; // New tool available this day
}

export interface GameState {
  screen: 'start' | 'newspaper' | 'gameplay' | 'night_report' | 'gameover' | 'victory';
  day: number;
  playerAlive: boolean;
  visitorsHandled: number;
  visitorsToday: number;
  score: number;
  dailyRule: DailyRule | null;
  gameOverReason?: string; // Reason for death
  residents: CurrentVisitor[]; // People currently in the living room
  familyCount: number; // Number of innocent family members alive (Health)
  energy: number; // Current energy ("Double Cup")
  maxEnergy: number; // Max energy
}

export interface CurrentVisitor {
  id: string; // Unique instance ID
  character: CharacterData;
  isXtrange: boolean; // True if they are an impostor
  anomalyType: string | null; // Specific quirk if Xtrange
  status: 'waiting' | 'talking' | 'inspected' | 'judged';
  location: 'door' | 'living_room'; // Where the visitor is currently located
  chatHistory: { sender: 'player' | 'visitor' | 'system'; text: string }[];
}