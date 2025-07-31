<template>
  <div 
    class="npc-node"
    :class="{ 'selected': selected, 'connecting': connecting }"
  >
    <!-- Node Header -->
    <div class="node-header">
      <div class="node-icon">
        <UserIcon class="w-5 h-5" />
      </div>
      <div class="node-title">
        <h4>{{ data.label || 'Bohater Niezależny' }}</h4>
        <span class="node-type">BN</span>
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
        {{ data.description || 'Opis bohatera niezależnego...' }}
      </div>
      
      <!-- NPC Properties -->
      <div class="npc-properties">
        <div v-if="data.race" class="property">
          <span class="property-label">Rasa:</span>
          <span class="property-value">{{ getRaceLabel(data.race) }}</span>
        </div>
        
        <div v-if="data.career" class="property">
          <span class="property-label">Profesja:</span>
          <span class="property-value">{{ data.career }}</span>
        </div>
        
        <div v-if="data.attitude" class="property">
          <span class="property-label">Nastawienie:</span>
          <span class="property-value attitude" :class="`attitude-${data.attitude}`">
            {{ getAttitudeLabel(data.attitude) }}
          </span>
        </div>
        
        <div v-if="data.importance" class="property">
          <span class="property-label">Ważność:</span>
          <span class="property-value importance" :class="`importance-${data.importance}`">
            {{ getImportanceLabel(data.importance) }}
          </span>
        </div>
      </div>

      <!-- NPC Stats (if available) -->
      <div v-if="data.stats" class="npc-stats">
        <div class="stats-grid">
          <div v-if="data.stats.ws" class="stat">
            <span class="stat-label">WW</span>
            <span class="stat-value">{{ data.stats.ws }}</span>
          </div>
          <div v-if="data.stats.bs" class="stat">
            <span class="stat-label">US</span>
            <span class="stat-value">{{ data.stats.bs }}</span>
          </div>
          <div v-if="data.stats.s" class="stat">
            <span class="stat-label">S</span>
            <span class="stat-value">{{ data.stats.s }}</span>
          </div>
          <div v-if="data.stats.t" class="stat">
            <span class="stat-label">Wt</span>
            <span class="stat-value">{{ data.stats.t }}</span>
          </div>
        </div>
      </div>

      <!-- NPC Tags -->
      <div v-if="data.tags && data.tags.length" class="npc-tags">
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
      :style="{ background: '#8B4513' }"
    />
    <Handle
      type="source"
      position="bottom"
      class="handle handle-source"
      :style="{ background: '#8B4513' }"
    />
    <Handle
      type="source"
      position="right"
      class="handle handle-source"
      :style="{ background: '#8B4513' }"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Handle } from '@vue-flow/core'
import {
  UserIcon,
  PencilIcon,
  TrashIcon,
} from '@heroicons/vue/24/outline'

// Props
interface Props {
  id: string
  data: {
    label?: string
    description?: string
    race?: string
    career?: string
    attitude?: 'friendly' | 'neutral' | 'hostile' | 'suspicious'
    importance?: 'minor' | 'major' | 'critical'
    stats?: {
      ws?: number
      bs?: number
      s?: number
      t?: number
      ag?: number
      int?: number
      wp?: number
      fel?: number
    }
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

const getRaceLabel = (race: string) => {
  const labels = {
    human: 'Człowiek',
    dwarf: 'Krasnolud',
    elf: 'Elf',
    halfling: 'Niziołek'
  }
  return labels[race] || race
}

const getAttitudeLabel = (attitude: string) => {
  const labels = {
    friendly: 'Przyjazny',
    neutral: 'Neutralny',
    hostile: 'Wrogi',
    suspicious: 'Podejrzliwy'
  }
  return labels[attitude] || attitude
}

const getImportanceLabel = (importance: string) => {
  const labels = {
    minor: 'Pomniejszy',
    major: 'Ważny',
    critical: 'Kluczowy'
  }
  return labels[importance] || importance
}
</script>

<style scoped>
.npc-node {
  @apply bg-gradient-to-br from-amber-800 to-amber-900 border-2 border-amber-600 rounded-lg shadow-lg min-w-64 max-w-80;
  transition: all 0.2s ease;
}

.npc-node:hover {
  @apply border-amber-500 shadow-xl;
  transform: translateY(-1px);
}

.npc-node.selected {
  @apply border-amber-400 shadow-2xl;
  box-shadow: 0 0 20px rgba(139, 69, 19, 0.4);
}

.npc-node.connecting {
  @apply border-amber-400;
  animation: pulse 1s infinite;
}

.node-header {
  @apply flex items-center p-3 border-b border-amber-600 border-opacity-30;
}

.node-icon {
  @apply flex-shrink-0 w-8 h-8 bg-amber-900 rounded-full flex items-center justify-center text-amber-200 mr-3;
}

.node-title {
  @apply flex-1 min-w-0;
}

.node-title h4 {
  @apply text-sm font-semibold text-amber-100 truncate;
}

.node-type {
  @apply text-xs text-amber-300 opacity-80;
}

.node-actions {
  @apply flex space-x-1 ml-2;
}

.action-btn {
  @apply w-6 h-6 bg-amber-900 bg-opacity-50 hover:bg-amber-800 rounded text-amber-200 hover:text-amber-100 flex items-center justify-center transition-colors;
}

.action-btn.delete:hover {
  @apply bg-red-600 text-white;
}

.node-content {
  @apply p-3 space-y-3;
}

.node-description {
  @apply text-sm text-amber-100 leading-relaxed;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.npc-properties {
  @apply space-y-1;
}

.property {
  @apply flex items-center justify-between text-xs;
}

.property-label {
  @apply text-amber-300 opacity-80;
}

.property-value {
  @apply text-amber-100 font-medium;
}

.attitude {
  @apply px-2 py-1 rounded text-xs font-bold;
}

.attitude-friendly {
  @apply bg-green-600 text-green-100;
}

.attitude-neutral {
  @apply bg-gray-600 text-gray-100;
}

.attitude-hostile {
  @apply bg-red-600 text-red-100;
}

.attitude-suspicious {
  @apply bg-orange-600 text-orange-100;
}

.importance {
  @apply px-2 py-1 rounded text-xs font-bold;
}

.importance-minor {
  @apply bg-gray-600 text-gray-100;
}

.importance-major {
  @apply bg-blue-600 text-blue-100;
}

.importance-critical {
  @apply bg-purple-600 text-purple-100;
}

.npc-stats {
  @apply bg-amber-900 bg-opacity-30 rounded p-2;
}

.stats-grid {
  @apply grid grid-cols-4 gap-2;
}

.stat {
  @apply text-center;
}

.stat-label {
  @apply block text-xs text-amber-300 opacity-80;
}

.stat-value {
  @apply block text-sm text-amber-100 font-bold;
}

.npc-tags {
  @apply flex flex-wrap gap-1;
}

.tag {
  @apply px-2 py-1 bg-amber-900 bg-opacity-50 text-amber-200 text-xs rounded-full;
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
