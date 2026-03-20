<template>
  <div 
    class="trash-bin" 
    :class="{ active: isActive }"
    :style="{ 
      backgroundColor: bin.color,
      left: `${bin.position.x}px`,
      top: `${bin.position.y}px`
    }"
    @dragover.prevent="handleDragOver"
    @dragenter="handleDragEnter"
    @dragleave="handleDragLeave"
    @drop="handleDrop"
  >
    <div class="bin-icon">{{ bin.icon }}</div>
    <div class="bin-name">{{ bin.name }}</div>
    <div class="bin-count">{{ correctCount }}</div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { TrashBin, GarbageType } from '@/types/game'

interface Props {
  bin: TrashBin
  correctCount: number
}

const props = defineProps<Props>()
const emit = defineEmits<{
  drop: [type: GarbageType]
}>()

const isActive = ref(false)

const handleDragOver = (event: DragEvent) => {
  event.preventDefault()
}

const handleDragEnter = () => {
  isActive.value = true
}

const handleDragLeave = () => {
  isActive.value = false
}

const handleDrop = () => {
  isActive.value = false
  emit('drop', props.bin.type)
}
</script>

<style scoped>
.trash-bin {
  width: 120px;
  height: 150px;
  border-radius: 15px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 3px solid transparent;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  position: absolute;
  user-select: none;
}

.trash-bin:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
}

.trash-bin.active {
  border-color: #fff;
  transform: scale(1.05);
  box-shadow: 0 0 20px rgba(255, 255, 255, 0.5);
}

.bin-icon {
  font-size: 3em;
  margin-bottom: 8px;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
}

.bin-name {
  font-size: 14px;
  font-weight: bold;
  color: white;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
  text-align: center;
  margin-bottom: 5px;
}

.bin-count {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.9);
  background: rgba(0, 0, 0, 0.3);
  padding: 2px 8px;
  border-radius: 10px;
}</style>