<template>
  <div id="app">
    <div v-if="selectedMode === null" class="mode-selection">
      <div class="selection-card">
        <h1>♻️ 垃圾分类小游戏</h1>
        <p class="subtitle">选择你的游戏模式</p>
        
        <div class="mode-buttons">
          <button @click="selectedMode = 'normal'" class="mode-btn normal-mode">
            <span class="mode-icon">🎮</span>
            <span class="mode-title">普通模式</span>
            <span class="mode-desc">学习垃圾分类知识<br/>轻松休闲体验</span>
          </button>
          
          <button @click="selectedMode = 'challenge'" class="mode-btn challenge-mode">
            <span class="mode-icon">🔥</span>
            <span class="mode-title">限时挑战</span>
            <span class="mode-desc">60秒极限挑战<br/>连击+动态难度</span>
          </button>
        </div>
      </div>
    </div>
    
    <GarbageGame v-if="selectedMode === 'normal'" @backToMenu="selectedMode = null" />
    <ChallengeMode v-if="selectedMode === 'challenge'" @backToMenu="selectedMode = null" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import GarbageGame from '@/components/GarbageGame.vue'
import ChallengeMode from '@/components/ChallengeMode.vue'

const selectedMode = ref<'normal' | 'challenge' | null>(null)
</script>

<style scoped>
.mode-selection {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.selection-card {
  background: rgba(255, 255, 255, 0.95);
  padding: 60px;
  border-radius: 30px;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  max-width: 600px;
  width: 100%;
}

.selection-card h1 {
  color: #2c3e50;
  font-size: 2.5em;
  margin-bottom: 10px;
}

.subtitle {
  color: #7f8c8d;
  font-size: 1.2em;
  margin-bottom: 40px;
}

.mode-buttons {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 25px;
}

.mode-btn {
  padding: 30px 20px;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.mode-btn:hover {
  transform: translateY(-8px);
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.2);
}

.normal-mode {
  background: linear-gradient(135deg, #3498db, #2980b9);
  color: white;
}

.challenge-mode {
  background: linear-gradient(135deg, #e74c3c, #c0392b);
  color: white;
}

.mode-icon {
  font-size: 3em;
}

.mode-title {
  font-size: 1.4em;
  font-weight: bold;
}

.mode-desc {
  font-size: 0.95em;
  opacity: 0.9;
  line-height: 1.5;
}

@media (max-width: 600px) {
  .selection-card {
    padding: 40px 20px;
  }
  
  .mode-buttons {
    grid-template-columns: 1fr;
  }
}
</style>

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