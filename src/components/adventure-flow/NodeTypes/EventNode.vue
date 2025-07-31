<template>
  <div 
    class="event-node"
    :class="{ 'selected': selected, 'connecting': connecting }"
  >
    <!-- Node Header -->
    <div class="node-header">
      <div class="node-icon">
        <CalendarIcon class="w-5 h-5" />
      </div>
      <div class="node-title">
        <h4>{{ data.label || 'Wydarzenie' }}</h4>
        <span class="node-type">Wydarzenie</span>
      </div>
      <div class="node-actions">
        <button
          @click="editNode"
          class="action-btn"
          :title="'Edytuj'"
        >
          <PencilIcon class="w-3 h-3" />
        </button>
        <button
          @click="deleteNode"
          class="action-btn delete"
          :title="'Usuń'"
        >
          <TrashIcon class="w-3 h-3" />
        </button>
      </div>
    </div>

    <!-- Node Content -->
    <div class="node-content">
      <div class="node-description">
        {{ data.description || 'Opis wydarzenia...' }}
      </div>
      
      <!-- Event Properties -->
      <div class="event-properties">
        <div v-if="data.difficulty" class="property">
          <span class="property-label">Trudność:</span>
          <span class="property-value difficulty" :class="`difficulty-${data.difficulty}`">
            {{ getDifficultyLabel(data.difficulty) }}
          </span>
        </div>
        
        <div v-if="data.duration" class="property">
          <span class="property-label">Czas:</span>
          <span class="property-value">{{ data.duration }}</span>
        </div>
        
        <div v-if="data.participants" class="property">
          <span class="property-label">Uczestnicy:</span>
          <span class="property-value">{{ data.participants }}</span>
        </div>
      </div>

      <!-- Event Tags -->
      <div v-if="data.tags && data.tags.length" class="event-tags">
        <span
          v-for="tag in data.tags"
          :key="tag"
          class="tag"
        >
          {{ tag }}
        </span>
      </div>
    </div>

    <!-- Connection Handles -->
    <Handle
      type="target"
      position="top"
      class="handle handle-target"
      :style="{ background: '#FFD700' }"
    />
    <Handle
      type="source"
      position="bottom"
      class="handle handle-source"
      :style="{ background: '#FFD700' }"
    />
    <Handle
      type="source"
      position="right"
      class="handle handle-source"
      :style="{ background: '#FFD700' }"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Handle } from '@vue-flow/core'
import {
  CalendarIcon,
  PencilIcon,
  TrashIcon,
} from '@heroicons/vue/24/outline'

// Props
interface Props {
  id: string
  data: {
    label?: string
    description?: string
    difficulty?: 'easy' | 'average' | 'hard' | 'veryHard'
    duration?: string
    participants?: string
    tags?: string[]
    [key: string]: any
  }
  selected?: boolean
  connecting?: boolean
}

const props = defineProps<Props>()

// Emits
const emit = defineEmits<{
  edit: [id: string]
  delete: [id: string]
}>()

// Methods
const editNode = () => {
  emit('edit', props.id)
}

const deleteNode = () => {
  emit('delete', props.id)
}

const getDifficultyLabel = (difficulty: string) => {
  const labels = {
    easy: 'Łatwy',
    average: 'Średni',
    hard: 'Trudny',
    veryHard: 'Bardzo trudny'
  }
  return labels[difficulty] || difficulty
}
</script>

<style scoped>
.event-node {
  @apply bg-gradient-to-br from-yellow-600 to-yellow-700 border-2 border-yellow-500 rounded-lg shadow-lg min-w-64 max-w-80;
  transition: all 0.2s ease;
}

.event-node:hover {
  @apply border-yellow-400 shadow-xl;
  transform: translateY(-1px);
}

.event-node.selected {
  @apply border-yellow-300 shadow-2xl;
  box-shadow: 0 0 20px rgba(255, 215, 0, 0.4);
}

.event-node.connecting {
  @apply border-yellow-300;
  animation: pulse 1s infinite;
}

.node-header {
  @apply flex items-center p-3 border-b border-yellow-500 border-opacity-30;
}

.node-icon {
  @apply flex-shrink-0 w-8 h-8 bg-yellow-800 rounded-full flex items-center justify-center text-yellow-200 mr-3;
}

.node-title {
  @apply flex-1 min-w-0;
}

.node-title h4 {
  @apply text-sm font-semibold text-yellow-100 truncate;
}

.node-type {
  @apply text-xs text-yellow-300 opacity-80;
}

.node-actions {
  @apply flex space-x-1 ml-2;
}

.action-btn {
  @apply w-6 h-6 bg-yellow-800 bg-opacity-50 hover:bg-yellow-700 rounded text-yellow-200 hover:text-yellow-100 flex items-center justify-center transition-colors;
}

.action-btn.delete:hover {
  @apply bg-red-600 text-white;
}

.node-content {
  @apply p-3 space-y-3;
}

.node-description {
  @apply text-sm text-yellow-100 leading-relaxed;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.event-properties {
  @apply space-y-1;
}

.property {
  @apply flex items-center justify-between text-xs;
}

.property-label {
  @apply text-yellow-300 opacity-80;
}

.property-value {
  @apply text-yellow-100 font-medium;
}

.difficulty {
  @apply px-2 py-1 rounded text-xs font-bold;
}

.difficulty-easy {
  @apply bg-green-600 text-green-100;
}

.difficulty-average {
  @apply bg-yellow-600 text-yellow-100;
}

.difficulty-hard {
  @apply bg-orange-600 text-orange-100;
}

.difficulty-veryHard {
  @apply bg-red-600 text-red-100;
}

.event-tags {
  @apply flex flex-wrap gap-1;
}

.tag {
  @apply px-2 py-1 bg-yellow-800 bg-opacity-50 text-yellow-200 text-xs rounded-full;
}

.handle {
  @apply w-3 h-3 border-2 border-white;
}

.handle-target {
  top: -6px;
}

.handle-source {
  bottom: -6px;
}

.handle-source[data-position="right"] {
  right: -6px;
  bottom: 50%;
  transform: translateY(50%);
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}
</style>
