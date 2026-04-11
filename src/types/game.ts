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

// 游戏模式
export enum GameMode {
  CLASSIC = 'classic',     // 经典模式
  CHALLENGE = 'challenge'  // 限时挑战模式
}

// 游戏统计
export interface GameStats {
  score: number
  correct: number
  wrong: number
  timeLeft: number
  totalItems: number
}

// 限时挑战模式统计
export interface ChallengeStats extends GameStats {
  combo: number        // 当前连击数
  maxCombo: number     // 最高连击数
  difficulty: number   // 当前难度等级
}

// 游戏配置
export interface GameConfig {
  totalTime: number        // 总游戏时间（秒）
  totalItems: number       // 总垃圾物品数量
  pointsPerCorrect: number // 每个正确分类的得分
  penaltyPerWrong: number  // 每个错误分类的扣分
}

// 限时挑战模式配置
export interface ChallengeConfig extends GameConfig {
  initialTime: number      // 初始时间
  timeBonus: number        // 正确分类时间奖励
  timePenalty: number      // 错误分类时间惩罚
  comboBonus: number       // 连击额外得分倍数
  difficultyInterval: number // 难度提升间隔（秒）
}

// 排行榜记录
export interface LeaderboardEntry {
  id: string
  score: number
  maxCombo: number
  correct: number
  wrong: number
  date: string
  mode: GameMode
}

// 视觉反馈类型
export enum FeedbackType {
  CORRECT = 'correct',
  WRONG = 'wrong',
  COMBO = 'combo',
  TIME_BONUS = 'timeBonus',
  TIME_PENALTY = 'timePenalty'
}

// 浮动文字效果
export interface FloatingText {
  id: string
  text: string
  x: number
  y: number
  type: FeedbackType
  timestamp: number
}
