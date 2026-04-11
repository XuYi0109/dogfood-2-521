<template>
  <div class="challenge-mode" :class="{ 'screen-shake': isShaking, 'screen-flash': isFlashing }">
    <!-- 顶部倒计时条 -->
    <div class="timer-bar-container">
      <div 
        class="timer-bar" 
        :class="{ 'timer-critical': gameStats.timeLeft <= 10 }"
        :style="{ width: timerPercentage + '%' }"
      >
        <span class="timer-text">{{ gameStats.timeLeft }}s</span>
      </div>
    </div>

    <!-- 游戏状态栏 -->
    <div class="status-bar">
      <div class="score-section">
        <div class="score">得分: <span class="score-value">{{ gameStats.score }}</span></div>
        <div class="combo" v-if="combo > 0" :class="{ 'combo-active': combo >= 3 }">
          <span class="combo-fire" v-if="combo >= 3">🔥</span>
          <span class="combo-text">{{ combo }}连击!</span>
          <span class="combo-fire" v-if="combo >= 3">🔥</span>
        </div>
      </div>
      <div class="difficulty">难度: Lv.{{ difficulty }}</div>
    </div>

    <!-- 游戏控制按钮 -->
    <div class="game-controls" v-if="gameStatus !== GameStatus.PLAYING">
      <button v-if="gameStatus === GameStatus.READY" @click="startGameWithSound" class="btn btn-start">
        开始挑战
      </button>
      <button v-if="gameStatus === GameStatus.PAUSED" @click="resumeGameWithSound" class="btn btn-resume">
        继续
      </button>
      <button v-if="gameStatus === GameStatus.FINISHED" @click="restartGameWithSound" class="btn btn-restart">
        再来一局
      </button>
    </div>

    <button v-if="gameStatus === GameStatus.PLAYING" @click="pauseGameWithSound" class="btn-pause-float">
      ⏸️
    </button>

    <!-- 中部垃圾生成区域 -->
    <div class="garbage-area" v-if="gameStatus === GameStatus.PLAYING || gameStatus === GameStatus.PAUSED">
      <TransitionGroup name="garbage-pop">
        <div 
          v-for="item in currentItems" 
          :key="item.id"
          class="garbage-card"
          :class="{ 
            'garbage-correct': correctItems.includes(item.id),
            'garbage-wrong': wrongItems.includes(item.id)
          }"
          @click="selectItem(item)"
        >
          <div class="garbage-icon">{{ item.image }}</div>
          <div class="garbage-name">{{ item.name }}</div>
        </div>
      </TransitionGroup>
      
      <!-- 选中垃圾的高亮边框 -->
      <div v-if="selectedItem" class="selection-indicator">
        已选择: {{ selectedItem.name }}
      </div>
    </div>

    <!-- 底部四个分类垃圾桶 -->
    <div class="bins-area" v-if="gameStatus === GameStatus.PLAYING || gameStatus === GameStatus.PAUSED">
      <div 
        v-for="bin in trashBins" 
        :key="bin.type"
        class="trash-bin"
        :class="{ 
          'bin-combo': combo >= 3,
          'bin-selected': selectedItem && selectedBin === bin.type
        }"
        :style="{ backgroundColor: bin.color }"
        @click="handleBinClick(bin.type)"
      >
        <div class="bin-icon">{{ bin.icon }}</div>
        <div class="bin-name">{{ bin.name }}</div>
        <div class="bin-fire" v-if="combo >= 3">🔥</div>
      </div>
    </div>

    <!-- 浮动文字效果 -->
    <TransitionGroup name="float-text">
      <div 
        v-for="text in floatingTexts" 
        :key="text.id"
        class="floating-text"
        :class="'text-' + text.type"
        :style="{ left: text.x + 'px', top: text.y + 'px' }"
      >
        {{ text.text }}
      </div>
    </TransitionGroup>

    <!-- 暂停界面 -->
    <div v-if="gameStatus === GameStatus.PAUSED" class="pause-overlay">
      <div class="pause-modal">
        <h2>游戏暂停</h2>
        <button @click="resumeGame" class="btn btn-resume">继续游戏</button>
      </div>
    </div>

    <!-- 游戏结束界面 -->
    <div v-if="gameStatus === GameStatus.FINISHED" class="game-over-overlay">
      <div class="result-card">
        <h2>挑战结束!</h2>
        <div class="result-stats">
          <div class="stat-item">
            <span class="stat-label">最终得分</span>
            <span class="stat-value score-highlight">{{ gameStats.score }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">最高连击</span>
            <span class="stat-value combo-highlight">{{ maxCombo }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">正确分类</span>
            <span class="stat-value">{{ gameStats.correct }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">错误分类</span>
            <span class="stat-value wrong-highlight">{{ gameStats.wrong }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">准确率</span>
            <span class="stat-value">{{ calculateAccuracy() }}%</span>
          </div>
        </div>
        
        <!-- 排行榜 -->
        <div class="leaderboard-section">
          <h3>🏆 排行榜</h3>
          <div class="leaderboard-list">
            <div 
              v-for="(entry, index) in leaderboard" 
              :key="entry.id"
              class="leaderboard-item"
              :class="{ 'current-score': entry.isCurrent }"
            >
              <span class="rank">{{ index + 1 }}</span>
              <span class="score">{{ entry.score }}分</span>
              <span class="combo">{{ entry.maxCombo }}连击</span>
              <span class="date">{{ formatDate(entry.date) }}</span>
            </div>
          </div>
        </div>
        
        <div class="result-actions">
          <button @click="restartGameWithSound" class="btn btn-primary">再来一局</button>
          <button @click="goBackWithSound" class="btn btn-secondary">返回主菜单</button>
        </div>
      </div>
    </div>

    <!-- 准备开始界面 -->
    <div v-if="gameStatus === GameStatus.READY" class="ready-overlay">
      <div class="ready-card">
        <h2>限时挑战模式</h2>
        <div class="rules">
          <h3>游戏规则</h3>
          <ul>
            <li>⏱️ 初始时间: 60秒</li>
            <li>✅ 正确分类: +10分，+2秒</li>
            <li>❌ 错误分类: -5秒</li>
            <li>🔥 连击 > 3: 额外得分加成</li>
            <li>⚡ 难度会随时间提升</li>
          </ul>
        </div>
        <button @click="startGame" class="btn btn-start-large">开始挑战</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue'
import { trashBins, challengeConfig, getRandomItem } from '@/data/garbageData'
import { GameStatus, FeedbackType, GameMode } from '@/types/game'
import type { GarbageItem, ChallengeStats, FloatingText, LeaderboardEntry } from '@/types/game'
import { audioManager } from '@/utils/audio'

const emit = defineEmits<{
  back: []
}>()

// 游戏状态
const gameStatus = ref<GameStatus>(GameStatus.READY)
const gameStats = ref<ChallengeStats>({
  score: 0,
  correct: 0,
  wrong: 0,
  timeLeft: challengeConfig.initialTime,
  totalItems: 0,
  combo: 0,
  maxCombo: 0,
  difficulty: 1
})

// 游戏数据
const currentItems = ref<GarbageItem[]>([])
const correctItems = ref<string[]>([])
const wrongItems = ref<string[]>([])
const selectedItem = ref<GarbageItem | null>(null)
const selectedBin = ref<string | null>(null)
const floatingTexts = ref<FloatingText[]>([])
const leaderboard = ref<(LeaderboardEntry & { isCurrent?: boolean })[]>([])

// 视觉效果状态
const isShaking = ref(false)
const isFlashing = ref(false)
const combo = computed(() => gameStats.value.combo)
const maxCombo = computed(() => gameStats.value.maxCombo)
const difficulty = computed(() => gameStats.value.difficulty)

// 计时器
let gameTimer: number | null = null
let difficultyTimer: number | null = null
let textCleanupTimer: number | null = null

// 计算倒计时百分比
const timerPercentage = computed(() => {
  return (gameStats.value.timeLeft / challengeConfig.initialTime) * 100
})

// 生成唯一ID
const generateId = () => Math.random().toString(36).substr(2, 9)

// 添加浮动文字
const addFloatingText = (text: string, x: number, y: number, type: FeedbackType) => {
  const id = generateId()
  floatingTexts.value.push({
    id,
    text,
    x,
    y,
    type,
    timestamp: Date.now()
  })
}

// 清理浮动文字
const cleanupFloatingTexts = () => {
  const now = Date.now()
  floatingTexts.value = floatingTexts.value.filter(text => now - text.timestamp < 1000)
}

// 生成垃圾队列
const generateGarbageQueue = () => {
  const queueSize = Math.min(3 + Math.floor(gameStats.value.difficulty / 2), 6)
  const usedIds = currentItems.value.map(item => item.id)
  
  while (currentItems.value.length < queueSize) {
    const item = getRandomItem(usedIds)
    item.id = generateId() // 重新生成ID避免重复
    currentItems.value.push(item)
    usedIds.push(item.id)
  }
}

// 选择垃圾
const selectItem = (item: GarbageItem) => {
  if (gameStatus.value !== GameStatus.PLAYING) return
  selectedItem.value = item
}

// 处理垃圾桶点击
const handleBinClick = (binType: string) => {
  if (gameStatus.value !== GameStatus.PLAYING || !selectedItem.value) return
  
  selectedBin.value = binType
  const item = selectedItem.value
  
  // 获取点击位置用于浮动文字
  const binElement = document.querySelector(`[data-bin="${binType}"]`)
  const rect = binElement?.getBoundingClientRect()
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2
  const y = rect ? rect.top : window.innerHeight / 2
  
  if (item.type === binType) {
    // 正确分类
    handleCorrect(item, x, y)
  } else {
    // 错误分类
    handleWrong(item, x, y)
  }
  
  selectedItem.value = null
  selectedBin.value = null
}

// 处理正确分类
const handleCorrect = (item: GarbageItem, x: number, y: number) => {
  correctItems.value.push(item.id)
  
  // 更新连击
  gameStats.value.combo++
  if (gameStats.value.combo > gameStats.value.maxCombo) {
    gameStats.value.maxCombo = gameStats.value.combo
  }
  
  // 计算得分（连击加成）
  let points = challengeConfig.pointsPerCorrect
  if (gameStats.value.combo > 3) {
    const bonus = Math.floor(points * challengeConfig.comboBonus * (gameStats.value.combo - 3))
    points += bonus
  }
  
  gameStats.value.score += points
  gameStats.value.correct++
  gameStats.value.totalItems++
  
  // 增加时间
  gameStats.value.timeLeft = Math.min(
    gameStats.value.timeLeft + challengeConfig.timeBonus,
    challengeConfig.initialTime * 1.5
  )
  
  // 播放音效
  if (gameStats.value.combo > 1 && gameStats.value.combo % 5 === 0) {
    audioManager.playCombo(gameStats.value.combo)
  } else {
    audioManager.playCorrect()
  }
  
  // 视觉反馈
  addFloatingText(`+${points}`, x, y - 50, FeedbackType.CORRECT)
  addFloatingText(`+${challengeConfig.timeBonus}s`, x, y - 80, FeedbackType.TIME_BONUS)
  triggerFlash()
  
  // 移除已分类的垃圾并补充新垃圾
  setTimeout(() => {
    const index = currentItems.value.findIndex(i => i.id === item.id)
    if (index > -1) {
      currentItems.value.splice(index, 1)
      generateGarbageQueue()
    }
  }, 300)
}

// 处理错误分类
const handleWrong = (item: GarbageItem, x: number, y: number) => {
  wrongItems.value.push(item.id)
  
  // 重置连击
  gameStats.value.combo = 0
  gameStats.value.wrong++
  gameStats.value.totalItems++
  
  // 扣除时间
  gameStats.value.timeLeft = Math.max(0, gameStats.value.timeLeft - challengeConfig.timePenalty)
  
  // 播放错误音效
  audioManager.playWrong()
  
  // 视觉反馈
  addFloatingText(`-${challengeConfig.timePenalty}s`, x, y - 50, FeedbackType.TIME_PENALTY)
  triggerShake()
  
  // 标记错误但不移除，让玩家重新分类
  setTimeout(() => {
    wrongItems.value = wrongItems.value.filter(id => id !== item.id)
  }, 500)
}

// 屏幕震动效果
const triggerShake = () => {
  isShaking.value = true
  setTimeout(() => {
    isShaking.value = false
  }, 300)
}

// 屏幕闪光效果
const triggerFlash = () => {
  isFlashing.value = true
  setTimeout(() => {
    isFlashing.value = false
  }, 200)
}

// 提升难度
const increaseDifficulty = () => {
  gameStats.value.difficulty++
  // 重新生成队列以适应新难度
  generateGarbageQueue()
}

// 游戏控制函数
const startGame = () => {
  gameStatus.value = GameStatus.PLAYING
  gameStats.value = {
    score: 0,
    correct: 0,
    wrong: 0,
    timeLeft: challengeConfig.initialTime,
    totalItems: 0,
    combo: 0,
    maxCombo: 0,
    difficulty: 1
  }
  currentItems.value = []
  correctItems.value = []
  wrongItems.value = []
  selectedItem.value = null
  
  // 播放开始音效
  audioManager.playStart()
  
  generateGarbageQueue()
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

const restartGame = () => {
  stopTimer()
  startGame()
}

// 带音效的按钮处理函数
const startGameWithSound = () => {
  audioManager.playClick()
  startGame()
}

const pauseGameWithSound = () => {
  audioManager.playClick()
  pauseGame()
}

const resumeGameWithSound = () => {
  audioManager.playClick()
  resumeGame()
}

const restartGameWithSound = () => {
  audioManager.playClick()
  restartGame()
}

const startTimer = () => {
  if (gameTimer) clearInterval(gameTimer)
  if (difficultyTimer) clearInterval(difficultyTimer)
  if (textCleanupTimer) clearInterval(textCleanupTimer)
  
  gameTimer = window.setInterval(() => {
    if (gameStats.value.timeLeft > 0) {
      gameStats.value.timeLeft--
      // 时间少于10秒时播放警告音效
      if (gameStats.value.timeLeft <= 10 && gameStats.value.timeLeft > 0) {
        audioManager.playTimeWarning()
      }
    } else {
      endGame()
    }
  }, 1000)
  
  // 每15秒提升一次难度
  difficultyTimer = window.setInterval(() => {
    increaseDifficulty()
  }, challengeConfig.difficultyInterval * 1000)
  
  // 清理浮动文字
  textCleanupTimer = window.setInterval(cleanupFloatingTexts, 100)
}

const stopTimer = () => {
  if (gameTimer) {
    clearInterval(gameTimer)
    gameTimer = null
  }
  if (difficultyTimer) {
    clearInterval(difficultyTimer)
    difficultyTimer = null
  }
  if (textCleanupTimer) {
    clearInterval(textCleanupTimer)
    textCleanupTimer = null
  }
}

const endGame = () => {
  gameStatus.value = GameStatus.FINISHED
  stopTimer()
  // 播放游戏结束音效
  audioManager.playGameOver()
  saveScore()
  loadLeaderboard()
}

// 保存分数到本地存储
const saveScore = () => {
  const entry: LeaderboardEntry = {
    id: generateId(),
    score: gameStats.value.score,
    maxCombo: gameStats.value.maxCombo,
    correct: gameStats.value.correct,
    wrong: gameStats.value.wrong,
    date: new Date().toISOString(),
    mode: GameMode.CHALLENGE
  }
  
  const stored = localStorage.getItem('garbageGameLeaderboard')
  const entries: LeaderboardEntry[] = stored ? JSON.parse(stored) : []
  entries.push(entry)
  entries.sort((a, b) => b.score - a.score)
  entries.splice(10) // 只保留前10名
  
  localStorage.setItem('garbageGameLeaderboard', JSON.stringify(entries))
}

// 加载排行榜
const loadLeaderboard = () => {
  const stored = localStorage.getItem('garbageGameLeaderboard')
  const entries: LeaderboardEntry[] = stored ? JSON.parse(stored) : []
  
  // 标记当前分数
  const currentId = entries.find(e => 
    e.score === gameStats.value.score && 
    e.maxCombo === gameStats.value.maxCombo &&
    new Date(e.date).getTime() > Date.now() - 5000
  )?.id
  
  leaderboard.value = entries.map(e => ({
    ...e,
    isCurrent: e.id === currentId
  }))
}

// 计算准确率
const calculateAccuracy = () => {
  const total = gameStats.value.correct + gameStats.value.wrong
  if (total === 0) return 0
  return Math.round((gameStats.value.correct / total) * 100)
}

// 格式化日期
const formatDate = (dateStr: string) => {
  const date = new Date(dateStr)
  return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`
}

// 返回主菜单
const goBack = () => {
  emit('back')
}

const goBackWithSound = () => {
  audioManager.playClick()
  goBack()
}

// 生命周期
onUnmounted(() => {
  stopTimer()
})
</script>

<style scoped>
.challenge-mode {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  position: relative;
  overflow: hidden;
}

/* 倒计时条 */
.timer-bar-container {
  width: 100%;
  height: 50px;
  background: rgba(0, 0, 0, 0.3);
  position: relative;
}

.timer-bar {
  height: 100%;
  background: linear-gradient(90deg, #27ae60, #2ecc71);
  transition: width 0.3s ease, background 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.timer-bar.timer-critical {
  background: linear-gradient(90deg, #e74c3c, #c0392b);
  animation: pulse 0.5s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.timer-text {
  color: white;
  font-size: 24px;
  font-weight: bold;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
}

/* 状态栏 */
.status-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 30px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
}

.score-section {
  display: flex;
  align-items: center;
  gap: 30px;
}

.score {
  color: white;
  font-size: 20px;
}

.score-value {
  color: #f1c40f;
  font-size: 28px;
  font-weight: bold;
  text-shadow: 0 0 10px rgba(241, 196, 15, 0.5);
}

.combo {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #e67e22;
  font-size: 18px;
  font-weight: bold;
  transition: all 0.3s ease;
}

.combo-active {
  color: #e74c3c;
  transform: scale(1.1);
}

.combo-fire {
  font-size: 24px;
  animation: flicker 0.5s infinite alternate;
}

@keyframes flicker {
  0% { opacity: 1; transform: scale(1); }
  100% { opacity: 0.8; transform: scale(1.1); }
}

.difficulty {
  color: #9b59b6;
  font-size: 18px;
  font-weight: bold;
}

/* 游戏控制按钮 */
.game-controls {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 10;
}

.btn {
  padding: 15px 40px;
  font-size: 20px;
  font-weight: bold;
  border: none;
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 2px;
}

.btn-start, .btn-restart {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
}

.btn-resume {
  background: linear-gradient(135deg, #27ae60, #2ecc71);
  color: white;
  box-shadow: 0 10px 30px rgba(39, 174, 96, 0.4);
}

.btn:hover {
  transform: translateY(-3px) scale(1.05);
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.3);
}

.btn-pause-float {
  position: absolute;
  top: 70px;
  right: 20px;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  font-size: 24px;
  cursor: pointer;
  z-index: 5;
  transition: all 0.3s ease;
}

.btn-pause-float:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: scale(1.1);
}

/* 垃圾区域 */
.garbage-area {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 20px;
  padding: 30px;
  position: relative;
}

.garbage-card {
  width: 120px;
  height: 140px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  border: 3px solid transparent;
}

.garbage-card:hover {
  transform: translateY(-10px) scale(1.05);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
  border-color: #3498db;
}

.garbage-card.garbage-correct {
  animation: correctPop 0.5s ease;
  border-color: #27ae60;
}

.garbage-card.garbage-wrong {
  animation: wrongShake 0.5s ease;
  border-color: #e74c3c;
}

@keyframes correctPop {
  0% { transform: scale(1); }
  50% { transform: scale(1.2); }
  100% { transform: scale(0); opacity: 0; }
}

@keyframes wrongShake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-10px); }
  75% { transform: translateX(10px); }
}

.garbage-icon {
  font-size: 50px;
  margin-bottom: 10px;
}

.garbage-name {
  font-size: 14px;
  color: #333;
  font-weight: 600;
}

.selection-indicator {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(52, 152, 219, 0.9);
  color: white;
  padding: 10px 30px;
  border-radius: 30px;
  font-size: 16px;
  font-weight: bold;
}

/* 垃圾桶区域 */
.bins-area {
  display: flex;
  justify-content: center;
  gap: 20px;
  padding: 30px;
  background: rgba(0, 0, 0, 0.2);
}

.trash-bin {
  width: 150px;
  height: 150px;
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}

.trash-bin:hover {
  transform: translateY(-10px) scale(1.05);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
}

.trash-bin.bin-combo {
  animation: binFire 0.5s infinite alternate;
}

.trash-bin.bin-selected {
  border: 4px solid #f1c40f;
  transform: scale(1.1);
}

@keyframes binFire {
  0% { box-shadow: 0 0 20px rgba(231, 76, 60, 0.5); }
  100% { box-shadow: 0 0 40px rgba(231, 76, 60, 0.8), 0 0 60px rgba(241, 196, 15, 0.5); }
}

.bin-icon {
  font-size: 50px;
  margin-bottom: 10px;
}

.bin-name {
  color: white;
  font-size: 14px;
  font-weight: bold;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
}

.bin-fire {
  position: absolute;
  top: -10px;
  font-size: 30px;
  animation: fireFloat 1s infinite alternate;
}

@keyframes fireFloat {
  0% { transform: translateY(0); }
  100% { transform: translateY(-10px); }
}

/* 浮动文字 */
.floating-text {
  position: fixed;
  font-size: 28px;
  font-weight: bold;
  pointer-events: none;
  z-index: 100;
  animation: floatUp 1s ease forwards;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
}

.text-correct {
  color: #27ae60;
}

.text-wrong {
  color: #e74c3c;
}

.text-combo {
  color: #f1c40f;
}

.text-timeBonus {
  color: #3498db;
}

.text-timePenalty {
  color: #e74c3c;
}

@keyframes floatUp {
  0% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
  100% {
    opacity: 0;
    transform: translateY(-100px) scale(1.5);
  }
}

/* 屏幕效果 */
.screen-shake {
  animation: screenShake 0.3s ease;
}

@keyframes screenShake {
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
  20%, 40%, 60%, 80% { transform: translateX(5px); }
}

.screen-flash {
  animation: screenFlash 0.2s ease;
}

@keyframes screenFlash {
  0% { filter: brightness(1.5); }
  100% { filter: brightness(1); }
}

/* 暂停界面 */
.pause-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
}

.pause-modal {
  background: white;
  padding: 40px 60px;
  border-radius: 20px;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.pause-modal h2 {
  margin-bottom: 30px;
  color: #333;
  font-size: 32px;
}

/* 游戏结束界面 */
.game-over-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
  overflow-y: auto;
}

.result-card {
  background: white;
  padding: 40px;
  border-radius: 20px;
  text-align: center;
  max-width: 500px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.result-card h2 {
  font-size: 36px;
  color: #333;
  margin-bottom: 30px;
}

.result-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  margin-bottom: 30px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 10px;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 5px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.score-highlight {
  color: #f1c40f;
  font-size: 32px;
}

.combo-highlight {
  color: #e74c3c;
  font-size: 32px;
}

.wrong-highlight {
  color: #e74c3c;
}

/* 排行榜 */
.leaderboard-section {
  margin: 30px 0;
  text-align: left;
}

.leaderboard-section h3 {
  text-align: center;
  margin-bottom: 15px;
  color: #333;
}

.leaderboard-list {
  max-height: 200px;
  overflow-y: auto;
}

.leaderboard-item {
  display: flex;
  justify-content: space-between;
  padding: 10px;
  border-bottom: 1px solid #eee;
  font-size: 14px;
}

.leaderboard-item.current-score {
  background: #fff3cd;
  border-radius: 5px;
  font-weight: bold;
}

.rank {
  width: 30px;
  font-weight: bold;
  color: #666;
}

.score {
  flex: 1;
  text-align: center;
  color: #f1c40f;
  font-weight: bold;
}

.combo {
  flex: 1;
  text-align: center;
  color: #e74c3c;
}

.date {
  color: #999;
  font-size: 12px;
}

/* 结果操作按钮 */
.result-actions {
  display: flex;
  gap: 15px;
  justify-content: center;
  margin-top: 20px;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
}

.btn-secondary {
  background: #95a5a6;
  color: white;
}

/* 准备开始界面 */
.ready-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
}

.ready-card {
  background: white;
  padding: 50px;
  border-radius: 20px;
  text-align: center;
  max-width: 450px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.ready-card h2 {
  font-size: 36px;
  color: #333;
  margin-bottom: 30px;
}

.rules {
  text-align: left;
  margin-bottom: 30px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 10px;
}

.rules h3 {
  margin-bottom: 15px;
  color: #667eea;
}

.rules ul {
  list-style: none;
  padding: 0;
}

.rules li {
  padding: 8px 0;
  font-size: 16px;
  color: #555;
}

.btn-start-large {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  padding: 20px 60px;
  font-size: 24px;
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
}

.btn-start-large:hover {
  transform: translateY(-5px) scale(1.05);
  box-shadow: 0 20px 40px rgba(102, 126, 234, 0.5);
}

/* 过渡动画 */
.garbage-pop-enter-active,
.garbage-pop-leave-active {
  transition: all 0.3s ease;
}

.garbage-pop-enter-from {
  opacity: 0;
  transform: scale(0);
}

.garbage-pop-leave-to {
  opacity: 0;
  transform: scale(0);
}

.float-text-enter-active,
.float-text-leave-active {
  transition: all 1s ease;
}

.float-text-enter-from,
.float-text-leave-to {
  opacity: 0;
}
</style>
