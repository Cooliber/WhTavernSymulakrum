<template>
  <g>
    <!-- Edge Path -->
    <path
      :id="id"
      :d="edgePath"
      :style="edgeStyle"
      class="choice-edge-path"
      :class="{ 'selected': selected }"
      fill="none"
      :stroke="strokeColor"
      :stroke-width="strokeWidth"
      stroke-dasharray="5,5"
      marker-end="url(#choice-arrowhead)"
    />
    
    <!-- Edge Label Background -->
    <rect
      v-if="data.label"
      :x="labelX - labelWidth / 2"
      :y="labelY - labelHeight / 2"
      :width="labelWidth"
      :height="labelHeight"
      :rx="labelHeight / 2"
      class="choice-edge-label-bg"
      :fill="labelBgColor"
      :stroke="strokeColor"
      stroke-width="1"
    />
    
    <!-- Edge Label Text -->
    <text
      v-if="data.label"
      :x="labelX"
      :y="labelY + 4"
      text-anchor="middle"
      class="choice-edge-label"
      :fill="labelTextColor"
      font-size="12"
      font-weight="600"
    >
      {{ data.label }}
    </text>
    
    <!-- Choice Icon -->
    <g v-if="data.showIcon !== false" :transform="`translate(${iconX - 8}, ${iconY - 8})`">
      <circle
        cx="8"
        cy="8"
        r="8"
        :fill="iconBgColor"
        :stroke="strokeColor"
        stroke-width="1"
      />
      <path
        d="M5 8l2 2 4-4"
        fill="none"
        :stroke="iconColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </g>
    
    <!-- Difficulty Indicator -->
    <g v-if="data.difficulty" :transform="`translate(${difficultyX - 6}, ${difficultyY - 6})`">
      <circle
        cx="6"
        cy="6"
        r="6"
        :fill="getDifficultyColor(data.difficulty)"
        stroke="white"
        stroke-width="1"
      />
      <text
        x="6"
        y="9"
        text-anchor="middle"
        fill="white"
        font-size="8"
        font-weight="bold"
      >
        {{ getDifficultySymbol(data.difficulty) }}
      </text>
    </g>
  </g>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getBezierPath } from '@vue-flow/core'

// Props
interface Props {
  id: string
  sourceX: number
  sourceY: number
  targetX: number
  targetY: number
  sourcePosition: string
  targetPosition: string
  data?: {
    label?: string
    difficulty?: 'easy' | 'average' | 'hard' | 'veryHard'
    showIcon?: boolean
    color?: string
    [key: string]: any
  }
  selected?: boolean
  markerEnd?: string
}

const props = withDefaults(defineProps<Props>(), {
  data: () => ({}),
  selected: false,
})

// Computed properties
const edgePath = computed(() => {
  const [path] = getBezierPath({
    sourceX: props.sourceX,
    sourceY: props.sourceY,
    sourcePosition: props.sourcePosition,
    targetX: props.targetX,
    targetY: props.targetY,
    targetPosition: props.targetPosition,
  })
  return path
})

const strokeColor = computed(() => {
  if (props.selected) return '#FFD700'
  return props.data.color || '#FFA500'
})

const strokeWidth = computed(() => {
  return props.selected ? 3 : 2
})

const labelBgColor = computed(() => {
  return props.selected ? '#FFD700' : '#FFA500'
})

const labelTextColor = computed(() => {
  return props.selected ? '#000000' : '#FFFFFF'
})

const iconBgColor = computed(() => {
  return props.selected ? '#FFD700' : '#FFA500'
})

const iconColor = computed(() => {
  return props.selected ? '#000000' : '#FFFFFF'
})

// Label positioning
const labelX = computed(() => {
  return (props.sourceX + props.targetX) / 2
})

const labelY = computed(() => {
  return (props.sourceY + props.targetY) / 2
})

const labelWidth = computed(() => {
  if (!props.data.label) return 0
  return Math.max(props.data.label.length * 8, 60)
})

const labelHeight = computed(() => {
  return 20
})

// Icon positioning (slightly offset from label)
const iconX = computed(() => {
  return labelX.value + (labelWidth.value / 2) + 15
})

const iconY = computed(() => {
  return labelY.value
})

// Difficulty indicator positioning
const difficultyX = computed(() => {
  return labelX.value - (labelWidth.value / 2) - 15
})

const difficultyY = computed(() => {
  return labelY.value
})

const edgeStyle = computed(() => {
  return {
    strokeDasharray: props.selected ? '8,4' : '5,5',
    animation: props.selected ? 'dash 1s linear infinite' : 'none',
  }
})

// Methods
const getDifficultyColor = (difficulty: string) => {
  const colors = {
    easy: '#22C55E',
    average: '#EAB308',
    hard: '#F97316',
    veryHard: '#EF4444'
  }
  return colors[difficulty] || '#6B7280'
}

const getDifficultySymbol = (difficulty: string) => {
  const symbols = {
    easy: '!',
    average: '!!',
    hard: '!!!',
    veryHard: '!!!!'
  }
  return symbols[difficulty] || '?'
}
</script>

<style scoped>
.choice-edge-path {
  transition: all 0.2s ease;
}

.choice-edge-path.selected {
  filter: drop-shadow(0 0 6px rgba(255, 215, 0, 0.6));
}

.choice-edge-label-bg {
  transition: all 0.2s ease;
}

.choice-edge-label {
  pointer-events: none;
  user-select: none;
}

@keyframes dash {
  to {
    stroke-dashoffset: -12;
  }
}
</style>
