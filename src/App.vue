<template>
  <div id="app">
    <!-- 主菜单 -->
    <div v-if="currentView === 'menu'" class="main-menu">
      <div class="menu-container">
        <h1 class="game-title">🗑️ 垃圾分类小游戏</h1>
        <p class="game-subtitle">学习垃圾分类，保护地球环境</p>
        
        <div class="mode-selection">
          <div class="mode-card" @click="selectMode('classic')">
            <div class="mode-icon">📚</div>
            <h3>经典模式</h3>
            <p>轻松学习垃圾分类知识</p>
            <ul class="mode-features">
              <li>✓ 拖拽分类</li>
              <li>✓ 学习模式</li>
              <li>✓ 无时间压力</li>
            </ul>
          </div>
          
          <div class="mode-card mode-challenge" @click="selectMode('challenge')">
            <div class="mode-icon">⚡</div>
            <div class="mode-badge">热门</div>
            <h3>限时挑战</h3>
            <p>紧张刺激的挑战模式</p>
            <ul class="mode-features">
              <li>✓ 倒计时机制</li>
              <li>✓ 连击系统</li>
              <li>✓ 动态难度</li>
              <li>✓ 排行榜</li>
            </ul>
          </div>
        </div>
        
        <div class="menu-footer">
          <p>点击选择游戏模式</p>
        </div>
      </div>
    </div>
    
    <!-- 经典模式 -->
    <GarbageGame v-else-if="currentView === 'classic'" @back="backToMenu" />
    
    <!-- 限时挑战模式 -->
    <ChallengeMode v-else-if="currentView === 'challenge'" @back="backToMenu" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import GarbageGame from '@/components/GarbageGame.vue'
import ChallengeMode from '@/components/ChallengeMode.vue'

type ViewType = 'menu' | 'classic' | 'challenge'

const currentView = ref<ViewType>('menu')

const selectMode = (mode: ViewType) => {
  currentView.value = mode
}

const backToMenu = () => {
  currentView.value = 'menu'
}
</script>

<style>
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  overflow-x: hidden;
}

#app {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

/* 主菜单样式 */
.main-menu {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.menu-container {
  text-align: center;
  max-width: 900px;
  width: 100%;
}

.game-title {
  font-size: 48px;
  color: white;
  margin-bottom: 10px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.game-subtitle {
  font-size: 20px;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 50px;
}

.mode-selection {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 30px;
  margin-bottom: 40px;
}

.mode-card {
  background: white;
  border-radius: 20px;
  padding: 40px 30px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.mode-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
}

.mode-challenge {
  background: linear-gradient(135deg, #ff6b6b, #feca57);
  color: white;
}

.mode-challenge:hover {
  transform: translateY(-10px) scale(1.02);
}

.mode-badge {
  position: absolute;
  top: -10px;
  right: -10px;
  background: #e74c3c;
  color: white;
  padding: 5px 15px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: bold;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

.mode-icon {
  font-size: 60px;
  margin-bottom: 20px;
}

.mode-card h3 {
  font-size: 28px;
  margin-bottom: 10px;
  color: #333;
}

.mode-challenge h3 {
  color: white;
}

.mode-card > p {
  color: #666;
  margin-bottom: 20px;
}

.mode-challenge > p {
  color: rgba(255, 255, 255, 0.9);
}

.mode-features {
  list-style: none;
  text-align: left;
  display: inline-block;
}

.mode-features li {
  padding: 5px 0;
  color: #555;
}

.mode-challenge .mode-features li {
  color: rgba(255, 255, 255, 0.9);
}

.menu-footer {
  color: rgba(255, 255, 255, 0.8);
  font-size: 16px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .game-title {
    font-size: 36px;
  }
  
  .mode-selection {
    grid-template-columns: 1fr;
  }
  
  .mode-card {
    padding: 30px 20px;
  }
}
</style>
