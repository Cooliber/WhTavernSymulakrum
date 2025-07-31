<template>
  <div 
    class="item-node"
    :class="{ 'selected': selected, 'connecting': connecting }"
  >
    <!-- Node Header -->
    <div class="node-header">
      <div class="node-icon">
        <CubeIcon class="w-5 h-5" />
      </div>
      <div class="node-title">
        <h4>{{ data.label || 'Przedmiot' }}</h4>
        <span class="node-type">Przedmiot</span>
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
        {{ data.description || 'Opis przedmiotu...' }}
      </div>
      
      <!-- Item Properties -->
      <div class="item-properties">
        <div v-if="data.type" class="property">
          <span class="property-label">Typ:</span>
          <span class="property-value">{{ getItemTypeLabel(data.type) }}</span>
        </div>
        
        <div v-if="data.rarity" class="property">
          <span class="property-label">Rzadkość:</span>
          <span class="property-value rarity" :class="`rarity-${data.rarity}`">
            {{ getRarityLabel(data.rarity) }}
          </span>
        </div>
        
        <div v-if="data.value" class="property">
          <span class="property-label">Wartość:</span>
          <span class="property-value">{{ data.value }}</span>
        </div>
        
        <div v-if="data.weight" class="property">
          <span class="property-label">Waga:</span>
          <span class="property-value">{{ data.weight }}</span>
        </div>
      </div>

      <!-- Item Stats (for weapons/armor) -->
      <div v-if="data.stats" class="item-stats">
        <div class="stats-grid">
          <div v-if="data.stats.damage" class="stat">
            <span class="stat-label">Obrażenia</span>
            <span class="stat-value">{{ data.stats.damage }}</span>
          </div>
          <div v-if="data.stats.armor" class="stat">
            <span class="stat-label">Pancerz</span>
            <span class="stat-value">{{ data.stats.armor }}</span>
          </div>
          <div v-if="data.stats.range" class="stat">
            <span class="stat-label">Zasięg</span>
            <span class="stat-value">{{ data.stats.range }}</span>
          </div>
          <div v-if="data.stats.qualities" class="stat">
            <span class="stat-label">Cechy</span>
            <span class="stat-value">{{ data.stats.qualities.join(', ') }}</span>
          </div>
        </div>
      </div>

      <!-- Magical Properties -->
      <div v-if="data.magical" class="magical-properties">
        <div class="magical-header">
          <SparklesIcon class="w-4 h-4 text-purple-400" />
          <span class="magical-label">Właściwości magiczne</span>
        </div>
        <div v-if="data.magicalEffects" class="magical-effects">
          <p class="magical-description">{{ data.magicalEffects }}</p>
        </div>
      </div>

      <!-- Item Tags -->
      <div v-if="data.tags && data.tags.length" class="item-tags">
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
      :style="{ background: '#4169E1' }"
    />
    <Handle
      type="source"
      position="bottom"
      class="handle handle-source"
      :style="{ background: '#4169E1' }"
    />
    <Handle
      type="source"
      position="right"
      class="handle handle-source"
      :style="{ background: '#4169E1' }"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Handle } from '@vue-flow/core'
import {
  CubeIcon,
  PencilIcon,
  TrashIcon,
  SparklesIcon,
} from '@heroicons/vue/24/outline'

// Props
interface Props {
  id: string
  data: {
    label?: string
    description?: string
    type?: 'weapon' | 'armor' | 'tool' | 'treasure' | 'consumable' | 'misc'
    rarity?: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'
    value?: string
    weight?: string
    magical?: boolean
    magicalEffects?: string
    stats?: {
      damage?: string
      armor?: number
      range?: string
      qualities?: string[]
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

const getItemTypeLabel = (type: string) => {
  const labels = {
    weapon: 'Broń',
    armor: 'Pancerz',
    tool: 'Narzędzie',
    treasure: 'Skarb',
    consumable: 'Przedmiot jednorazowy',
    misc: 'Różne'
  }
  return labels[type] || type
}

const getRarityLabel = (rarity: string) => {
  const labels = {
    common: 'Pospolity',
    uncommon: 'Niepospolity',
    rare: 'Rzadki',
    epic: 'Epicki',
    legendary: 'Legendarny'
  }
  return labels[rarity] || rarity
}
</script>

<style scoped>
.item-node {
  @apply bg-gradient-to-br from-blue-700 to-blue-800 border-2 border-blue-600 rounded-lg shadow-lg min-w-64 max-w-80;
  transition: all 0.2s ease;
}

.item-node:hover {
  @apply border-blue-500 shadow-xl;
  transform: translateY(-1px);
}

.item-node.selected {
  @apply border-blue-400 shadow-2xl;
  box-shadow: 0 0 20px rgba(65, 105, 225, 0.4);
}

.item-node.connecting {
  @apply border-blue-400;
  animation: pulse 1s infinite;
}

.node-header {
  @apply flex items-center p-3 border-b border-blue-600 border-opacity-30;
}

.node-icon {
  @apply flex-shrink-0 w-8 h-8 bg-blue-800 rounded-full flex items-center justify-center text-blue-200 mr-3;
}

.node-title {
  @apply flex-1 min-w-0;
}

.node-title h4 {
  @apply text-sm font-semibold text-blue-100 truncate;
}

.node-type {
  @apply text-xs text-blue-300 opacity-80;
}

.node-actions {
  @apply flex space-x-1 ml-2;
}

.action-btn {
  @apply w-6 h-6 bg-blue-800 bg-opacity-50 hover:bg-blue-700 rounded text-blue-200 hover:text-blue-100 flex items-center justify-center transition-colors;
}

.action-btn.delete:hover {
  @apply bg-red-600 text-white;
}

.node-content {
  @apply p-3 space-y-3;
}

.node-description {
  @apply text-sm text-blue-100 leading-relaxed;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.item-properties {
  @apply space-y-1;
}

.property {
  @apply flex items-center justify-between text-xs;
}

.property-label {
  @apply text-blue-300 opacity-80;
}

.property-value {
  @apply text-blue-100 font-medium;
}

.rarity {
  @apply px-2 py-1 rounded text-xs font-bold;
}

.rarity-common {
  @apply bg-gray-600 text-gray-100;
}

.rarity-uncommon {
  @apply bg-green-600 text-green-100;
}

.rarity-rare {
  @apply bg-blue-600 text-blue-100;
}

.rarity-epic {
  @apply bg-purple-600 text-purple-100;
}

.rarity-legendary {
  @apply bg-orange-600 text-orange-100;
}

.item-stats {
  @apply bg-blue-800 bg-opacity-30 rounded p-2;
}

.stats-grid {
  @apply space-y-1;
}

.stat {
  @apply flex justify-between text-xs;
}

.stat-label {
  @apply text-blue-300 opacity-80;
}

.stat-value {
  @apply text-blue-100 font-medium;
}

.magical-properties {
  @apply bg-purple-900 bg-opacity-30 rounded p-2 border border-purple-600 border-opacity-30;
}

.magical-header {
  @apply flex items-center space-x-2 mb-2;
}

.magical-label {
  @apply text-xs text-purple-300 font-medium;
}

.magical-description {
  @apply text-xs text-purple-200 leading-relaxed;
}

.item-tags {
  @apply flex flex-wrap gap-1;
}

.tag {
  @apply px-2 py-1 bg-blue-800 bg-opacity-50 text-blue-200 text-xs rounded-full;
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
