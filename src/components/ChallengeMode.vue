<template>
  <div class="challenge-mode" :class="{ shake: shakeEffect, screenFlash: flashEffect, errorBorder: showErrorBorder }">
    <!-- 模式选择界面 -->
    <div v-if="gameStatus === GameStatus.READY" class="mode-select">
      <div class="mode-card">
        <h1>🔥 限时挑战模式 🔥</h1>
        <p class="mode-desc">在60秒内尽可能多地正确分类垃圾！</p>
        <div class="mode-rules">
          <div class="rule-item">✅ 正确分类 +2秒 +10分</div>
          <div class="rule-item">❌ 错误分类 -5秒</div>
          <div class="rule-item">🔥 连击>3触发火焰特效！</div>
        </div>
        <button @click="startGame" class="btn btn-challenge">
          开始挑战
        </button>
        <button @click="$emit('backToMenu')" class="btn btn-back">
          返回普通模式
        </button>
        
        <div v-if="leaderboard.length > 0" class="leaderboard-preview">
          <h3>🏆 历史最高分</h3>
          <div class="top-score">{{ leaderboard[0].score }} 分</div>
        </div>
      </div>
    </div>

    <!-- 游戏进行界面 -->
    <div v-if="gameStatus === GameStatus.PLAYING" class="game-playing">
      <!-- 顶部状态栏 -->
      <div class="game-header">
        <div class="timer-container">
          <div class="timer-bar-container">
            <div 
              class="timer-bar" 
              :class="{ warning: stats.timeLeft < 10, critical: stats.timeLeft < 5 }"
              :style="{ width: `${(stats.timeLeft / 60) * 100}%` }"
            ></div>
          </div>
          <div class="timer-text" :class="{ warning: stats.timeLeft < 10 }">
            ⏱️ {{ stats.timeLeft }}s
          </div>
        </div>
        
        <div class="score-display">
          <span class="score-label">得分</span>
          <span class="score-value">{{ stats.score }}</span>
        </div>

        <div class="combo-display" v-if="stats.combo > 0">
          <span class="combo-value">x{{ stats.combo }}</span>
          <span class="combo-label">连击</span>
        </div>
      </div>

      <!-- 难度指示 -->
      <div class="difficulty-bar">
        难度等级: Lv.{{ stats.difficulty }}
      </div>

      <!-- 垃圾物品区域 -->
      <div class="garbage-area">
        <div
          v-for="item in activeItems"
          :key="item.id"
          class="garbage-card"
          :class="{ dragging: draggingItem?.id === item.id }"
          :style="{ left: `${item.x}px`, top: `${item.y}px` }"
          draggable="true"
          @dragstart="handleDragStart(item, $event)"
          @dragend="handleDragEnd"
        >
          <div class="card-icon">{{ item.image }}</div>
          <div class="card-name">{{ item.name }}</div>
        </div>
      </div>

      <!-- 飘字效果 -->
      <transition-group name="float">
        <div
          v-for="float in floatingTexts"
          :key="float.id"
          class="floating-text"
          :class="float.type"
          :style="{ left: `${float.x}px`, top: `${float.y}px` }"
        >
          {{ float.text }}
        </div>
      </transition-group>

      <!-- 垃圾桶区域 -->
      <div class="bins-area">
        <div
          v-for="bin in trashBins"
          :key="bin.type"
          class="trash-bin-challenge"
          :class="{ 
            active: activeBin === bin.type,
            fireEffect: stats.combo >= 3
          }"
          :style="{ backgroundColor: bin.color }"
          @dragover.prevent
          @dragenter="activeBin = bin.type"
          @dragleave="activeBin = null"
          @drop="handleDrop(bin.type)"
          @click="handleBinClick(bin.type)"
        >
          <div v-if="stats.combo >= 3" class="fire-container">
            <div class="fire"></div>
            <div class="fire"></div>
            <div class="fire"></div>
          </div>
          <div class="bin-icon">{{ bin.icon }}</div>
          <div class="bin-name">{{ bin.name }}</div>
        </div>
      </div>
    </div>

    <!-- 游戏结束结算界面 -->
    <div v-if="gameStatus === GameStatus.FINISHED" class="game-finished">
      <div class="result-card-challenge">
        <h2>🎮 挑战结束！</h2>
        
        <div class="final-stats">
          <div class="stat-item">
            <span class="stat-label">最终得分</span>
            <span class="stat-value score">{{ stats.score }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">最高连击</span>
            <span class="stat-value combo">{{ stats.maxCombo }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">正确分类</span>
            <span class="stat-value correct">{{ stats.correctCount }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">达到难度</span>
            <span class="stat-value difficulty">Lv.{{ stats.difficulty }}</span>
          </div>
        </div>

        <div v-if="isNewRecord" class="new-record">
          🎉 新纪录！
        </div>

        <div class="action-buttons">
          <button @click="startGame" class="btn btn-retry">
            再来一局
          </button>
          <button @click="gameStatus = GameStatus.READY" class="btn btn-home">
            返回主页
          </button>
        </div>

        <!-- 排行榜 -->
        <div class="leaderboard">
          <h3>🏆 排行榜</h3>
          <div v-for="(record, index) in leaderboard.slice(0, 5)" :key="index" class="leaderboard-item">
            <span class="rank">{{ index + 1 }}</span>
            <span class="record-score">{{ record.score }}分</span>
            <span class="record-date">{{ record.date }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onUnmounted } from 'vue'
import { GameStatus, type FloatingText, type LeaderboardRecord, type ChallengeStats, GarbageType } from '@/types/game'
import { trashBins, garbageItems } from '@/data/garbageData'

const emit = defineEmits<{
  backToMenu: []
}>()

interface ActiveGarbageItem {
  id: string
  name: string
  type: GarbageType
  image: string
  x: number
  y: number
}

const gameStatus = ref<GameStatus>(GameStatus.READY)
const stats = ref<ChallengeStats>({
  score: 0,
  combo: 0,
  maxCombo: 0,
  timeLeft: 60,
  difficulty: 1,
  correctCount: 0,
  wrongCount: 0
})

const activeItems = ref<ActiveGarbageItem[]>([])
const floatingTexts = ref<FloatingText[]>([])
const draggingItem = ref<ActiveGarbageItem | null>(null)
const activeBin = ref<string | null>(null)
const shakeEffect = ref(false)
const flashEffect = ref(false)
const showErrorBorder = ref(false)
const isNewRecord = ref(false)
const leaderboard = ref<LeaderboardRecord[]>([])

let gameTimer: number | null = null
let spawnTimer: number | null = null

// 加载排行榜
const loadLeaderboard = () => {
  try {
    const saved = localStorage.getItem('garbage-leaderboard')
    if (saved) {
      leaderboard.value = JSON.parse(saved)
    }
  } catch (e) {
    leaderboard.value = []
  }
}

// 保存排行榜
const saveToLeaderboard = () => {
  const record: LeaderboardRecord = {
    score: stats.value.score,
    maxCombo: stats.value.maxCombo,
    difficulty: stats.value.difficulty,
    date: new Date().toLocaleDateString()
  }
  
  leaderboard.value.push(record)
  leaderboard.value.sort((a, b) => b.score - a.score)
  leaderboard.value = leaderboard.value.slice(0, 10)
  
  const oldTopScore = leaderboard.value[1]?.score || 0
  isNewRecord.value = record.score > oldTopScore
  
  localStorage.setItem('garbage-leaderboard', JSON.stringify(leaderboard.value))
}

const startGame = () => {
  gameStatus.value = GameStatus.PLAYING
  stats.value = {
    score: 0,
    combo: 0,
    maxCombo: 0,
    timeLeft: 60,
    difficulty: 1,
    correctCount: 0,
    wrongCount: 0
  }
  activeItems.value = []
  floatingTexts.value = []
  isNewRecord.value = false
  
  spawnInitialItems()
  startTimers()
}

const spawnInitialItems = () => {
  for (let i = 0; i < 3; i++) {
    spawnNewItem()
  }
}

const spawnNewItem = () => {
  const randomItem = garbageItems[Math.floor(Math.random() * garbageItems.length)]
  const maxX = 700
  const maxY = 250
  
  const newItem: ActiveGarbageItem = {
    id: `${randomItem.id}-${Date.now()}-${Math.random()}`,
    name: randomItem.name,
    type: randomItem.type,
    image: randomItem.image,
    x: 50 + Math.random() * maxX,
    y: 50 + Math.random() * maxY
  }
  
  activeItems.value.push(newItem)
  
  if (activeItems.value.length > 5 + stats.value.difficulty) {
    activeItems.value.shift()
  }
}

const startTimers = () => {
  if (gameTimer) clearInterval(gameTimer)
  if (spawnTimer) clearInterval(spawnTimer)
  
  gameTimer = window.setInterval(() => {
    if (stats.value.timeLeft > 0) {
      stats.value.timeLeft--
      
      if (stats.value.timeLeft % 15 === 0 && stats.value.difficulty < 5) {
        stats.value.difficulty++
      }
    } else {
      endGame()
    }
  }, 1000)
  
  spawnTimer = window.setInterval(() => {
    if (gameStatus.value === GameStatus.PLAYING) {
      spawnNewItem()
    }
  }, Math.max(2000 - stats.value.difficulty * 200, 800))
}

const stopTimers = () => {
  if (gameTimer) {
    clearInterval(gameTimer)
    gameTimer = null
  }
  if (spawnTimer) {
    clearInterval(spawnTimer)
    spawnTimer = null
  }
}

const endGame = () => {
  gameStatus.value = GameStatus.FINISHED
  stopTimers()
  saveToLeaderboard()
}

const handleDragStart = (item: ActiveGarbageItem, event: DragEvent) => {
  draggingItem.value = item
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
  }
}

const handleDragEnd = () => {
  draggingItem.value = null
  activeBin.value = null
}

const handleBinClick = (binType: string) => {
  if (activeItems.value.length > 0) {
    const item = activeItems.value[0]
    processClassification(item, binType)
  }
}

const handleDrop = (binType: string) => {
  activeBin.value = null
  if (draggingItem.value) {
    processClassification(draggingItem.value, binType)
    draggingItem.value = null
  }
}

const processClassification = (item: ActiveGarbageItem, binType: string) => {
  const centerX = window.innerWidth / 2
  const centerY = 200
  
  if (item.type === binType) {
    stats.value.combo++
    stats.value.maxCombo = Math.max(stats.value.maxCombo, stats.value.combo)
    stats.value.correctCount++
    
    const baseScore = 10
    const comboBonus = Math.min(stats.value.combo, 10)
    stats.value.score += baseScore + comboBonus * 2
    stats.value.timeLeft = Math.min(stats.value.timeLeft + 2, 99)
    
    addFloatingText(`+${baseScore + comboBonus * 2}`, 'success', centerX, centerY)
    addFloatingText('+2s', 'bonus', centerX + 50, centerY + 30)
    
    flashEffect.value = true
    setTimeout(() => flashEffect.value = false, 200)
    
    playSound('correct')
  } else {
    stats.value.combo = 0
    stats.value.wrongCount++
    stats.value.timeLeft = Math.max(stats.value.timeLeft - 5, 0)
    
    addFloatingText('-5s', 'error', centerX, centerY)
    
    shakeEffect.value = true
    showErrorBorder.value = true
    setTimeout(() => {
      shakeEffect.value = false
      showErrorBorder.value = false
    }, 500)
    
    playSound('wrong')
  }
  
  const index = activeItems.value.findIndex(i => i.id === item.id)
  if (index > -1) {
    activeItems.value.splice(index, 1)
  }
}

const addFloatingText = (text: string, type: 'success' | 'error' | 'bonus', x: number, y: number) => {
  const float: FloatingText = {
    id: `float-${Date.now()}-${Math.random()}`,
    text,
    type,
    x,
    y
  }
  floatingTexts.value.push(float)
  setTimeout(() => {
    const index = floatingTexts.value.findIndex(f => f.id === float.id)
    if (index > -1) {
      floatingTexts.value.splice(index, 1)
    }
  }, 1000)
}

const playSound = (type: 'correct' | 'wrong') => {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()
    
    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)
    
    if (type === 'correct') {
      oscillator.frequency.setValueAtTime(880, audioContext.currentTime)
      oscillator.frequency.setValueAtTime(1100, audioContext.currentTime + 0.1)
    } else {
      oscillator.frequency.setValueAtTime(200, audioContext.currentTime)
      oscillator.frequency.setValueAtTime(150, audioContext.currentTime + 0.1)
    }
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2)
    
    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.2)
  } catch (e) {}
}

loadLeaderboard()

onUnmounted(() => {
  stopTimers()
})
</script>

<style scoped>
.challenge-mode {
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  position: relative;
  overflow: hidden;
}

.challenge-mode.shake {
  animation: shake 0.5s ease-in-out;
}

.challenge-mode.screenFlash {
  animation: flash 0.2s ease-in-out;
}

.challenge-mode.errorBorder::before {
  content: '';
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border: 8px solid #e74c3c;
  pointer-events: none;
  z-index: 100;
  animation: borderPulse 0.5s ease-in-out;
}

.mode-select {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 20px;
}

.mode-card {
  background: linear-gradient(145deg, #2a2a4a, #1a1a3a);
  padding: 50px;
  border-radius: 30px;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  border: 2px solid rgba(255, 255, 255, 0.1);
  max-width: 500px;
  width: 100%;
}

.mode-card h1 {
  color: #f39c12;
  font-size: 2.5em;
  margin-bottom: 15px;
  text-shadow: 0 0 20px rgba(243, 156, 18, 0.5);
}

.mode-desc {
  color: #bdc3c7;
  font-size: 1.1em;
  margin-bottom: 25px;
}

.mode-rules {
  background: rgba(0, 0, 0, 0.3);
  border-radius: 15px;
  padding: 20px;
  margin-bottom: 30px;
  text-align: left;
}

.rule-item {
  color: #ecf0f1;
  margin: 10px 0;
  font-size: 1.05em;
}

.btn {
  padding: 15px 40px;
  border: none;
  border-radius: 25px;
  font-size: 18px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
  margin: 10px;
}

.btn-challenge {
  background: linear-gradient(135deg, #e74c3c, #c0392b);
  color: white;
  width: 100%;
  box-shadow: 0 5px 20px rgba(231, 76, 60, 0.4);
}

.btn-challenge:hover {
  transform: translateY(-3px) scale(1.02);
  box-shadow: 0 10px 30px rgba(231, 76, 60, 0.6);
}

.btn-back {
  background: linear-gradient(135deg, #3498db, #2980b9);
  color: white;
  width: 100%;
}

.leaderboard-preview {
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.leaderboard-preview h3 {
  color: #f39c12;
  margin-bottom: 10px;
}

.top-score {
  color: #fff;
  font-size: 2em;
  font-weight: bold;
}

.game-playing {
  padding: 20px;
  max-width: 900px;
  margin: 0 auto;
}

.game-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 15px;
  background: rgba(0, 0, 0, 0.4);
  padding: 15px 25px;
  border-radius: 20px;
}

.timer-container {
  flex: 1;
  margin-right: 20px;
}

.timer-bar-container {
  height: 12px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  overflow: hidden;
  margin-bottom: 5px;
}

.timer-bar {
  height: 100%;
  background: linear-gradient(90deg, #27ae60, #2ecc71);
  border-radius: 6px;
  transition: width 0.3s ease;
}

.timer-bar.warning {
  background: linear-gradient(90deg, #f39c12, #e67e22);
  animation: pulse 1s infinite;
}

.timer-bar.critical {
  background: linear-gradient(90deg, #e74c3c, #c0392b);
  animation: pulse 0.5s infinite;
}

.timer-text {
  color: #fff;
  font-weight: bold;
  font-size: 1.2em;
}

.timer-text.warning {
  color: #e74c3c;
  animation: pulse 0.5s infinite;
}

.score-display, .combo-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 20px;
}

.score-label, .combo-label {
  color: #95a5a6;
  font-size: 0.9em;
}

.score-value {
  color: #f1c40f;
  font-size: 2em;
  font-weight: bold;
}

.combo-value {
  color: #e74c3c;
  font-size: 2.5em;
  font-weight: bold;
  animation: comboPulse 0.5s ease;
}

.difficulty-bar {
  background: linear-gradient(90deg, #9b59b6, #8e44ad);
  color: white;
  text-align: center;
  padding: 8px;
  border-radius: 10px;
  font-weight: bold;
  margin-bottom: 20px;
}

.garbage-area {
  position: relative;
  height: 350px;
  background: linear-gradient(180deg, rgba(52, 152, 219, 0.2), rgba(46, 204, 113, 0.1));
  border-radius: 20px;
  margin-bottom: 20px;
  border: 2px dashed rgba(255, 255, 255, 0.2);
}

.garbage-card {
  position: absolute;
  width: 90px;
  height: 90px;
  background: linear-gradient(145deg, #ffffff, #f0f0f0);
  border-radius: 15px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: grab;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
  transition: all 0.3s ease;
  user-select: none;
  z-index: 10;
}

.garbage-card:hover {
  transform: scale(1.1);
  z-index: 20;
}

.garbage-card.dragging {
  opacity: 0.7;
  transform: scale(1.15) rotate(8deg);
  cursor: grabbing;
  z-index: 30;
}

.card-icon {
  font-size: 2.5em;
  margin-bottom: 5px;
}

.card-name {
  font-size: 12px;
  font-weight: bold;
  color: #2c3e50;
  text-align: center;
}

.bins-area {
  display: flex;
  justify-content: space-around;
  gap: 15px;
}

.trash-bin-challenge {
  flex: 1;
  position: relative;
  height: 130px;
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
  overflow: hidden;
}

.trash-bin-challenge:hover {
  transform: translateY(-5px);
}

.trash-bin-challenge.active {
  transform: scale(1.08);
  box-shadow: 0 0 30px rgba(255, 255, 255, 0.5);
}

.bin-icon {
  font-size: 2.5em;
  margin-bottom: 5px;
  position: relative;
  z-index: 2;
}

.bin-name {
  font-size: 14px;
  font-weight: bold;
  color: white;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
  position: relative;
  z-index: 2;
}

.fire-container {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: flex-end;
  pointer-events: none;
}

.fire {
  width: 30px;
  height: 50px;
  background: linear-gradient(to top, #ff4500, #ff6347, #ffd700);
  border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%;
  margin: 0 5px;
  animation: fireFlicker 0.3s ease-in-out infinite alternate;
  opacity: 0.8;
}

.fire:nth-child(2) {
  animation-delay: 0.1s;
  height: 60px;
}

.fire:nth-child(3) {
  animation-delay: 0.2s;
  height: 45px;
}

.floating-text {
  position: absolute;
  font-weight: bold;
  font-size: 24px;
  pointer-events: none;
  z-index: 100;
}

.floating-text.success {
  color: #2ecc71;
  text-shadow: 0 2px 10px rgba(46, 204, 113, 0.8);
}

.floating-text.error {
  color: #e74c3c;
  text-shadow: 0 2px 10px rgba(231, 76, 60, 0.8);
}

.floating-text.bonus {
  color: #f39c12;
  text-shadow: 0 2px 10px rgba(243, 156, 18, 0.8);
}

.float-enter-active,
.float-leave-active {
  transition: all 1s ease;
}

.float-enter-from {
  opacity: 0;
  transform: translateY(0) scale(0.5);
}

.float-leave-to {
  opacity: 0;
  transform: translateY(-80px) scale(1.5);
}

.game-finished {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 20px;
}

.result-card-challenge {
  background: linear-gradient(145deg, #2a2a4a, #1a1a3a);
  padding: 40px;
  border-radius: 30px;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  border: 2px solid rgba(255, 255, 255, 0.1);
  max-width: 450px;
  width: 100%;
}

.result-card-challenge h2 {
  color: #fff;
  font-size: 2em;
  margin-bottom: 30px;
}

.final-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
  margin-bottom: 20px;
}

.stat-item {
  background: rgba(0, 0, 0, 0.3);
  padding: 15px;
  border-radius: 15px;
  display: flex;
  flex-direction: column;
}

.stat-label {
  color: #95a5a6;
  font-size: 0.9em;
  margin-bottom: 5px;
}

.stat-value {
  font-size: 1.8em;
  font-weight: bold;
}

.stat-value.score { color: #f1c40f; }
.stat-value.combo { color: #e74c3c; }
.stat-value.correct { color: #2ecc71; }
.stat-value.difficulty { color: #9b59b6; }

.new-record {
  background: linear-gradient(90deg, #f39c12, #e67e22);
  color: white;
  padding: 10px 20px;
  border-radius: 25px;
  font-weight: bold;
  font-size: 1.2em;
  margin: 20px 0;
  animation: pulse 1s infinite;
}

.action-buttons {
  display: flex;
  gap: 10px;
  margin: 20px 0;
}

.btn-retry, .btn-home {
  flex: 1;
  padding: 15px;
  font-size: 16px;
}

.btn-retry {
  background: linear-gradient(135deg, #27ae60, #2ecc71);
  color: white;
}

.btn-home {
  background: linear-gradient(135deg, #3498db, #2980b9);
  color: white;
}

.leaderboard {
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.leaderboard h3 {
  color: #f39c12;
  margin-bottom: 15px;
}

.leaderboard-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 15px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 10px;
  margin: 5px 0;
}

.rank {
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f39c12;
  border-radius: 50%;
  color: white;
  font-weight: bold;
}

.leaderboard-item:nth-child(2) .rank { background: #95a5a6; }
.leaderboard-item:nth-child(3) .rank { background: #cd7f32; }

.record-score {
  color: #fff;
  font-weight: bold;
}

.record-date {
  color: #7f8c8d;
  font-size: 0.9em;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
  20%, 40%, 60%, 80% { transform: translateX(5px); }
}

@keyframes flash {
  0% { background-color: rgba(46, 204, 113, 0.3); }
  100% { background-color: transparent; }
}

@keyframes borderPulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

@keyframes comboPulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.3); }
  100% { transform: scale(1); }
}

@keyframes fireFlicker {
  0% { transform: scaleY(0.8) skewX(-2deg); }
  100% { transform: scaleY(1.2) skewX(2deg); }
}

@media (max-width: 768px) {
  .mode-card {
    padding: 30px 20px;
  }
  
  .game-header {
    flex-wrap: wrap;
    gap: 10px;
  }
  
  .timer-container {
    width: 100%;
    margin-right: 0;
  }
  
  .bins-area {
    flex-wrap: wrap;
  }
  
  .trash-bin-challenge {
    min-width: calc(50% - 10px);
  }
  
  .final-stats {
    grid-template-columns: 1fr;
  }
}
</style>
