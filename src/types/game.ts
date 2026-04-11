// 垃圾分类类型
export enum GarbageType {
  RECYCLABLE = 'recyclable', // 可回收垃圾
  HAZARDOUS = 'hazardous',   // 有害垃圾
  KITCHEN = 'kitchen',       // 厨余垃圾
  OTHER = 'other'           // 其他垃圾
}

// 垃圾物品接口
export interface GarbageItem {
  id: string
  name: string
  type: GarbageType
  image: string
  description: string
}

// 垃圾桶接口
export interface TrashBin {
  type: GarbageType
  name: string
  color: string
  icon: string
  position: { x: number; y: number }
}

// 游戏状态
export enum GameStatus {
  READY = 'ready',     // 准备开始
  PLAYING = 'playing', // 游戏中
  PAUSED = 'paused',   // 暂停
  FINISHED = 'finished' // 游戏结束
}

// 游戏统计
export interface GameStats {
  score: number
  correct: number
  wrong: number
  timeLeft: number
  totalItems: number
}

// 游戏配置
export interface GameConfig {
  totalTime: number // 总游戏时间（秒）
  totalItems: number // 总垃圾物品数量
  pointsPerCorrect: number // 每个正确分类的得分
  penaltyPerWrong: number // 每个错误分类的扣分
}

// 限时挑战模式统计
export interface ChallengeStats {
  score: number
  combo: number
  maxCombo: number
  timeLeft: number
  difficulty: number
  correctCount: number
  wrongCount: number
}

// 排行榜记录
export interface LeaderboardRecord {
  score: number
  maxCombo: number
  difficulty: number
  date: string
}

// 游戏模式
export enum GameMode {
  NORMAL = 'normal',
  CHALLENGE = 'challenge'
}

// 飘字效果类型
export interface FloatingText {
  id: string
  text: string
  type: 'success' | 'error' | 'bonus'
  x: number
  y: number
}