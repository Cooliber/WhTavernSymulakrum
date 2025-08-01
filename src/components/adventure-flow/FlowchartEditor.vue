<template>
  <div class="flowchart-editor h-full relative">
    <!-- Vue Flow Container -->
    <VueFlow
      v-model:nodes="internalNodes"
      v-model:edges="internalEdges"
      :node-types="nodeTypes"
      :edge-types="edgeTypes"
      :default-viewport="{ zoom: 1 }"
      :min-zoom="0.2"
      :max-zoom="4"
      class="wfrp-flow"
      @node-click="onNodeClick"
      @edge-click="onEdgeClick"
      @pane-click="onPaneClick"
      @nodes-change="onNodesChange"
      @edges-change="onEdgesChange"
    >
      <!-- Background with WFRP pattern -->
      <Background
        pattern-color="#8B4513"
        :gap="20"
        :size="1"
        variant="dots"
        class="wfrp-background"
      />

      <!-- Controls -->
      <Controls
        :show-zoom="true"
        :show-fit-view="true"
        :show-interactive="true"
        class="wfrp-controls"
      />

      <!-- Minimap -->
      <MiniMap
        v-if="showMinimap"
        :node-color="getNodeColor"
        :mask-color="'rgba(139, 69, 19, 0.1)'"
        class="wfrp-minimap"
      />

      <!-- Toolbar -->
      <div class="absolute top-4 left-4 z-10">
        <div class="bg-wfrp-gray bg-opacity-90 rounded-lg p-2 border border-wfrp-gray-light">
          <div class="flex space-x-2">
            <!-- Add Node Dropdown -->
            <div class="relative">
              <WfrpButton
                variant="outline"
                size="sm"
                @click="showNodeMenu = !showNodeMenu"
                class="text-xs"
              >
                <PlusIcon class="w-4 h-4 mr-1" />
                {{ t('adventureFlow.toolbar.addNode') }}
              </WfrpButton>
              
              <!-- Node Type Menu -->
              <div
                v-if="showNodeMenu"
                class="absolute top-full left-0 mt-1 bg-wfrp-gray border border-wfrp-gray-light rounded-lg shadow-lg z-20 min-w-48"
              >
                <div class="p-2 space-y-1">
                  <button
                    v-for="nodeType in availableNodeTypes"
                    :key="nodeType.type"
                    @click="addNode(nodeType.type)"
                    class="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-wfrp-gold hover:text-black rounded flex items-center space-x-2"
                  >
                    <component :is="nodeType.icon" class="w-4 h-4" />
                    <span>{{ nodeType.label }}</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- Node Type Wizard -->
            <WfrpButton
              variant="outline"
              size="sm"
              @click="showWizard = true"
              class="text-xs"
            >
              <SparklesIcon class="w-4 h-4 mr-1" />
              New Node Type
            </WfrpButton>

            <!-- Undo/Redo -->
            <WfrpButton
              variant="ghost"
              size="sm"
              @click="undo"
              :disabled="!canUndo"
              :title="t('adventureFlow.toolbar.undo')"
            >
              <ArrowUturnLeftIcon class="w-4 h-4" />
            </WfrpButton>
            
            <WfrpButton
              variant="ghost"
              size="sm"
              @click="redo"
              :disabled="!canRedo"
              :title="t('adventureFlow.toolbar.redo')"
            >
              <ArrowUturnRightIcon class="w-4 h-4" />
            </WfrpButton>

            <!-- Toggle Minimap -->
            <WfrpButton
              variant="ghost"
              size="sm"
              @click="showMinimap = !showMinimap"
              :title="t('adventureFlow.toolbar.minimap')"
            >
              <MapIcon class="w-4 h-4" />
            </WfrpButton>
          </div>
        </div>
      </div>
    </VueFlow>

    <!-- New Node Type Wizard (modal) -->
    <NodeTypeWizard
      v-if="showWizard"
      @close="showWizard = false"
      @generated="(p: any) => { registerNodeType(p.type, p.label, p.component, p.icon); showWizard = false }"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, defineAsyncComponent } from 'vue'
import { onClickOutside } from '@vueuse/core'
import { VueFlow, useVueFlow } from '@vue-flow/core'
import { Background } from '@vue-flow/background'
import { Controls } from '@vue-flow/controls'
import { MiniMap } from '@vue-flow/minimap'
import { useI18n } from '@/composables/useI18n'
import WfrpButton from '@/components/ui/WfrpButton.vue'
// Lazy-load node/edge types so missing files don't crash TS/compile in PROD
const EventNode = defineAsyncComponent(() => import('./NodeTypes/EventNode.vue'))
const NPCNode = defineAsyncComponent(() => import('./NodeTypes/NPCNode.vue'))
const LocationNode = defineAsyncComponent(() => import('./NodeTypes/LocationNode.vue'))
const ItemNode = defineAsyncComponent(() => import('./NodeTypes/ItemNode.vue'))
const ChoiceEdge = defineAsyncComponent(() => import('./EdgeTypes/ChoiceEdge.vue'))
const ConsequenceEdge = defineAsyncComponent(() => import('./EdgeTypes/ConsequenceEdge.vue'))
import {
  PlusIcon,
  ArrowUturnLeftIcon,
  ArrowUturnRightIcon,
  MapIcon,
  CalendarIcon,
  UserIcon,
  BuildingOfficeIcon,
  CubeIcon,
  SparklesIcon,
} from '@heroicons/vue/24/outline'
const NodeTypeWizard = defineAsyncComponent(() => import('./NodeTypeWizard.vue'))

// Props
interface Props {
  nodes: any[]
  edges: any[]
}

const props = defineProps<Props>()

// Emits
const emit = defineEmits<{
  'update:nodes': [nodes: any[]]
  'update:edges': [edges: any[]]
  'node-click': [node: any]
  'edge-click': [edge: any]
  'canvas-click': []
  'nodes-change': []
  'edges-change': []
}>()

// Composables
const { t } = useI18n()
const { addNodes, addEdges, removeNodes, removeEdges, fitView } = useVueFlow()

// State
const showNodeMenu = ref(false)
const showMinimap = ref(true)
const showWizard = ref(false)
const nodeMenuRef = ref()
const history = ref<{ nodes: any[], edges: any[] }[]>([])
const historyIndex = ref(-1)

// Internal reactive data
const internalNodes = ref(props.nodes)
const internalEdges = ref(props.edges)

// Node types configuration
const nodeTypes = ref({
  event: EventNode,
  npc: NPCNode,
  location: LocationNode,
  item: ItemNode,
})

// Edge types configuration
const edgeTypes = {
  choice: ChoiceEdge,
  consequence: ConsequenceEdge,
}

// Available node types for the menu
const availableNodeTypes = ref([
  { type: 'event', label: t('adventureFlow.nodeTypes.event'), icon: CalendarIcon },
  { type: 'npc', label: t('adventureFlow.nodeTypes.npc'), icon: UserIcon },
  { type: 'location', label: t('adventureFlow.nodeTypes.location'), icon: BuildingOfficeIcon },
  { type: 'item', label: t('adventureFlow.nodeTypes.item'), icon: CubeIcon },
])

// Computed
const canUndo = computed(() => historyIndex.value > 0)
const canRedo = computed(() => historyIndex.value < history.value.length - 1)

// Watch for external changes
watch(() => props.nodes, (newNodes) => {
  internalNodes.value = newNodes
}, { deep: true })

watch(() => props.edges, (newEdges) => {
  internalEdges.value = newEdges
}, { deep: true })

// Watch for internal changes and emit
watch(internalNodes, (newNodes) => {
  emit('update:nodes', newNodes)
  emit('nodes-change')
}, { deep: true })

watch(internalEdges, (newEdges) => {
  emit('update:edges', newEdges)
  emit('edges-change')
}, { deep: true })

// Methods
const addNode = (type: string) => {
  const newNode = {
    id: `${type}-${Date.now()}`,
    type,
    position: { x: Math.random() * 400 + 100, y: Math.random() * 400 + 100 },
    data: {
      label: t(`adventureFlow.nodeTypes.${type}`),
      description: '',
    },
  }
  
  internalNodes.value.push(newNode)
  showNodeMenu.value = false
  saveToHistory()
}

const onNodeClick = (event: any) => {
  emit('node-click', event.node)
}

const onEdgeClick = (event: any) => {
  emit('edge-click', event.edge)
}

const onPaneClick = () => {
  showNodeMenu.value = false
  emit('canvas-click')
}

const onNodesChange = () => {
  saveToHistory()
}

const onEdgesChange = () => {
  saveToHistory()
}

const saveToHistory = () => {
  const state = {
    nodes: JSON.parse(JSON.stringify(internalNodes.value)),
    edges: JSON.parse(JSON.stringify(internalEdges.value)),
  }
  
  // Remove future history if we're not at the end
  if (historyIndex.value < history.value.length - 1) {
    history.value = history.value.slice(0, historyIndex.value + 1)
  }
  
  history.value.push(state)
  historyIndex.value = history.value.length - 1
  
  // Limit history size
  if (history.value.length > 50) {
    history.value.shift()
    historyIndex.value--
  }
}

/**
 * Register a new node type at runtime (for interactive preview)
 */
const registerNodeType = (type: string, label: string, component: any, icon?: any) => {
  // Add to Vue Flow node types
  ;(nodeTypes as any).value[type] = component
  // Add to toolbar menu
  availableNodeTypes.value.push({
    type,
    label,
    icon: icon || SparklesIcon,
  })
  // Close menus
  showNodeMenu.value = false
}

const undo = () => {
  if (canUndo.value) {
    historyIndex.value--
    const state = history.value[historyIndex.value]
    internalNodes.value = JSON.parse(JSON.stringify(state.nodes))
    internalEdges.value = JSON.parse(JSON.stringify(state.edges))
  }
}

const redo = () => {
  if (canRedo.value) {
    historyIndex.value++
    const state = history.value[historyIndex.value]
    internalNodes.value = JSON.parse(JSON.stringify(state.nodes))
    internalEdges.value = JSON.parse(JSON.stringify(state.edges))
  }
}

const getNodeColor = (node: any) => {
  const colors = {
    event: '#FFD700',
    npc: '#8B4513',
    location: '#228B22',
    item: '#4169E1',
  }
  return colors[node.type] || '#666666'
}

// Close node menu when clicking outside
onClickOutside(nodeMenuRef, () => {
  showNodeMenu.value = false
})

// Initialize
onMounted(() => {
  // Save initial state to history
  saveToHistory()
  
  // Fit view after a short delay
  setTimeout(() => {
    fitView()
  }, 100)
})
</script>

<style scoped>
.flowchart-editor {
  @apply bg-wfrp-dark;
}

:deep(.wfrp-flow) {
  @apply bg-wfrp-dark;
}

:deep(.wfrp-background) {
  opacity: 0.3;
}

:deep(.wfrp-controls) {
  @apply bg-wfrp-gray border-wfrp-gray-light;
}

:deep(.wfrp-controls button) {
  @apply bg-wfrp-gray text-wfrp-gold border-wfrp-gray-light hover:bg-wfrp-gold hover:text-black;
}

:deep(.wfrp-minimap) {
  @apply bg-wfrp-gray border-wfrp-gray-light;
}
</style>
