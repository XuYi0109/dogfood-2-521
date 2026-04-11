<template>
  <div class="challenge-mode" :class="{ 'shake': isShaking, 'flash-correct': flashCorrect, 'flash-wrong': flashWrong }">
    <div class="game-header">
      <h1>限时挑战模式</h1>
      <p>在规定时间内尽可能多地正确分类垃圾！</p>
    </div>

    <div v-if="gameStatus === GameStatus.READY" class="ready-screen">
      <div class="rules-card">
        <h2>游戏规则</h2>
        <ul>
          <li>初始时间：<strong>60秒</strong></li>
          <li>正确分类：<strong>+2秒</strong>，获得分数</li>
          <li>错误分类：<strong>-5秒</strong>，连击中断</li>
          <li>连续正确：<strong>连击加成</strong>，分数翻倍</li>
          <li>时间耗尽游戏结束</li>
        </ul>
        <button @click="startGame" class="btn btn-start">开始挑战</button>
      </div>
      <div class="high-scores" v-if="highScores.length > 0">
        <h3>排行榜</h3>
        <div class="score-list">
          <div v-for="(score, index) in highScores" :key="index" class="score-item">
            <span class="rank">{{ index + 1 }}</span>
            <span class="score">{{ score.score }}分</span>
            <span class="combo">{{ score.maxCombo }}连击</span>
            <span class="date">{{ score.date }}</span>
          </div>
        </div>
      </div>
    </div>

    <template v-else-if="gameStatus === GameStatus.PLAYING">
      <div class="timer-container">
        <div class="timer-bar" :class="{ 'danger': stats.timeLeft <= 10 }">
          <div class="timer-fill" :style="{ width: timerPercentage + '%' }"></div>
        </div>
        <div class="timer-text" :class="{ 'danger': stats.timeLeft <= 10 }">
          {{ stats.timeLeft }}秒
        </div>
      </div>

      <div class="stats-bar">
        <div class="stat-item score">
          <span class="label">得分</span>
          <span class="value">{{ stats.score }}</span>
          <div v-if="scorePopup" class="score-popup" :class="scorePopup.type">
            {{ scorePopup.text }}
          </div>
        </div>
        <div class="stat-item combo" :class="{ 'on-fire': stats.combo >= 3 }">
          <span class="label">连击</span>
          <span class="value">{{ stats.combo }}</span>
          <div v-if="stats.combo >= 3" class="fire-effect">🔥</div>
        </div>
        <div class="stat-item correct">
          <span class="label">正确</span>
          <span class="value">{{ stats.correct }}</span>
        </div>
        <div class="stat-item wrong">
          <span class="label">错误</span>
          <span class="value">{{ stats.wrong }}</span>
        </div>
      </div>

      <div class="game-area">
        <div class="current-item" v-if="currentItem">
          <div class="item-card" :class="{ 'item-correct': showCorrect, 'item-wrong': showWrong }">
            <div class="item-emoji">{{ currentItem.image }}</div>
            <div class="item-name">{{ currentItem.name }}</div>
          </div>
        </div>

        <div class="bins-container">
          <div
            v-for="bin in trashBins"
            :key="bin.type"
            class="trash-bin"
            :class="{ 'on-fire': stats.combo >= 3, 'bin-active': activeBin === bin.type }"
            :style="{ backgroundColor: bin.color }"
            @click="handleBinClick(bin.type)"
            @dragover.prevent
            @drop="handleDrop(bin.type)"
          >
            <div class="bin-icon">{{ bin.icon }}</div>
            <div class="bin-name">{{ bin.name }}</div>
            <div v-if="stats.combo >= 3" class="fire-particles">
              <span v-for="i in 5" :key="i" class="particle">🔥</span>
            </div>
          </div>
        </div>

        <div class="next-items">
          <span class="label">下一个：</span>
          <div class="next-item" v-for="item in nextItems" :key="item.id">
            {{ item.image }}
          </div>
        </div>
      </div>
    </template>

    <div v-else-if="gameStatus === GameStatus.FINISHED" class="game-over">
      <div class="result-card">
        <h2>挑战结束！</h2>
        <div class="result-stats">
          <div class="result-item highlight">
            <span>最终得分</span>
            <span class="big-value">{{ stats.score }}</span>
          </div>
          <div class="result-item">
            <span>最高连击</span>
            <span>{{ stats.maxCombo }}</span>
          </div>
          <div class="result-item">
            <span>正确分类</span>
            <span>{{ stats.correct }}</span>
          </div>
          <div class="result-item">
            <span>错误分类</span>
            <span>{{ stats.wrong }}</span>
          </div>
          <div class="result-item">
            <span>准确率</span>
            <span>{{ accuracy }}%</span>
          </div>
        </div>
        <div v-if="isNewHighScore" class="new-record">
          🎉 新纪录！
        </div>
        <div class="result-actions">
          <button @click="startGame" class="btn btn-restart">再来一局</button>
          <button @click="backToMenu" class="btn btn-back">返回主菜单</button>
        </div>
      </div>
    </div>

    <div class="time-popup" v-if="timePopup">
      {{ timePopup }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue'
import { trashBins, challengeConfig, getRandomItem, getHighScores, saveHighScore } from '@/data/garbageData'
import { GameStatus } from '@/types/game'
import type { GarbageItem, ChallengeStats, GarbageType, HighScore } from '@/types/game'

const emit = defineEmits<{
  back: []
}>()

const gameStatus = ref<GameStatus>(GameStatus.READY)
const stats = ref<ChallengeStats>({
  score: 0,
  combo: 0,
  maxCombo: 0,
  correct: 0,
  wrong: 0,
  timeLeft: challengeConfig.initialTime
})

const currentItem = ref<GarbageItem | null>(null)
const nextItems = ref<GarbageItem[]>([])
const highScores = ref<HighScore[]>([])

const isShaking = ref(false)
const flashCorrect = ref(false)
const flashWrong = ref(false)
const showCorrect = ref(false)
const showWrong = ref(false)
const activeBin = ref<string | null>(null)
const scorePopup = ref<{ text: string; type: string } | null>(null)
const timePopup = ref<string | null>(null)
const isNewHighScore = ref(false)

let gameTimer: number | null = null
let audioContext: AudioContext | null = null

const timerPercentage = computed(() => {
  return (stats.value.timeLeft / challengeConfig.initialTime) * 100
})

const accuracy = computed(() => {
  const total = stats.value.correct + stats.value.wrong
  if (total === 0) return 0
  return Math.round((stats.value.correct / total) * 100)
})

const playSound = (type: 'correct' | 'wrong') => {
  try {
    if (!audioContext) {
      audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    }
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()
    
    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)
    
    if (type === 'correct') {
      oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime)
      oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.1)
      oscillator.frequency.setValueAtTime(783.99, audioContext.currentTime + 0.2)
    } else {
      oscillator.frequency.setValueAtTime(200, audioContext.currentTime)
      oscillator.frequency.setValueAtTime(150, audioContext.currentTime + 0.1)
    }
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3)
    
    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.3)
  } catch (e) {
    console.log('Audio not supported')
  }
}

const generateNextItems = () => {
  while (nextItems.value.length < 3) {
    nextItems.value.push(getRandomItem())
  }
}

const loadNextItem = () => {
  if (nextItems.value.length > 0) {
    currentItem.value = nextItems.value.shift()!
    generateNextItems()
  }
}

const showScorePopup = (text: string, type: string) => {
  scorePopup.value = { text, type }
  setTimeout(() => {
    scorePopup.value = null
  }, 800)
}

const showTimePopup = (text: string) => {
  timePopup.value = text
  setTimeout(() => {
    timePopup.value = null
  }, 800)
}

const handleCorrect = () => {
  stats.value.correct++
  stats.value.combo++
  if (stats.value.combo > stats.value.maxCombo) {
    stats.value.maxCombo = stats.value.combo
  }
  
  const comboBonus = Math.floor(stats.value.combo / 3) * challengeConfig.comboMultiplier
  const points = Math.floor(challengeConfig.baseScore * (1 + comboBonus))
  stats.value.score += points
  stats.value.timeLeft = Math.min(stats.value.timeLeft + challengeConfig.timeBonus, 99)
  
  playSound('correct')
  showScorePopup(`+${points}`, 'correct')
  showTimePopup(`+${challengeConfig.timeBonus}s`)
  
  flashCorrect.value = true
  showCorrect.value = true
  activeBin.value = currentItem.value!.type
  
  setTimeout(() => {
    flashCorrect.value = false
    showCorrect.value = false
    activeBin.value = null
    loadNextItem()
  }, 300)
}

const handleWrong = () => {
  stats.value.wrong++
  stats.value.combo = 0
  stats.value.timeLeft = Math.max(0, stats.value.timeLeft - challengeConfig.timePenalty)
  
  playSound('wrong')
  showScorePopup('错误!', 'wrong')
  showTimePopup(`-${challengeConfig.timePenalty}s`)
  
  flashWrong.value = true
  showWrong.value = true
  isShaking.value = true
  
  setTimeout(() => {
    flashWrong.value = false
    showWrong.value = false
    isShaking.value = false
    loadNextItem()
  }, 500)
}

const handleBinClick = (binType: GarbageType) => {
  if (!currentItem.value) return
  
  if (currentItem.value.type === binType) {
    handleCorrect()
  } else {
    handleWrong()
  }
}

const handleDrop = (binType: GarbageType) => {
  handleBinClick(binType)
}

const startGame = () => {
  gameStatus.value = GameStatus.PLAYING
  stats.value = {
    score: 0,
    combo: 0,
    maxCombo: 0,
    correct: 0,
    wrong: 0,
    timeLeft: challengeConfig.initialTime
  }
  nextItems.value = []
  generateNextItems()
  loadNextItem()
  isNewHighScore.value = false
  
  if (gameTimer) clearInterval(gameTimer)
  gameTimer = window.setInterval(() => {
    if (stats.value.timeLeft > 0) {
      stats.value.timeLeft--
    } else {
      endGame()
    }
  }, 1000)
}

const endGame = () => {
  gameStatus.value = GameStatus.FINISHED
  if (gameTimer) {
    clearInterval(gameTimer)
    gameTimer = null
  }
  
  const scores = getHighScores()
  if (scores.length === 0 || stats.value.score > scores[0].score) {
    isNewHighScore.value = true
  }
  
  saveHighScore(stats.value.score, stats.value.maxCombo, stats.value.correct)
  highScores.value = getHighScores()
}

const backToMenu = () => {
  emit('back')
}

const loadHighScores = () => {
  highScores.value = getHighScores()
}

onUnmounted(() => {
  if (gameTimer) {
    clearInterval(gameTimer)
  }
})

loadHighScores()
</script>

<style scoped>
.challenge-mode {
  max-width: 900px;
  margin: 0 auto;
  padding: 20px;
  min-height: 100vh;
  position: relative;
  overflow: hidden;
}

.challenge-mode.flash-correct {
  animation: flashGreen 0.3s ease;
}

.challenge-mode.flash-wrong {
  animation: flashRed 0.3s ease;
}

.challenge-mode.shake {
  animation: shake 0.5s ease;
}

@keyframes flashGreen {
  0%, 100% { background-color: transparent; }
  50% { background-color: rgba(39, 174, 96, 0.2); }
}

@keyframes flashRed {
  0%, 100% { background-color: transparent; }
  50% { background-color: rgba(231, 76, 60, 0.3); }
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-10px); }
  40% { transform: translateX(10px); }
  60% { transform: translateX(-10px); }
  80% { transform: translateX(10px); }
}

.game-header {
  text-align: center;
  margin-bottom: 20px;
}

.game-header h1 {
  color: #2c3e50;
  font-size: 2.2em;
  margin-bottom: 5px;
}

.game-header p {
  color: #7f8c8d;
  font-size: 1em;
}

.ready-screen {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 30px;
}

.rules-card {
  background: white;
  padding: 30px;
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  max-width: 400px;
  width: 100%;
}

.rules-card h2 {
  color: #2c3e50;
  margin-bottom: 20px;
  text-align: center;
}

.rules-card ul {
  list-style: none;
  padding: 0;
  margin-bottom: 20px;
}

.rules-card li {
  padding: 10px 0;
  border-bottom: 1px solid #ecf0f1;
  color: #34495e;
}

.rules-card li:last-child {
  border-bottom: none;
}

.rules-card strong {
  color: #3498db;
}

.high-scores {
  background: white;
  padding: 20px;
  border-radius: 15px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
  max-width: 400px;
  width: 100%;
}

.high-scores h3 {
  color: #2c3e50;
  margin-bottom: 15px;
  text-align: center;
}

.score-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.score-item {
  display: flex;
  align-items: center;
  padding: 10px;
  background: #f8f9fa;
  border-radius: 8px;
}

.score-item .rank {
  width: 30px;
  height: 30px;
  background: #3498db;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  margin-right: 10px;
}

.score-item .score {
  flex: 1;
  font-weight: bold;
  color: #2c3e50;
}

.score-item .combo {
  color: #e74c3c;
  margin-right: 10px;
}

.score-item .date {
  color: #95a5a6;
  font-size: 0.85em;
}

.btn {
  padding: 12px 30px;
  border: none;
  border-radius: 25px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
  margin: 5px;
}

.btn-start {
  background: linear-gradient(135deg, #e74c3c, #c0392b);
  color: white;
  width: 100%;
}

.btn-start:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(231, 76, 60, 0.4);
}

.btn-restart {
  background: linear-gradient(135deg, #3498db, #2980b9);
  color: white;
}

.btn-back {
  background: linear-gradient(135deg, #95a5a6, #7f8c8d);
  color: white;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
}

.timer-container {
  position: relative;
  margin-bottom: 20px;
}

.timer-bar {
  height: 20px;
  background: #ecf0f1;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.1);
}

.timer-bar.danger {
  animation: pulse 0.5s ease infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.timer-fill {
  height: 100%;
  background: linear-gradient(90deg, #27ae60, #2ecc71);
  transition: width 0.3s ease;
  border-radius: 10px;
}

.timer-bar.danger .timer-fill {
  background: linear-gradient(90deg, #e74c3c, #c0392b);
}

.timer-text {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  font-weight: bold;
  color: #2c3e50;
  font-size: 14px;
}

.timer-text.danger {
  color: #e74c3c;
  animation: blink 0.5s ease infinite;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.stats-bar {
  display: flex;
  justify-content: center;
  gap: 15px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.stat-item {
  background: white;
  padding: 12px 20px;
  border-radius: 12px;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 80px;
  position: relative;
}

.stat-item .label {
  font-size: 12px;
  color: #7f8c8d;
  margin-bottom: 5px;
}

.stat-item .value {
  font-size: 24px;
  font-weight: bold;
  color: #2c3e50;
}

.stat-item.score .value {
  color: #3498db;
}

.stat-item.combo .value {
  color: #e74c3c;
}

.stat-item.correct .value {
  color: #27ae60;
}

.stat-item.wrong .value {
  color: #e74c3c;
}

.stat-item.on-fire {
  background: linear-gradient(135deg, #ff6b6b, #ee5a24);
  animation: fireGlow 0.5s ease infinite alternate;
}

.stat-item.on-fire .label,
.stat-item.on-fire .value {
  color: white;
}

@keyframes fireGlow {
  from { box-shadow: 0 0 10px rgba(255, 107, 107, 0.5); }
  to { box-shadow: 0 0 20px rgba(255, 107, 107, 0.8); }
}

.fire-effect {
  position: absolute;
  top: -10px;
  right: -10px;
  font-size: 20px;
  animation: fireFloat 0.5s ease infinite alternate;
}

@keyframes fireFloat {
  from { transform: translateY(0) scale(1); }
  to { transform: translateY(-5px) scale(1.2); }
}

.score-popup {
  position: absolute;
  top: -20px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 18px;
  font-weight: bold;
  animation: scoreFloat 0.8s ease forwards;
  white-space: nowrap;
}

.score-popup.correct {
  color: #27ae60;
}

.score-popup.wrong {
  color: #e74c3c;
}

@keyframes scoreFloat {
  0% { opacity: 1; transform: translateX(-50%) translateY(0); }
  100% { opacity: 0; transform: translateX(-50%) translateY(-30px); }
}

.game-area {
  background: linear-gradient(180deg, #87CEEB 0%, #E0F7FA 100%);
  border-radius: 20px;
  padding: 30px;
  min-height: 400px;
  position: relative;
}

.current-item {
  display: flex;
  justify-content: center;
  margin-bottom: 40px;
}

.item-card {
  background: white;
  padding: 30px 50px;
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
  text-align: center;
  transition: all 0.3s ease;
}

.item-card.item-correct {
  animation: correctPop 0.3s ease;
  border: 3px solid #27ae60;
}

.item-card.item-wrong {
  animation: wrongShake 0.5s ease;
  border: 3px solid #e74c3c;
}

@keyframes correctPop {
  0% { transform: scale(1); }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); }
}

@keyframes wrongShake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-10px); }
  75% { transform: translateX(10px); }
}

.item-emoji {
  font-size: 4em;
  margin-bottom: 10px;
}

.item-name {
  font-size: 1.5em;
  font-weight: bold;
  color: #2c3e50;
}

.bins-container {
  display: flex;
  justify-content: center;
  gap: 20px;
  flex-wrap: wrap;
  margin-bottom: 30px;
}

.trash-bin {
  width: 140px;
  height: 160px;
  border-radius: 15px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
  position: relative;
  overflow: hidden;
}

.trash-bin:hover {
  transform: translateY(-5px) scale(1.05);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
}

.trash-bin.bin-active {
  transform: scale(1.1);
  box-shadow: 0 0 30px rgba(255, 255, 255, 0.5);
}

.trash-bin.on-fire {
  animation: binFire 0.3s ease infinite alternate;
}

@keyframes binFire {
  from { box-shadow: 0 0 20px rgba(255, 107, 107, 0.5); }
  to { box-shadow: 0 0 40px rgba(255, 107, 107, 0.8); }
}

.bin-icon {
  font-size: 3em;
  margin-bottom: 10px;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
}

.bin-name {
  font-size: 14px;
  font-weight: bold;
  color: white;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
}

.fire-particles {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 30px;
  display: flex;
  justify-content: space-around;
}

.fire-particles .particle {
  animation: particleRise 0.8s ease infinite;
  font-size: 16px;
}

.fire-particles .particle:nth-child(2) { animation-delay: 0.1s; }
.fire-particles .particle:nth-child(3) { animation-delay: 0.2s; }
.fire-particles .particle:nth-child(4) { animation-delay: 0.3s; }
.fire-particles .particle:nth-child(5) { animation-delay: 0.4s; }

@keyframes particleRise {
  0% { transform: translateY(0) scale(1); opacity: 1; }
  100% { transform: translateY(-20px) scale(0.5); opacity: 0; }
}

.next-items {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.next-items .label {
  color: #7f8c8d;
  font-size: 14px;
}

.next-item {
  font-size: 1.5em;
  background: rgba(255, 255, 255, 0.8);
  padding: 8px 12px;
  border-radius: 10px;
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
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
}

.result-card h2 {
  color: #2c3e50;
  margin-bottom: 20px;
  font-size: 2em;
}

.result-stats {
  margin-bottom: 20px;
}

.result-item {
  display: flex;
  justify-content: space-between;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 10px;
  margin-bottom: 10px;
}

.result-item.highlight {
  background: linear-gradient(135deg, #3498db, #2980b9);
  color: white;
}

.result-item.highlight span {
  color: white;
}

.result-item .big-value {
  font-size: 1.5em;
  font-weight: bold;
}

.new-record {
  background: linear-gradient(135deg, #f39c12, #e67e22);
  color: white;
  padding: 15px;
  border-radius: 10px;
  font-size: 1.3em;
  font-weight: bold;
  margin-bottom: 20px;
  animation: recordPulse 0.5s ease infinite alternate;
}

@keyframes recordPulse {
  from { transform: scale(1); }
  to { transform: scale(1.05); }
}

.result-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.time-popup {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 2em;
  font-weight: bold;
  color: #e74c3c;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
  animation: timePopupAnim 0.8s ease forwards;
  z-index: 100;
}

@keyframes timePopupAnim {
  0% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -100%) scale(1.5); }
}

@media (max-width: 768px) {
  .challenge-mode {
    padding: 10px;
  }
  
  .game-header h1 {
    font-size: 1.8em;
  }
  
  .stats-bar {
    gap: 10px;
  }
  
  .stat-item {
    padding: 8px 15px;
    min-width: 70px;
  }
  
  .stat-item .value {
    font-size: 20px;
  }
  
  .bins-container {
    gap: 10px;
  }
  
  .trash-bin {
    width: 80px;
    height: 100px;
  }
  
  .bin-icon {
    font-size: 2em;
  }
  
  .bin-name {
    font-size: 11px;
  }
  
  .item-card {
    padding: 20px 30px;
  }
  
  .item-emoji {
    font-size: 3em;
  }
  
  .item-name {
    font-size: 1.2em;
  }
}
</style>
