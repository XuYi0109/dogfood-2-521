import { GarbageItem, GarbageType, TrashBin, ChallengeConfig } from '@/types/game'

// 垃圾桶配置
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

// 垃圾物品数据 - 扩展更多物品
export const garbageItems: GarbageItem[] = [
  // 可回收垃圾
  { id: '1', name: '塑料瓶', type: GarbageType.RECYCLABLE, image: '🥤', description: '塑料制品，可回收利用' },
  { id: '2', name: '报纸', type: GarbageType.RECYCLABLE, image: '📰', description: '纸质物品，可回收利用' },
  { id: '3', name: '玻璃瓶', type: GarbageType.RECYCLABLE, image: '🍾', description: '玻璃制品，可回收利用' },
  { id: '4', name: '易拉罐', type: GarbageType.RECYCLABLE, image: '🥫', description: '金属制品，可回收利用' },
  { id: '5', name: '纸箱', type: GarbageType.RECYCLABLE, image: '📦', description: '纸质包装，可回收利用' },
  { id: '21', name: '书本', type: GarbageType.RECYCLABLE, image: '📚', description: '纸质书籍，可回收利用' },
  { id: '22', name: '纸盒', type: GarbageType.RECYCLABLE, image: '🥡', description: '纸质包装，可回收利用' },
  { id: '23', name: '铝箔', type: GarbageType.RECYCLABLE, image: '🥧', description: '铝制品，可回收利用' },
  { id: '24', name: '铁罐', type: GarbageType.RECYCLABLE, image: '🥫', description: '金属制品，可回收利用' },
  { id: '25', name: '信封', type: GarbageType.RECYCLABLE, image: '✉️', description: '纸质物品，可回收利用' },
  
  // 有害垃圾
  { id: '6', name: '电池', type: GarbageType.HAZARDOUS, image: '🔋', description: '含有重金属，对环境有害' },
  { id: '7', name: '药品', type: GarbageType.HAZARDOUS, image: '💊', description: '过期药品，需特殊处理' },
  { id: '8', name: '灯泡', type: GarbageType.HAZARDOUS, image: '💡', description: '含有汞等有害物质' },
  { id: '9', name: '油漆桶', type: GarbageType.HAZARDOUS, image: '🎨', description: '化学制品，对环境有害' },
  { id: '10', name: '杀虫剂', type: GarbageType.HAZARDOUS, image: '🐛', description: '有毒化学品，需特殊处理' },
  { id: '26', name: '温度计', type: GarbageType.HAZARDOUS, image: '🌡️', description: '含有汞，对环境有害' },
  { id: '27', name: '化妆品', type: GarbageType.HAZARDOUS, image: '💄', description: '化学制品，需特殊处理' },
  { id: '28', name: '指甲油', type: GarbageType.HAZARDOUS, image: '💅', description: '化学制品，对环境有害' },
  { id: '29', name: '染发剂', type: GarbageType.HAZARDOUS, image: '🧴', description: '化学制品，需特殊处理' },
  { id: '30', name: '胶卷', type: GarbageType.HAZARDOUS, image: '📷', description: '含有银等有害物质' },
  
  // 厨余垃圾
  { id: '11', name: '剩饭剩菜', type: GarbageType.KITCHEN, image: '🍲', description: '食物残渣，可堆肥处理' },
  { id: '12', name: '果皮', type: GarbageType.KITCHEN, image: '🍌', description: '水果残余，可生物降解' },
  { id: '13', name: '茶叶渣', type: GarbageType.KITCHEN, image: '🍵', description: '茶叶残余，可堆肥处理' },
  { id: '14', name: '骨头', type: GarbageType.KITCHEN, image: '🦴', description: '食物残余，可生物降解' },
  { id: '15', name: '蛋壳', type: GarbageType.KITCHEN, image: '🥚', description: '食物残余，可堆肥处理' },
  { id: '31', name: '菜叶', type: GarbageType.KITCHEN, image: '🥬', description: '蔬菜残余，可堆肥处理' },
  { id: '32', name: '咖啡渣', type: GarbageType.KITCHEN, image: '☕', description: '食物残余，可堆肥处理' },
  { id: '33', name: '面包', type: GarbageType.KITCHEN, image: '🍞', description: '食物残余，可生物降解' },
  { id: '34', name: '鱼骨头', type: GarbageType.KITCHEN, image: '🐟', description: '食物残余，可堆肥处理' },
  { id: '35', name: '坚果壳', type: GarbageType.KITCHEN, image: '🥜', description: '食物残余，可堆肥处理' },
  
  // 其他垃圾
  { id: '16', name: '塑料袋', type: GarbageType.OTHER, image: '🛍️', description: '难以回收的塑料制品' },
  { id: '17', name: '卫生纸', type: GarbageType.OTHER, image: '🧻', description: '受污染的纸质物品' },
  { id: '18', name: '陶瓷碎片', type: GarbageType.OTHER, image: '🍶', description: '难以回收的陶瓷制品' },
  { id: '19', name: '一次性餐具', type: GarbageType.OTHER, image: '🍴', description: '受污染的塑料制品' },
  { id: '20', name: '烟蒂', type: GarbageType.OTHER, image: '🚬', description: '受污染的烟草制品' },
  { id: '36', name: '尘土', type: GarbageType.OTHER, image: '🧹', description: '难以分类的垃圾' },
  { id: '37', name: '破碎玻璃', type: GarbageType.OTHER, image: '💔', description: '受污染的玻璃制品' },
  { id: '38', name: '湿纸巾', type: GarbageType.OTHER, image: '🧽', description: '受污染的纸质物品' },
  { id: '39', name: '一次性尿布', type: GarbageType.OTHER, image: '👶', description: '受污染的卫生用品' },
  { id: '40', name: '口罩', type: GarbageType.OTHER, image: '😷', description: '受污染的防护用品' }
]

// 经典模式配置
export const classicGameConfig = {
  totalTime: 120,
  totalItems: 10,
  pointsPerCorrect: 10,
  penaltyPerWrong: 5
}

// 限时挑战模式配置
export const challengeConfig: ChallengeConfig = {
  totalTime: 60,
  initialTime: 60,
  totalItems: 999,
  pointsPerCorrect: 10,
  penaltyPerWrong: 0,
  timeBonus: 2,
  timePenalty: 5,
  comboBonus: 0.5,
  difficultyInterval: 15
}

// 获取随机垃圾物品
export function getRandomItems(count: number): GarbageItem[] {
  const shuffled = [...garbageItems].sort(() => 0.5 - Math.random())
  return shuffled.slice(0, count)
}

// 获取单个随机垃圾
export function getRandomItem(excludeIds: string[] = []): GarbageItem {
  const available = garbageItems.filter(item => !excludeIds.includes(item.id))
  if (available.length === 0) {
    return garbageItems[Math.floor(Math.random() * garbageItems.length)]
  }
  return available[Math.floor(Math.random() * available.length)]
}
