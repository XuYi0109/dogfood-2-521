<template>
  <div class="game-stats">
    <div class="stats-section">
      <h3>游戏统计</h3>
      <div class="stats-grid">
        <div class="stat-item">
          <span class="stat-label">得分</span>
          <span class="stat-value score">{{ stats.score }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">正确</span>
          <span class="stat-value correct">{{ stats.correct }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">错误</span>
          <span class="stat-value wrong">{{ stats.wrong }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">剩余时间</span>
          <span class="stat-value time" :class="{ warning: stats.timeLeft <= 30 }">
            {{ formatTime(stats.timeLeft) }}
          </span>
        </div>
      </div>
    </div>
    
    <div class="progress-section">
      <div class="progress-bar">
        <div 
          class="progress-fill" 
          :style="{ width: progressPercentage + '%' }"
          :class="{ warning: stats.timeLeft <= 30 }"
        ></div>
      </div>
      <div class="progress-text">
        进度: {{ stats.correct }}/{{ stats.totalItems }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { GameStats } from '@/types/game'

interface Props {
  stats: GameStats
}

const props = defineProps<Props>()

const progressPercentage = computed(() => {
  return (props.stats.correct / props.stats.totalItems) * 100
})

const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}
</script>

<style scoped>
.game-stats {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
}

.stats-section h3 {
  margin: 0 0 15px 0;
  color: #2c3e50;
  font-size: 1.2em;
  text-align: center;
}

.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px;
  background: #f8f9fa;
  border-radius: 10px;
  border: 2px solid #e9ecef;
}

.stat-label {
  font-size: 12px;
  color: #6c757d;
  font-weight: 600;
  margin-bottom: 5px;
}

.stat-value {
  font-size: 1.5em;
  font-weight: bold;
}

.stat-value.score {
  color: #3498db;
}

.stat-value.correct {
  color: #27ae60;
}

.stat-value.wrong {
  color: #e74c3c;
}

.stat-value.time {
  color: #2c3e50;
}

.stat-value.time.warning {
  color: #e74c3c;
  animation: pulse 1s infinite;
}

.progress-section {
  margin-top: 20px;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background: #e9ecef;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #27ae60, #2ecc71);
  transition: width 0.3s ease;
}

.progress-fill.warning {
  background: linear-gradient(90deg, #e74c3c, #f39c12);
}

.progress-text {
  text-align: center;
  margin-top: 8px;
  font-size: 12px;
  color: #6c757d;
  font-weight: 600;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
    gap: 10px;
  }
  
  .stat-item {
    padding: 8px;
  }
  
  .stat-value {
    font-size: 1.3em;
  }
}</style>