export enum GarbageType {
  RECYCLABLE = 'recyclable',
  HAZARDOUS = 'hazardous',
  KITCHEN = 'kitchen',
  OTHER = 'other'
}

export interface GarbageItem {
  id: string
  name: string
  type: GarbageType
  image: string
  description: string
}

export interface TrashBin {
  type: GarbageType
  name: string
  color: string
  icon: string
  position: { x: number; y: number }
}

export enum GameStatus {
  READY = 'ready',
  PLAYING = 'playing',
  PAUSED = 'paused',
  FINISHED = 'finished'
}

export interface GameStats {
  score: number
  correct: number
  wrong: number
  timeLeft: number
  totalItems: number
}

export interface GameConfig {
  totalTime: number
  totalItems: number
  pointsPerCorrect: number
  penaltyPerWrong: number
}

export interface ChallengeStats {
  score: number
  combo: number
  maxCombo: number
  correct: number
  wrong: number
  timeLeft: number
}

export interface ChallengeConfig {
  initialTime: number
  timeBonus: number
  timePenalty: number
  baseScore: number
  comboMultiplier: number
  difficultyInterval: number
}

export interface HighScore {
  score: number
  maxCombo: number
  correct: number
  date: string
}

export type GameMode = 'classic' | 'challenge'
