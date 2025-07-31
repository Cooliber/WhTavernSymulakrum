<template>
  <div 
    class="location-node"
    :class="{ 'selected': selected, 'connecting': connecting }"
  >
    <!-- Node Header -->
    <div class="node-header">
      <div class="node-icon">
        <BuildingOfficeIcon class="w-5 h-5" />
      </div>
      <div class="node-title">
        <h4>{{ data.label || 'Lokacja' }}</h4>
        <span class="node-type">Miejsce</span>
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
        {{ data.description || 'Opis lokacji...' }}
      </div>
      
      <!-- Location Properties -->
      <div class="location-properties">
        <div v-if="data.type" class="property">
          <span class="property-label">Typ:</span>
          <span class="property-value">{{ getLocationTypeLabel(data.type) }}</span>
        </div>
        
        <div v-if="data.size" class="property">
          <span class="property-label">Rozmiar:</span>
          <span class="property-value size" :class="`size-${data.size}`">
            {{ getSizeLabel(data.size) }}
          </span>
        </div>
        
        <div v-if="data.danger" class="property">
          <span class="property-label">Niebezpieczeństwo:</span>
          <span class="property-value danger" :class="`danger-${data.danger}`">
            {{ getDangerLabel(data.danger) }}
          </span>
        </div>
        
        <div v-if="data.accessibility" class="property">
          <span class="property-label">Dostępność:</span>
          <span class="property-value">{{ getAccessibilityLabel(data.accessibility) }}</span>
        </div>
      </div>

      <!-- Location Features -->
      <div v-if="data.features && data.features.length" class="location-features">
        <h5 class="features-title">Cechy lokacji:</h5>
        <ul class="features-list">
          <li v-for="feature in data.features" :key="feature" class="feature-item">
            {{ feature }}
          </li>
        </ul>
      </div>

      <!-- Location Tags -->
      <div v-if="data.tags && data.tags.length" class="location-tags">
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
      :style="{ background: '#228B22' }"
    />
    <Handle
      type="source"
      position="bottom"
      class="handle handle-source"
      :style="{ background: '#228B22' }"
    />
    <Handle
      type="source"
      position="right"
      class="handle handle-source"
      :style="{ background: '#228B22' }"
    />
    <Handle
      type="source"
      position="left"
      class="handle handle-source"
      :style="{ background: '#228B22' }"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Handle } from '@vue-flow/core'
import {
  BuildingOfficeIcon,
  PencilIcon,
  TrashIcon,
} from '@heroicons/vue/24/outline'

// Props
interface Props {
  id: string
  data: {
    label?: string
    description?: string
    type?: 'city' | 'village' | 'dungeon' | 'wilderness' | 'building' | 'ruins'
    size?: 'tiny' | 'small' | 'medium' | 'large' | 'huge'
    danger?: 'safe' | 'low' | 'moderate' | 'high' | 'extreme'
    accessibility?: 'public' | 'restricted' | 'hidden' | 'forbidden'
    features?: string[]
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

const getLocationTypeLabel = (type: string) => {
  const labels = {
    city: 'Miasto',
    village: 'Wioska',
    dungeon: 'Podziemia',
    wilderness: 'Dzicz',
    building: 'Budynek',
    ruins: 'Ruiny'
  }
  return labels[type] || type
}

const getSizeLabel = (size: string) => {
  const labels = {
    tiny: 'Malutka',
    small: 'Mała',
    medium: 'Średnia',
    large: 'Duża',
    huge: 'Ogromna'
  }
  return labels[size] || size
}

const getDangerLabel = (danger: string) => {
  const labels = {
    safe: 'Bezpieczna',
    low: 'Niskie',
    moderate: 'Umiarkowane',
    high: 'Wysokie',
    extreme: 'Ekstremalne'
  }
  return labels[danger] || danger
}

const getAccessibilityLabel = (accessibility: string) => {
  const labels = {
    public: 'Publiczna',
    restricted: 'Ograniczona',
    hidden: 'Ukryta',
    forbidden: 'Zakazana'
  }
  return labels[accessibility] || accessibility
}
</script>

<style scoped>
.location-node {
  @apply bg-gradient-to-br from-green-700 to-green-800 border-2 border-green-600 rounded-lg shadow-lg min-w-64 max-w-80;
  transition: all 0.2s ease;
}

.location-node:hover {
  @apply border-green-500 shadow-xl;
  transform: translateY(-1px);
}

.location-node.selected {
  @apply border-green-400 shadow-2xl;
  box-shadow: 0 0 20px rgba(34, 139, 34, 0.4);
}

.location-node.connecting {
  @apply border-green-400;
  animation: pulse 1s infinite;
}

.node-header {
  @apply flex items-center p-3 border-b border-green-600 border-opacity-30;
}

.node-icon {
  @apply flex-shrink-0 w-8 h-8 bg-green-800 rounded-full flex items-center justify-center text-green-200 mr-3;
}

.node-title {
  @apply flex-1 min-w-0;
}

.node-title h4 {
  @apply text-sm font-semibold text-green-100 truncate;
}

.node-type {
  @apply text-xs text-green-300 opacity-80;
}

.node-actions {
  @apply flex space-x-1 ml-2;
}

.action-btn {
  @apply w-6 h-6 bg-green-800 bg-opacity-50 hover:bg-green-700 rounded text-green-200 hover:text-green-100 flex items-center justify-center transition-colors;
}

.action-btn.delete:hover {
  @apply bg-red-600 text-white;
}

.node-content {
  @apply p-3 space-y-3;
}

.node-description {
  @apply text-sm text-green-100 leading-relaxed;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.location-properties {
  @apply space-y-1;
}

.property {
  @apply flex items-center justify-between text-xs;
}

.property-label {
  @apply text-green-300 opacity-80;
}

.property-value {
  @apply text-green-100 font-medium;
}

.size {
  @apply px-2 py-1 rounded text-xs font-bold;
}

.size-tiny {
  @apply bg-gray-600 text-gray-100;
}

.size-small {
  @apply bg-blue-600 text-blue-100;
}

.size-medium {
  @apply bg-green-600 text-green-100;
}

.size-large {
  @apply bg-orange-600 text-orange-100;
}

.size-huge {
  @apply bg-red-600 text-red-100;
}

.danger {
  @apply px-2 py-1 rounded text-xs font-bold;
}

.danger-safe {
  @apply bg-green-600 text-green-100;
}

.danger-low {
  @apply bg-yellow-600 text-yellow-100;
}

.danger-moderate {
  @apply bg-orange-600 text-orange-100;
}

.danger-high {
  @apply bg-red-600 text-red-100;
}

.danger-extreme {
  @apply bg-purple-600 text-purple-100;
}

.location-features {
  @apply bg-green-800 bg-opacity-30 rounded p-2;
}

.features-title {
  @apply text-xs text-green-300 opacity-80 mb-1;
}

.features-list {
  @apply space-y-1;
}

.feature-item {
  @apply text-xs text-green-100 flex items-center;
}

.feature-item::before {
  content: "•";
  @apply text-green-400 mr-2;
}

.location-tags {
  @apply flex flex-wrap gap-1;
}

.tag {
  @apply px-2 py-1 bg-green-800 bg-opacity-50 text-green-200 text-xs rounded-full;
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

.handle-source[data-position="left"] {
  left: -6px;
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
