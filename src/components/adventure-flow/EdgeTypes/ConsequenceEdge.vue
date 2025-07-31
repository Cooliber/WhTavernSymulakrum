<template>
  <g>
    <!-- Edge Path -->
    <path
      :id="id"
      :d="edgePath"
      :style="edgeStyle"
      class="consequence-edge-path"
      :class="{ 'selected': selected }"
      fill="none"
      :stroke="strokeColor"
      :stroke-width="strokeWidth"
      marker-end="url(#consequence-arrowhead)"
    />
    
    <!-- Edge Label Background -->
    <rect
      v-if="data.label"
      :x="labelX - labelWidth / 2"
      :y="labelY - labelHeight / 2"
      :width="labelWidth"
      :height="labelHeight"
      :rx="4"
      class="consequence-edge-label-bg"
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
      class="consequence-edge-label"
      :fill="labelTextColor"
      font-size="11"
      font-weight="500"
    >
      {{ data.label }}
    </text>
    
    <!-- Consequence Type Icon -->
    <g v-if="data.showIcon !== false" :transform="`translate(${iconX - 8}, ${iconY - 8})`">
      <rect
        x="0"
        y="0"
        width="16"
        height="16"
        rx="2"
        :fill="iconBgColor"
        :stroke="strokeColor"
        stroke-width="1"
      />
      
      <!-- Success Icon -->
      <path
        v-if="data.type === 'success'"
        d="M4 8l2 2 6-6"
        fill="none"
        :stroke="iconColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      
      <!-- Failure Icon -->
      <g v-else-if="data.type === 'failure'">
        <path
          d="M5 5l6 6M11 5l-6 6"
          :stroke="iconColor"
          stroke-width="2"
          stroke-linecap="round"
        />
      </g>
      
      <!-- Neutral/Default Icon -->
      <circle
        v-else
        cx="8"
        cy="8"
        r="3"
        fill="none"
        :stroke="iconColor"
        stroke-width="2"
      />
    </g>
    
    <!-- Impact Indicator -->
    <g v-if="data.impact" :transform="`translate(${impactX - 6}, ${impactY - 6})`">
      <polygon
        :points="getImpactPoints(data.impact)"
        :fill="getImpactColor(data.impact)"
        stroke="white"
        stroke-width="1"
      />
    </g>
    
    <!-- Condition Requirements -->
    <g v-if="data.conditions && data.conditions.length" :transform="`translate(${conditionX - 8}, ${conditionY - 8})`">
      <circle
        cx="8"
        cy="8"
        r="8"
        fill="#6366F1"
        stroke="white"
        stroke-width="1"
      />
      <text
        x="8"
        y="11"
        text-anchor="middle"
        fill="white"
        font-size="10"
        font-weight="bold"
      >
        ?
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
    type?: 'success' | 'failure' | 'neutral'
    impact?: 'minor' | 'moderate' | 'major' | 'critical'
    conditions?: string[]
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
  
  if (props.data.type === 'success') return '#22C55E'
  if (props.data.type === 'failure') return '#EF4444'
  
  return props.data.color || '#6B7280'
})

const strokeWidth = computed(() => {
  return props.selected ? 3 : 2
})

const labelBgColor = computed(() => {
  if (props.selected) return '#FFD700'
  
  if (props.data.type === 'success') return '#22C55E'
  if (props.data.type === 'failure') return '#EF4444'
  
  return '#6B7280'
})

const labelTextColor = computed(() => {
  return '#FFFFFF'
})

const iconBgColor = computed(() => {
  return labelBgColor.value
})

const iconColor = computed(() => {
  return '#FFFFFF'
})

// Positioning
const labelX = computed(() => {
  return (props.sourceX + props.targetX) / 2
})

const labelY = computed(() => {
  return (props.sourceY + props.targetY) / 2
})

const labelWidth = computed(() => {
  if (!props.data.label) return 0
  return Math.max(props.data.label.length * 7, 50)
})

const labelHeight = computed(() => {
  return 18
})

// Icon positioning
const iconX = computed(() => {
  return labelX.value + (labelWidth.value / 2) + 15
})

const iconY = computed(() => {
  return labelY.value
})

// Impact indicator positioning
const impactX = computed(() => {
  return labelX.value - (labelWidth.value / 2) - 15
})

const impactY = computed(() => {
  return labelY.value
})

// Condition indicator positioning
const conditionX = computed(() => {
  return labelX.value
})

const conditionY = computed(() => {
  return labelY.value - 25
})

const edgeStyle = computed(() => {
  const baseStyle = {
    transition: 'all 0.2s ease',
  }
  
  if (props.selected) {
    return {
      ...baseStyle,
      filter: 'drop-shadow(0 0 6px rgba(255, 215, 0, 0.6))',
    }
  }
  
  return baseStyle
})

// Methods
const getImpactColor = (impact: string) => {
  const colors = {
    minor: '#10B981',
    moderate: '#F59E0B',
    major: '#F97316',
    critical: '#DC2626'
  }
  return colors[impact] || '#6B7280'
}

const getImpactPoints = (impact: string) => {
  // Different shapes for different impact levels
  const shapes = {
    minor: '6,2 10,6 6,10 2,6', // Diamond
    moderate: '6,1 9,4 9,8 6,11 3,8 3,4', // Hexagon
    major: '6,0 8,4 12,4 9,7 10,11 6,9 2,11 3,7 0,4 4,4', // Star
    critical: '6,0 7,4 11,4 8,6 9,10 6,8 3,10 4,6 1,4 5,4' // Complex star
  }
  return shapes[impact] || shapes.minor
}
</script>

<style scoped>
.consequence-edge-path {
  transition: all 0.2s ease;
}

.consequence-edge-path.selected {
  filter: drop-shadow(0 0 6px rgba(255, 215, 0, 0.6));
}

.consequence-edge-label-bg {
  transition: all 0.2s ease;
}

.consequence-edge-label {
  pointer-events: none;
  user-select: none;
}
</style>
