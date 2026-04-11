import { GarbageItem, GarbageType, TrashBin, ChallengeConfig } from '@/types/game'

export const trashBins: TrashBin[] = [
  {
    type: GarbageType.RECYCLABLE,
    name: '可回收垃圾',
    color: '#3498db',
    icon: '♻️',
    position: { x: 0, y: 0 }
  },
  {
    type: GarbageType.HAZARDOUS,
    name: '有害垃圾',
    color: '#e74c3c',
    icon: '☣️',
    position: { x: 0, y: 0 }
  },
  {
    type: GarbageType.KITCHEN,
    name: '厨余垃圾',
    color: '#27ae60',
    icon: '🍎',
    position: { x: 0, y: 0 }
  },
  {
    type: GarbageType.OTHER,
    name: '其他垃圾',
    color: '#95a5a6',
    icon: '🗑️',
    position: { x: 0, y: 0 }
  }
]

export const garbageItems: GarbageItem[] = [
  { id: '1', name: '塑料瓶', type: GarbageType.RECYCLABLE, image: '🥤', description: '塑料制品，可回收利用' },
  { id: '2', name: '报纸', type: GarbageType.RECYCLABLE, image: '📰', description: '纸质物品，可回收利用' },
  { id: '3', name: '玻璃瓶', type: GarbageType.RECYCLABLE, image: '🍾', description: '玻璃制品，可回收利用' },
  { id: '4', name: '易拉罐', type: GarbageType.RECYCLABLE, image: '🥫', description: '金属制品，可回收利用' },
  { id: '5', name: '纸箱', type: GarbageType.RECYCLABLE, image: '📦', description: '纸质包装，可回收利用' },
  { id: '6', name: '旧衣服', type: GarbageType.RECYCLABLE, image: '👕', description: '织物，可回收利用' },
  { id: '7', name: '旧书', type: GarbageType.RECYCLABLE, image: '📚', description: '纸质物品，可回收利用' },
  { id: '8', name: '塑料玩具', type: GarbageType.RECYCLABLE, image: '🧸', description: '塑料制品，可回收利用' },
  { id: '9', name: '金属勺子', type: GarbageType.RECYCLABLE, image: '🥄', description: '金属制品，可回收利用' },
  { id: '10', name: '铝罐', type: GarbageType.RECYCLABLE, image: '🫙', description: '金属制品，可回收利用' },
  
  { id: '11', name: '电池', type: GarbageType.HAZARDOUS, image: '🔋', description: '含有重金属，对环境有害' },
  { id: '12', name: '药品', type: GarbageType.HAZARDOUS, image: '💊', description: '过期药品，需特殊处理' },
  { id: '13', name: '灯泡', type: GarbageType.HAZARDOUS, image: '💡', description: '含有汞等有害物质' },
  { id: '14', name: '油漆桶', type: GarbageType.HAZARDOUS, image: '🎨', description: '化学制品，对环境有害' },
  { id: '15', name: '杀虫剂', type: GarbageType.HAZARDOUS, image: '🧴', description: '有毒化学品，需特殊处理' },
  { id: '16', name: '温度计', type: GarbageType.HAZARDOUS, image: '🌡️', description: '含有汞，需特殊处理' },
  { id: '17', name: '农药瓶', type: GarbageType.HAZARDOUS, image: '🧪', description: '有毒化学品，需特殊处理' },
  { id: '18', name: '指甲油', type: GarbageType.HAZARDOUS, image: '💅', description: '化学制品，对环境有害' },
  { id: '19', name: '消毒剂', type: GarbageType.HAZARDOUS, image: '🧫', description: '化学制品，需特殊处理' },
  { id: '20', name: '荧光灯', type: GarbageType.HAZARDOUS, image: '🔦', description: '含有汞，需特殊处理' },
  
  { id: '21', name: '剩饭剩菜', type: GarbageType.KITCHEN, image: '🍲', description: '食物残渣，可堆肥处理' },
  { id: '22', name: '果皮', type: GarbageType.KITCHEN, image: '🍌', description: '水果残余，可生物降解' },
  { id: '23', name: '茶叶渣', type: GarbageType.KITCHEN, image: '🍵', description: '茶叶残余，可堆肥处理' },
  { id: '24', name: '骨头', type: GarbageType.KITCHEN, image: '🦴', description: '食物残余，可生物降解' },
  { id: '25', name: '蛋壳', type: GarbageType.KITCHEN, image: '🥚', description: '食物残余，可堆肥处理' },
  { id: '26', name: '菜叶', type: GarbageType.KITCHEN, image: '🥬', description: '蔬菜残余，可堆肥处理' },
  { id: '27', name: '西瓜皮', type: GarbageType.KITCHEN, image: '🍉', description: '水果残余，可生物降解' },
  { id: '28', name: '鱼骨', type: GarbageType.KITCHEN, image: '🐟', description: '食物残余，可生物降解' },
  { id: '29', name: '咖啡渣', type: GarbageType.KITCHEN, image: '☕', description: '咖啡残余，可堆肥处理' },
  { id: '30', name: '过期面包', type: GarbageType.KITCHEN, image: '🍞', description: '食物残渣，可堆肥处理' },
  
  { id: '31', name: '塑料袋', type: GarbageType.OTHER, image: '🛍️', description: '难以回收的塑料制品' },
  { id: '32', name: '卫生纸', type: GarbageType.OTHER, image: '🧻', description: '受污染的纸质物品' },
  { id: '33', name: '陶瓷碎片', type: GarbageType.OTHER, image: '🏺', description: '难以回收的陶瓷制品' },
  { id: '34', name: '一次性餐具', type: GarbageType.OTHER, image: '🥢', description: '受污染的塑料制品' },
  { id: '35', name: '烟蒂', type: GarbageType.OTHER, image: '🚬', description: '受污染的烟草制品' },
  { id: '36', name: '灰尘', type: GarbageType.OTHER, image: '🧹', description: '清扫垃圾，一般处理' },
  { id: '37', name: '头发', type: GarbageType.OTHER, image: '💇', description: '难以回收，一般处理' },
  { id: '38', name: '破旧毛巾', type: GarbageType.OTHER, image: '🧽', description: '受污染织物，一般处理' },
  { id: '39', name: '猫砂', type: GarbageType.OTHER, image: '🐱', description: '宠物垃圾，一般处理' },
  { id: '40', name: '创可贴', type: GarbageType.OTHER, image: '🩹', description: '医疗废弃物，一般处理' }
]

export const gameConfig = {
  totalTime: 120,
  totalItems: 10,
  pointsPerCorrect: 10,
  penaltyPerWrong: 5
}

export const challengeConfig: ChallengeConfig = {
  initialTime: 60,
  timeBonus: 2,
  timePenalty: 5,
  baseScore: 10,
  comboMultiplier: 1.5,
  difficultyInterval: 10
}

export function getRandomItems(count: number): GarbageItem[] {
  const shuffled = [...garbageItems].sort(() => 0.5 - Math.random())
  return shuffled.slice(0, count)
}

export function getRandomItem(): GarbageItem {
  const index = Math.floor(Math.random() * garbageItems.length)
  return { ...garbageItems[index], id: `${Date.now()}-${Math.random()}` }
}

export function getHighScores(): import('@/types/game').HighScore[] {
  try {
    const data = localStorage.getItem('garbage-game-highscores')
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

export function saveHighScore(score: number, maxCombo: number, correct: number): void {
  try {
    const scores = getHighScores()
    scores.push({
      score,
      maxCombo,
      correct,
      date: new Date().toLocaleDateString('zh-CN')
    })
    scores.sort((a, b) => b.score - a.score)
    const topScores = scores.slice(0, 10)
    localStorage.setItem('garbage-game-highscores', JSON.stringify(topScores))
  } catch {
    console.error('Failed to save high score')
  }
}
