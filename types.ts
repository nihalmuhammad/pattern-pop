export enum ShapeType {
  CIRCLE = 'circle',
  SQUARE = 'square',
  TRIANGLE = 'triangle',
  STAR = 'star',
  HEART = 'heart',
  DIAMOND = 'diamond'
}

export enum ColorType {
  RED = 'red',
  BLUE = 'blue',
  GREEN = 'green',
  YELLOW = 'yellow',
  PURPLE = 'purple',
  ORANGE = 'orange'
}

export interface PatternItem {
  id: string;
  shape: ShapeType;
  color: ColorType;
}

export interface PatternLevel {
  sequence: PatternItem[]; // The full correct sequence
  targetIndices: number[]; // Indices that are hidden and need to be filled
  ruleDescription: string; // For AI hints
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface GameState {
  currentLevelIndex: number;
  score: number;
  streak: number;
  isGameOver: boolean;
}

export interface PlayerInput {
  index: number;
  item: PatternItem | null;
}