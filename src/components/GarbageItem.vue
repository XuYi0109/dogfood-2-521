<template>
  <div
    class="garbage-item"
    :class="{ dragging: isDragging, correct: isCorrect, wrong: isWrong }"
    :style="{ backgroundColor: getItemColor(item.type) }"
    draggable="true"
    @dragstart="handleDragStart"
    @dragend="handleDragEnd"
    @click="handleClick"
  >
    <div class="item-icon">{{ item.image }}</div>
    <div class="item-name">{{ item.name }}</div>
    <div v-if="showDescription" class="item-description">{{ item.description }}</div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { GarbageItem } from '@/types/game'

interface Props {
  item: GarbageItem
  showDescription?: boolean
  isCorrect?: boolean
  isWrong?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showDescription: false,
  isCorrect: false,
  isWrong: false
})

const emit = defineEmits<{
  dragStart: [item: GarbageItem]
  dragEnd: []
  click: [item: GarbageItem]
}>()

const isDragging = ref(false)

const getItemColor = (type: string) => {
  const colors = {
    recyclable: '#3498db',
    hazardous: '#e74c3c',
    kitchen: '#27ae60',
    other: '#95a5a6'
  }
  return colors[type as keyof typeof colors] || '#95a5a6'
}

const handleDragStart = (event: DragEvent) => {
  // 如果物品已经被分类，阻止拖拽
  if (props.isCorrect || props.isWrong) {
    event.preventDefault()
    return
  }
  isDragging.value = true
  if (event.dataTransfer) {
    event.dataTransfer.setData('text/plain', props.item.id)
    event.dataTransfer.effectAllowed = 'move'
  }
  emit('dragStart', props.item)
}

const handleDragEnd = () => {
  isDragging.value = false
  emit('dragEnd')
}

const handleClick = () => {
  emit('click', props.item)
}
</script>

<style scoped>
.garbage-item {
  width: 75px;
  height: 75px;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: grab;
  transition: all 0.3s ease;
  border: 2px solid transparent;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.2);
  user-select: none;
  z-index: 10;
  flex-shrink: 0;
}

.garbage-item:hover {
  transform: scale(1.1);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
  z-index: 20;
}

.garbage-item.dragging {
  opacity: 0.7;
  transform: scale(1.05) rotate(5deg);
  cursor: grabbing;
}

.garbage-item.correct {
  border-color: #27ae60;
  animation: correctAnimation 0.5s ease;
  cursor: not-allowed;
  opacity: 0.6;
}

.garbage-item.wrong {
  border-color: #e74c3c;
  animation: wrongAnimation 0.5s ease;
  cursor: not-allowed;
  opacity: 0.6;
}

.item-icon {
  font-size: 2em;
  margin-bottom: 4px;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
}

.item-name {
  font-size: 12px;
  font-weight: bold;
  color: white;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
  text-align: center;
}

.item-description {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.9);
  text-align: center;
  margin-top: 2px;
  max-width: 70px;
  line-height: 1.2;
}

@keyframes correctAnimation {
  0% { transform: scale(1); }
  50% { transform: scale(1.2); }
  100% { transform: scale(1); }
}

@keyframes wrongAnimation {
  0% { transform: translateX(0); }
  25% { transform: translateX(-5px); }
  50% { transform: translateX(5px); }
  75% { transform: translateX(-5px); }
  100% { transform: translateX(0); }
}
</style>