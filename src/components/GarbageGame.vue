<template>
  <div class="garbage-game">
    <!-- 游戏标题 -->
    <div class="game-header">
      <h1>垃圾分类小游戏</h1>
      <p>将垃圾物品拖拽到正确的垃圾桶中，学习垃圾分类知识！</p>
    </div>

    <!-- 难度选择 -->
    <div v-if="gameStatus === GameStatus.READY || gameStatus === GameStatus.FINISHED" class="difficulty-selector">
      <span class="difficulty-label">选择难度:</span>
      <button 
        v-for="(config, key) in difficultyConfigs" 
        :key="key"
        @click="selectedDifficulty = key as Difficulty"
        class="btn-difficulty"
        :class="{ active: selectedDifficulty === key }"
      >
        {{ config.name }}
      </button>
    </div>

    <!-- 游戏状态控制 -->
    <div class="game-controls">
      <button 
        v-if="gameStatus === GameStatus.READY || gameStatus === GameStatus.FINISHED" 
        @click="startGame" 
        class="btn btn-start"
      >
        {{ gameStatus === GameStatus.FINISHED ? '重新开始' : '开始游戏' }}
      </button>
      <button 
        v-if="gameStatus === GameStatus.PLAYING" 
        @click="pauseGame" 
        class="btn btn-pause"
      >
        暂停
      </button>
      <button 
        v-if="gameStatus === GameStatus.PAUSED" 
        @click="resumeGame" 
        class="btn btn-resume"
      >
        继续
      </button>
      <button 
        v-if="gameStatus === GameStatus.PLAYING || gameStatus === GameStatus.PAUSED" 
        @click="resetGame" 
        class="btn btn-reset"
      >
        重新选择
      </button>
    </div>

    <!-- 游戏统计 -->
    <GameStats v-if="gameStatus !== GameStatus.READY" :stats="gameStats" />

    <!-- 游戏区域 -->
    <div class="game-area" v-if="gameStatus !== GameStatus.READY">
      <!-- 垃圾桶区域 -->
      <div class="bins-container">
        <TrashBin
          v-for="(bin, index) in trashBins"
          :key="bin.type"
          :bin="getBinWithPosition(bin, index)"
          :correct-count="correctCounts[bin.type] || 0"
          @drop="handleDrop"
        />
      </div>

      <!-- 垃圾物品区域 -->
      <div class="items-container">
        <GarbageItem
          v-for="(item, index) in currentItems"
          :key="item.id"
          :item="item"
          :position="getItemPosition(index)"
          :is-correct="correctItems.includes(item.id)"
          :is-wrong="wrongItems.includes(item.id)"
          @drag-start="handleDragStart"
          @drag-end="handleDragEnd"
          @click="showItemInfo"
        />
      </div>
    </div>

    <!-- 游戏结束界面 -->
    <div v-if="gameStatus === GameStatus.FINISHED" class="game-over">
      <div class="result-card">
        <h2>游戏结束！</h2>
        <div class="result-stats">
          <div class="result-item">
            <span>难度:</span>
            <span class="difficulty">{{ difficultyConfigs[selectedDifficulty].name }}</span>
          </div>
          <div class="result-item">
            <span>最终得分:</span>
            <span class="final-score">{{ gameStats.score }}</span>
          </div>
          <div class="result-item">
            <span>正确分类:</span>
            <span class="correct-count">{{ gameStats.correct }} / {{ gameStats.totalItems }}</span>
          </div>
          <div class="result-item">
            <span>准确率:</span>
            <span class="accuracy">{{ calculateAccuracy() }}%</span>
          </div>
        </div>
        <div class="result-message">
          <p>{{ getResultMessage() }}</p>
        </div>
        <div class="result-buttons">
          <button @click="startGame" class="btn btn-restart">
            重新开始
          </button>
        </div>
      </div>
    </div>

    <!-- 物品信息弹窗 -->
    <div v-if="selectedItem" class="item-modal" @click="selectedItem = null">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>{{ selectedItem.name }}</h3>
          <button @click="selectedItem = null" class="close-btn">×</button>
        </div>
        <div class="modal-body">
          <div class="item-icon-large">{{ selectedItem.image }}</div>
          <p class="item-description">{{ selectedItem.description }}</p>
          <div class="item-type">
            <span>分类:</span>
            <span :class="'type-' + selectedItem.type">{{ getTypeName(selectedItem.type) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onUnmounted } from 'vue'
import TrashBin from './TrashBin.vue'
import GarbageItem from './GarbageItem.vue'
import GameStats from './GameStats.vue'
import { trashBins, gameConfig, getRandomItems, difficultyConfigs } from '@/data/garbageData'
import { GameStatus, Difficulty } from '@/types/game'
import type { GarbageItem as GarbageItemType, GameStats as GameStatsType, GameConfig } from '@/types/game'

// 游戏难度
const selectedDifficulty = ref<Difficulty>(Difficulty.NORMAL)
const currentConfig = ref<GameConfig>(difficultyConfigs[Difficulty.NORMAL].config)

// 游戏状态
const gameStatus = ref<GameStatus>(GameStatus.READY)
const gameStats = ref<GameStatsType>({
  score: 0,
  correct: 0,
  wrong: 0,
  timeLeft: currentConfig.value.totalTime,
  totalItems: currentConfig.value.totalItems
})

// 游戏数据
const currentItems = ref<GarbageItemType[]>([])
const correctItems = ref<string[]>([])
const wrongItems = ref<string[]>([])
const correctCounts = ref<Record<string, number>>({})
const selectedItem = ref<GarbageItemType | null>(null)
const draggingItemId = ref<string | null>(null) // 当前拖拽的物品ID

// 计时器
let gameTimer: number | null = null

// 计算垃圾桶位置 - 使用响应式布局
const binsContainerWidth = ref(800)

// 获取垃圾桶位置
const getBinWithPosition = (bin: any, index: number) => {
  const binWidth = 120
  const binSpacing = 30
  const totalWidth = trashBins.length * binWidth + (trashBins.length - 1) * binSpacing
  const startX = Math.max(0, (binsContainerWidth.value - totalWidth) / 2)
  
  return {
    ...bin,
    position: {
      x: startX + index * (binWidth + binSpacing),
      y: 30
    }
  }
}

// 获取垃圾物品位置
const getItemPosition = (index: number) => {
  const itemsPerRow = 5
  const itemWidth = 80
  const itemSpacing = 25
  const rowWidth = itemsPerRow * itemWidth + (itemsPerRow - 1) * itemSpacing
  const startX = Math.max(0, (binsContainerWidth.value - rowWidth) / 2)
  
  return {
    x: startX + (index % itemsPerRow) * (itemWidth + itemSpacing),
    y: 200 + Math.floor(index / itemsPerRow) * 100
  }
}

// 游戏控制函数
const startGame = () => {
  // 更新当前配置
  currentConfig.value = difficultyConfigs[selectedDifficulty.value].config
  
  gameStatus.value = GameStatus.PLAYING
  gameStats.value = {
    score: 0,
    correct: 0,
    wrong: 0,
    timeLeft: currentConfig.value.totalTime,
    totalItems: currentConfig.value.totalItems
  }
  currentItems.value = getRandomItems(currentConfig.value.totalItems)
  correctItems.value = []
  wrongItems.value = []
  correctCounts.value = {}
  
  startTimer()
}

const pauseGame = () => {
  gameStatus.value = GameStatus.PAUSED
  stopTimer()
}

const resumeGame = () => {
  gameStatus.value = GameStatus.PLAYING
  startTimer()
}

const startTimer = () => {
  if (gameTimer) clearInterval(gameTimer)
  
  gameTimer = window.setInterval(() => {
    if (gameStats.value.timeLeft > 0) {
      gameStats.value.timeLeft--
    } else {
      endGame()
    }
  }, 1000)
}

const stopTimer = () => {
  if (gameTimer) {
    clearInterval(gameTimer)
    gameTimer = null
  }
}

const endGame = () => {
  gameStatus.value = GameStatus.FINISHED
  stopTimer()
}

const resetGame = () => {
  gameStatus.value = GameStatus.READY
  stopTimer()
  gameStats.value = {
    score: 0,
    correct: 0,
    wrong: 0,
    timeLeft: currentConfig.value.totalTime,
    totalItems: currentConfig.value.totalItems
  }
  currentItems.value = []
  correctItems.value = []
  wrongItems.value = []
  correctCounts.value = {}
}

// 游戏逻辑
const handleDragStart = (item: GarbageItemType) => {
  draggingItemId.value = item.id
}

const handleDragEnd = () => {
  draggingItemId.value = null
}

const handleDrop = (binType: string) => {
  if (!draggingItemId.value) return
  
  const draggingItem = currentItems.value.find(item => item.id === draggingItemId.value)
  if (!draggingItem) return
  
  // 检查物品是否已经被分类过
  if (correctItems.value.includes(draggingItem.id) || wrongItems.value.includes(draggingItem.id)) {
    return
  }
  
  if (draggingItem.type === binType) {
    // 正确分类
    correctItems.value.push(draggingItem.id)
    gameStats.value.correct++
    gameStats.value.score += currentConfig.value.pointsPerCorrect
    
    // 更新垃圾桶计数
    correctCounts.value[binType] = (correctCounts.value[binType] || 0) + 1
  } else {
    // 错误分类
    wrongItems.value.push(draggingItem.id)
    gameStats.value.wrong++
    gameStats.value.score = Math.max(0, gameStats.value.score - currentConfig.value.penaltyPerWrong)
  }
  
  // 检查游戏是否完成
  if (correctItems.value.length + wrongItems.value.length === currentItems.value.length) {
    // 所有物品已分类，立即结束游戏
    endGame()
  }
}

const showItemInfo = (item: GarbageItemType) => {
  selectedItem.value = item
}

const getTypeName = (type: string) => {
  const typeNames = {
    recyclable: '可回收垃圾',
    hazardous: '有害垃圾',
    kitchen: '厨余垃圾',
    other: '其他垃圾'
  }
  return typeNames[type as keyof typeof typeNames] || '未知'
}

const calculateAccuracy = () => {
  if (gameStats.value.correct + gameStats.value.wrong === 0) return 0
  return Math.round((gameStats.value.correct / (gameStats.value.correct + gameStats.value.wrong)) * 100)
}

const getResultMessage = () => {
  const accuracy = calculateAccuracy()
  if (accuracy >= 90) return '太棒了！你是垃圾分类专家！'
  if (accuracy >= 70) return '做得很好！继续努力！'
  if (accuracy >= 50) return '还不错，再多练习一下！'
  return '需要更多学习垃圾分类知识哦！'
}

// 生命周期
onUnmounted(() => {
  stopTimer()
})
</script>

<style scoped>
.garbage-game {
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.game-header {
  text-align: center;
  margin-bottom: 30px;
  background: linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%);
  padding: 20px;
  border-radius: 15px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.game-header h1 {
  color: #2c3e50;
  margin-bottom: 10px;
  font-size: 2.5em;
  font-weight: bold;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
}

.game-header p {
  color: #34495e;
  font-size: 1.2em;
  font-weight: 500;
  line-height: 1.6;
}

.difficulty-selector {
  text-align: center;
  margin-bottom: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.difficulty-label {
  color: #2c3e50;
  font-weight: bold;
  font-size: 16px;
}

.btn-difficulty {
  padding: 8px 20px;
  border: 2px solid #3498db;
  border-radius: 20px;
  background: white;
  color: #3498db;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-difficulty:hover {
  background: #3498db;
  color: white;
}

.btn-difficulty.active {
  background: #3498db;
  color: white;
}

.game-controls {
  text-align: center;
  margin-bottom: 20px;
}

.btn {
  padding: 12px 30px;
  border: none;
  border-radius: 25px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
  margin: 0 10px;
}

.btn-start {
  background: linear-gradient(135deg, #3498db, #2980b9);
  color: white;
}

.btn-pause {
  background: linear-gradient(135deg, #f39c12, #e67e22);
  color: white;
}

.btn-resume {
  background: linear-gradient(135deg, #27ae60, #2ecc71);
  color: white;
}

.btn-reset {
  background: linear-gradient(135deg, #e67e22, #d35400);
  color: white;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
}

.game-area {
  position: relative;
  min-height: 700px;
  background: linear-gradient(180deg, #87CEEB 0%, #E0F7FA 100%);
  border-radius: 20px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.bins-container {
  position: relative;
  height: 180px;
  margin-bottom: 20px;
  width: 100%;
  max-width: 800px;
  margin-left: auto;
  margin-right: auto;
}

.items-container {
  position: relative;
  min-height: 450px;
  width: 100%;
  max-width: 800px;
  margin-left: auto;
  margin-right: auto;
}

.game-over {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.result-card {
  background: white;
  padding: 40px;
  border-radius: 20px;
  text-align: center;
  max-width: 400px;
  width: 90%;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}

.result-card h2 {
  color: #2c3e50;
  margin-bottom: 20px;
}

.result-stats {
  margin-bottom: 20px;
}

.result-item {
  display: flex;
  justify-content: space-between;
  margin: 10px 0;
  padding: 10px;
  background: #f8f9fa;
  border-radius: 10px;
}

.difficulty {
  color: #9b59b6;
  font-weight: bold;
}

.final-score {
  color: #3498db;
  font-weight: bold;
  font-size: 1.2em;
}

.correct-count {
  color: #27ae60;
  font-weight: bold;
}

.accuracy {
  color: #f39c12;
  font-weight: bold;
}

.result-message p {
  color: #7f8c8d;
  font-size: 1.1em;
  line-height: 1.5;
}

.result-buttons {
  margin-top: 20px;
  display: flex;
  gap: 15px;
  justify-content: center;
}

.btn-restart {
  background: linear-gradient(135deg, #3498db, #2980b9);
  color: white;
  padding: 12px 30px;
  border: none;
  border-radius: 25px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-restart:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
}

.item-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 15px;
  padding: 0;
  max-width: 400px;
  width: 90%;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #e9ecef;
}

.modal-header h3 {
  margin: 0;
  color: #2c3e50;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #7f8c8d;
  padding: 0;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  background: #f8f9fa;
}

.modal-body {
  padding: 20px;
  text-align: center;
}

.item-icon-large {
  font-size: 4em;
  margin-bottom: 15px;
}

.item-description {
  color: #7f8c8d;
  line-height: 1.5;
  margin-bottom: 15px;
}

.item-type {
  display: flex;
  justify-content: space-between;
  padding: 10px;
  background: #f8f9fa;
  border-radius: 8px;
}

.type-recyclable { color: #3498db; }
.type-hazardous { color: #e74c3c; }
.type-kitchen { color: #27ae60; }
.type-other { color: #95a5a6; }

@media (max-width: 768px) {
  .garbage-game {
    padding: 10px;
  }
  
  .game-header h1 {
    font-size: 2em;
  }
  
  .game-area {
    min-height: 500px;
    padding: 10px;
  }
  
  .bins-container {
    height: 150px;
  }
  
  .items-container {
    height: 350px;
  }
}</style>