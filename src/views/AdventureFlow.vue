<template>
  <div class="h-full flex flex-col bg-wfrp-dark">
    <!-- Header -->
    <div class="bg-wfrp-gray border-b border-wfrp-gray-light p-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-4">
          <MapIcon class="w-8 h-8 text-wfrp-gold" />
          <div>
            <h1 class="text-xl font-medieval font-semibold text-wfrp-gold">
              {{ t('adventureFlow.title') }}
            </h1>
            <p class="text-sm text-gray-400">
              {{ t('adventureFlow.subtitle') }}
            </p>
          </div>
        </div>
        
        <div class="flex items-center space-x-2">
          <WfrpButton
            variant="outline"
            size="sm"
            @click="newDiagram"
            :disabled="loading"
          >
            <PlusIcon class="w-4 h-4 mr-2" />
            {{ t('adventureFlow.newDiagram') }}
          </WfrpButton>
          <WfrpButton
            variant="outline"
            size="sm"
            @click="saveDiagramHandler"
            :disabled="loading || saving || !hasChanges"
          >
            <DocumentArrowDownIcon class="w-4 h-4 mr-2" />
            {{ t('adventureFlow.saveDiagram') }}
          </WfrpButton>
          <WfrpButton
            variant="primary"
            size="sm"
            @click="showExportModal = true"
            :disabled="loading"
          >
            <ArrowDownTrayIcon class="w-4 h-4 mr-2" />
            {{ t('adventureFlow.exportDiagram') }}
          </WfrpButton>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="flex-1 flex overflow-hidden">
      <!-- Flowchart Editor -->
      <div class="flex-1 relative">
        <FlowchartEditor
          v-model:nodes="nodes"
          v-model:edges="edges"
          @node-click="onNodeClick"
          @edge-click="onEdgeClick"
          @canvas-click="onCanvasClick"
          @nodes-change="onNodesChange"
          @edges-change="onEdgesChange"
        />
      </div>

      <!-- AI Prompt Panel -->
      <div class="w-80 border-l border-wfrp-gray-light bg-wfrp-gray bg-opacity-30">
        <AIPromptPanel
          @generate="onAIGenerate"
          @add-to-flow="onAddToFlow"
          :loading="aiLoading"
          :node-count="nodes.length"
          :edge-count="edges.length"
        />
      </div>
    </div>

    <!-- Export Modal -->
    <WfrpModal
      v-model="showExportModal"
      :title="t('adventureFlow.export.title')"
      size="md"
    >
      <div class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <WfrpButton
            variant="outline"
            @click="exportAs('png')"
            :disabled="loading"
          >
            <PhotoIcon class="w-4 h-4 mr-2" />
            {{ t('adventureFlow.export.png') }}
          </WfrpButton>
          <WfrpButton
            variant="outline"
            @click="exportAs('pdf')"
            :disabled="loading"
          >
            <DocumentIcon class="w-4 h-4 mr-2" />
            {{ t('adventureFlow.export.pdf') }}
          </WfrpButton>
          <WfrpButton
            variant="outline"
            @click="exportAs('json')"
            :disabled="loading"
          >
            <CodeBracketIcon class="w-4 h-4 mr-2" />
            {{ t('adventureFlow.export.json') }}
          </WfrpButton>
          <WfrpButton
            variant="primary"
            @click="shareFlow"
            :disabled="loading"
          >
            <ShareIcon class="w-4 h-4 mr-2" />
            {{ t('adventureFlow.export.share') }}
          </WfrpButton>
        </div>
      </div>
      <template #footer>
        <div class="flex justify-end">
          <WfrpButton variant="ghost" @click="showExportModal = false">
            {{ t('common.close') }}
          </WfrpButton>
        </div>
      </template>
    </WfrpModal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { useUIStore } from '@/stores/ui'
import { useAdventureFlow } from '@/composables/useAdventureFlow'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import WfrpModal from '@/components/ui/WfrpModal.vue'
import FlowchartEditor from '@/components/adventure-flow/FlowchartEditor.vue'
import AIPromptPanel from '@/components/adventure-flow/AIPromptPanel.vue'
import {
  MapIcon,
  PlusIcon,
  DocumentArrowDownIcon,
  ArrowDownTrayIcon,
  PhotoIcon,
  DocumentIcon,
  CodeBracketIcon,
  ShareIcon,
} from '@heroicons/vue/24/outline'

// Composables
const { t } = useI18n()
const uiStore = useUIStore()
const {
  saveDiagram,
  exportAndDownloadJSON,
  createNewDiagram,
  currentDiagram,
  saving
} = useAdventureFlow()

// State
const loading = ref(false)
const aiLoading = ref(false)
const showExportModal = ref(false)
const nodes = ref([])
const edges = ref([])
const selectedElement = ref(null)

// Computed
const hasChanges = computed(() => {
  return nodes.value.length > 0 || edges.value.length > 0
})

// Methods
const newDiagram = () => {
  const diagram = createNewDiagram('Nowy diagram przygody')
  nodes.value = diagram.nodes
  edges.value = diagram.edges
  uiStore.showNotification('Utworzono nowy diagram', 'success')
}

const saveDiagramHandler = async () => {
  try {
    loading.value = true

    const diagram = {
      ...currentDiagram.value,
      title: currentDiagram.value?.title || 'Diagram przygody',
      nodes: nodes.value,
      edges: edges.value
    }

    await saveDiagram(diagram)
  } catch (error) {
    console.error('Failed to save diagram:', error)
    uiStore.showNotification(t('errors.unexpectedError'), 'error')
  } finally {
    loading.value = false
  }
}

const exportAs = async (format: string) => {
  try {
    loading.value = true

    const diagram = {
      title: currentDiagram.value?.title || 'Diagram przygody',
      description: currentDiagram.value?.description || '',
      nodes: nodes.value,
      edges: edges.value,
      metadata: currentDiagram.value?.metadata || {}
    }

    switch (format) {
      case 'json':
        exportAndDownloadJSON(diagram)
        break
      case 'png':
        // TODO: Implement PNG export using html2canvas
        uiStore.showNotification('Eksport PNG będzie dostępny wkrótce', 'info')
        break
      case 'pdf':
        // TODO: Implement PDF export
        uiStore.showNotification('Eksport PDF będzie dostępny wkrótce', 'info')
        break
      default:
        throw new Error('Nieobsługiwany format eksportu')
    }

    showExportModal.value = false
  } catch (error) {
    console.error('Failed to export:', error)
    uiStore.showNotification(t('adventureFlow.messages.exportError'), 'error')
  } finally {
    loading.value = false
  }
}

const shareFlow = async () => {
  try {
    loading.value = true
    // TODO: Implement share functionality
    showExportModal.value = false
  } catch (error) {
    console.error('Failed to share:', error)
    uiStore.showNotification(t('errors.unexpectedError'), 'error')
  } finally {
    loading.value = false
  }
}

const onNodeClick = (node: any) => {
  selectedElement.value = node
}

const onEdgeClick = (edge: any) => {
  selectedElement.value = edge
}

const onCanvasClick = () => {
  selectedElement.value = null
}

const onNodesChange = () => {
  hasChanges.value = true
}

const onEdgesChange = () => {
  hasChanges.value = true
}

const onAIGenerate = async (prompt: string) => {
  try {
    aiLoading.value = true
    console.log('AI Generate:', prompt)
    // The AI generation is handled in AIPromptPanel component
  } catch (error) {
    console.error('AI generation failed:', error)
    uiStore.showNotification(t('adventureFlow.messages.aiError'), 'error')
  } finally {
    aiLoading.value = false
  }
}

const onAddToFlow = (suggestion: any) => {
  try {
    // Create new node from AI suggestion
    const newNode = {
      id: `${suggestion.type}-${Date.now()}`,
      type: suggestion.type,
      position: {
        x: Math.random() * 400 + 100,
        y: Math.random() * 400 + 100
      },
      data: {
        label: suggestion.title,
        description: suggestion.description,
        ...suggestion.properties
      },
    }

    nodes.value.push(newNode)
    hasChanges.value = true

    // If suggestion has connections, try to create edges
    if (suggestion.connections && nodes.value.length > 1) {
      // Find potential connection targets
      const targetNodes = nodes.value.filter(n => n.id !== newNode.id)
      if (targetNodes.length > 0) {
        const targetNode = targetNodes[Math.floor(Math.random() * targetNodes.length)]

        const newEdge = {
          id: `edge-${Date.now()}`,
          source: targetNode.id,
          target: newNode.id,
          type: 'consequence',
          data: {
            label: 'Prowadzi do',
            type: 'neutral'
          }
        }

        edges.value.push(newEdge)
      }
    }

    uiStore.showNotification(t('adventureFlow.messages.nodeAdded'), 'success')
  } catch (error) {
    console.error('Failed to add suggestion to flow:', error)
    uiStore.showNotification(t('errors.unexpectedError'), 'error')
  }
}

// Initialize
onMounted(() => {
  console.log('Adventure Flow mounted')
})
</script>

<style scoped>
/* Adventure Flow specific styles */
.adventure-flow-container {
  background: linear-gradient(135deg, rgba(139, 69, 19, 0.05) 0%, rgba(160, 82, 45, 0.05) 100%);
}
</style>
