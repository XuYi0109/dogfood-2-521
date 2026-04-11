<template>
  <div id="app">
    <div v-if="currentMode === null" class="mode-selection">
      <div class="selection-container">
        <h1 class="game-title">垃圾分类小游戏</h1>
        <p class="game-subtitle">学习垃圾分类，保护地球环境</p>
        
        <div class="mode-cards">
          <div class="mode-card classic" @click="selectMode('classic')">
            <div class="card-icon">🎮</div>
            <h2>经典模式</h2>
            <p>拖拽分类，轻松学习</p>
            <ul class="card-features">
              <li>无时间限制</li>
              <li>拖拽操作</li>
              <li>适合初学者</li>
            </ul>
          </div>
          
          <div class="mode-card challenge" @click="selectMode('challenge')">
            <div class="card-icon">⏱️</div>
            <h2>限时挑战</h2>
            <p>紧张刺激，挑战极限</p>
            <ul class="card-features">
              <li>60秒倒计时</li>
              <li>连击加成</li>
              <li>排行榜系统</li>
            </ul>
            <div class="hot-badge">HOT</div>
          </div>
        </div>
      </div>
    </div>
    
    <GarbageGame v-else-if="currentMode === 'classic'" @back="backToMenu" />
    <ChallengeMode v-else-if="currentMode === 'challenge'" @back="backToMenu" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import GarbageGame from '@/components/GarbageGame.vue'
import ChallengeMode from '@/components/ChallengeMode.vue'
import type { GameMode } from '@/types/game'

const currentMode = ref<GameMode | null>(null)

const selectMode = (mode: GameMode) => {
  currentMode.value = mode
}

const backToMenu = () => {
  currentMode.value = null
}
</script>

<style>
#app {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  margin: 0;
  padding: 0;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  padding: 0;
}
</style>

<style scoped>
.mode-selection {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.selection-container {
  text-align: center;
  max-width: 900px;
  width: 100%;
}

.game-title {
  color: white;
  font-size: 3em;
  margin-bottom: 10px;
  text-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
  animation: titleFloat 3s ease-in-out infinite;
}

@keyframes titleFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.game-subtitle {
  color: rgba(255, 255, 255, 0.9);
  font-size: 1.2em;
  margin-bottom: 40px;
}

.mode-cards {
  display: flex;
  justify-content: center;
  gap: 30px;
  flex-wrap: wrap;
}

.mode-card {
  background: white;
  border-radius: 20px;
  padding: 30px;
  width: 280px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.mode-card:hover {
  transform: translateY(-10px) scale(1.02);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
}

.mode-card.classic {
  background: linear-gradient(135deg, #74b9ff, #0984e3);
  color: white;
}

.mode-card.challenge {
  background: linear-gradient(135deg, #fd79a8, #e84393);
  color: white;
}

.mode-card.classic:hover {
  background: linear-gradient(135deg, #0984e3, #74b9ff);
}

.mode-card.challenge:hover {
  background: linear-gradient(135deg, #e84393, #fd79a8);
}

.card-icon {
  font-size: 4em;
  margin-bottom: 15px;
  animation: iconBounce 2s ease-in-out infinite;
}

@keyframes iconBounce {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

.mode-card h2 {
  margin: 0 0 10px 0;
  font-size: 1.8em;
}

.mode-card p {
  margin: 0 0 20px 0;
  opacity: 0.9;
}

.card-features {
  list-style: none;
  padding: 0;
  margin: 0;
  text-align: left;
}

.card-features li {
  padding: 8px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
}

.card-features li:last-child {
  border-bottom: none;
}

.card-features li::before {
  content: '✓';
  margin-right: 10px;
  font-weight: bold;
}

.hot-badge {
  position: absolute;
  top: 15px;
  right: -30px;
  background: #ff6b6b;
  color: white;
  padding: 5px 40px;
  font-size: 12px;
  font-weight: bold;
  transform: rotate(45deg);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
}

@media (max-width: 768px) {
  .game-title {
    font-size: 2em;
  }
  
  .game-subtitle {
    font-size: 1em;
  }
  
  .mode-cards {
    flex-direction: column;
    align-items: center;
  }
  
  .mode-card {
    width: 100%;
    max-width: 300px;
  }
}
</style>
