import { ref, computed } from 'vue'
import supabaseClient from '@/lib/supabase'
import { useUIStore } from '@/stores/ui'

const SINGLETON_ID = '00000000-0000-0000-0000-000000000000'
const TABLE = 'adventure_flows'
const VERSION = 'v1'
const LS_KEY = 'adventure_flow_singleton'

type AdventureFlowRow = {
  id: string
  diagram: any
  version: string
  updated_at: string
}

const fallbackGet = (): FlowDiagram => {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return {
    title: 'Adventure Flow',
    description: '',
    nodes: [],
    edges: [],
    metadata: {
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      version: VERSION,
      tags: [],
    },
  }
}
const fallbackSet = (diagram: FlowDiagram) => {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(diagram))
  } catch {}
}

const toDiagram = (row: AdventureFlowRow): FlowDiagram => {
  const d = row?.diagram || {}
  return {
    id: row.id,
    title: d.title || 'Adventure Flow',
    description: d.description || '',
    nodes: Array.isArray(d.nodes) ? d.nodes : [],
    edges: Array.isArray(d.edges) ? d.edges : [],
    metadata: d.metadata || { version: row.version, updated_at: row.updated_at },
  }
}

interface FlowDiagram {
  id?: string
  title: string
  description?: string
  nodes: any[]
  edges: any[]
  metadata?: {
    created_at?: string
    updated_at?: string
    version?: string
    tags?: string[]
  }
  user_id?: string
}

export function useAdventureFlow() {
  const uiStore = useUIStore()
  
  // State
  const loading = ref(false)
  const saving = ref(false)
  const diagrams = ref<FlowDiagram[]>([])
  const currentDiagram = ref<FlowDiagram | null>(null)

  // Computed
  const hasUnsavedChanges = computed(() => {
    return currentDiagram.value && currentDiagram.value.metadata?.updated_at !== currentDiagram.value.metadata?.created_at
  })

  // Save diagram (singleton) to Supabase or local fallback
  const saveDiagram = async (diagram: FlowDiagram): Promise<string | null> => {
    try {
      saving.value = true

      const diagramData: FlowDiagram = {
        title: diagram.title,
        description: diagram.description,
        nodes: diagram.nodes,
        edges: diagram.edges,
        metadata: {
          ...diagram.metadata,
          updated_at: new Date().toISOString(),
          version: VERSION,
        },
      }

      const client: any = supabaseClient as any
      if (!client || typeof client.from !== 'function') {
        // Fallback to localStorage
        fallbackSet(diagramData)
        currentDiagram.value = { id: SINGLETON_ID, ...diagramData }
        uiStore?.showSuccess?.('Diagram zapisany lokalnie')
        return SINGLETON_ID
      }

      const { data, error } = await client
        .from(TABLE)
        .upsert(
          {
            id: SINGLETON_ID,
            diagram: diagramData,
            version: VERSION,
          },
          { onConflict: 'id' }
        )
        .select('id, diagram, version, updated_at')
        .single()

      if (error) throw error

      const mapped = toDiagram(data)
      currentDiagram.value = mapped
      uiStore?.showSuccess?.('Diagram zapisany pomyślnie')
      return mapped.id || SINGLETON_ID
    } catch (error) {
      console.error('Failed to save diagram:', error)
      uiStore?.showError?.('Błąd podczas zapisywania diagramu')
      return null
    } finally {
      saving.value = false
    }
  }

  // Load diagram (singleton) from Supabase or local fallback
  const loadDiagram = async (_id: string): Promise<FlowDiagram | null> => {
    try {
      loading.value = true

      const client: any = supabaseClient as any
      if (!client || typeof client.from !== 'function') {
        const local = fallbackGet()
        currentDiagram.value = { id: SINGLETON_ID, ...local }
        uiStore?.showSuccess?.('Wczytano diagram lokalny')
        return currentDiagram.value
      }

      const { data, error } = await client
        .from(TABLE)
        .select('id, diagram, version, updated_at')
        .eq('id', SINGLETON_ID)
        .single()

      if (error) throw error

      const mapped = toDiagram(data)
      currentDiagram.value = mapped
      uiStore?.showSuccess?.('Diagram wczytany pomyślnie')
      return mapped
    } catch (error) {
      console.error('Failed to load diagram:', error)
      uiStore?.showError?.('Błąd podczas wczytywania diagramu')
      return null
    } finally {
      loading.value = false
    }
  }

  // Load diagrams (singleton list)
  const loadUserDiagrams = async (): Promise<FlowDiagram[]> => {
    try {
      loading.value = true

      const client: any = supabaseClient as any
      if (!client || typeof client.from !== 'function') {
        diagrams.value = [{ id: SINGLETON_ID, ...fallbackGet() }]
        return diagrams.value
      }

      const { data, error } = await client
        .from(TABLE)
        .select('id, diagram, version, updated_at')
        .limit(1)

      if (error) throw error

      const items = (data || []).map(toDiagram)
      diagrams.value = items
      return diagrams.value
    } catch (error) {
      console.error('Failed to load diagrams:', error)
      uiStore?.showError?.('Błąd podczas wczytywania diagramów')
      return []
    } finally {
      loading.value = false
    }
  }

  // Reset diagram (singleton)
  const deleteDiagram = async (_id: string): Promise<boolean> => {
    try {
      const empty: FlowDiagram = {
        title: 'Adventure Flow',
        description: '',
        nodes: [],
        edges: [],
        metadata: {
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          version: VERSION,
          tags: [],
        },
      }

      const client: any = supabaseClient as any
      if (!client || typeof client.from !== 'function') {
        fallbackSet(empty)
        currentDiagram.value = null
        uiStore?.showSuccess?.('Diagram zresetowany lokalnie')
        return true
      }

      const { error } = await client
        .from(TABLE)
        .update({ diagram: empty, version: VERSION })
        .eq('id', SINGLETON_ID)

      if (error) throw error

      diagrams.value = []
      currentDiagram.value = null
      uiStore?.showSuccess?.('Diagram zresetowany')
      return true
    } catch (error) {
      console.error('Failed to delete diagram:', error)
      uiStore?.showError?.('Błąd podczas usuwania diagramu')
      return false
    }
  }

  // Export diagram as JSON
  const exportAsJSON = (diagram: FlowDiagram): string => {
    try {
      const exportData = {
        ...diagram,
        exportedAt: new Date().toISOString(),
        exportVersion: '1.0'
      }
      
      return JSON.stringify(exportData, null, 2)
    } catch (error) {
      console.error('Failed to export as JSON:', error)
      throw new Error('Błąd podczas eksportu do JSON')
    }
  }

  // Import diagram from JSON
  const importFromJSON = (jsonString: string): FlowDiagram | null => {
    try {
      const data = JSON.parse(jsonString)
      
      // Validate required fields
      if (!data.nodes || !data.edges || !data.title) {
        throw new Error('Nieprawidłowy format pliku')
      }

      // Remove ID to create new diagram
      const { id, ...diagramData } = data
      
      return {
        ...diagramData,
        metadata: {
          ...diagramData.metadata,
          imported_at: new Date().toISOString()
        }
      }
    } catch (error) {
      console.error('Failed to import from JSON:', error)
      uiStore.showError('Błąd podczas importu z JSON')
      return null
    }
  }

  // Download file
  const downloadFile = (content: string, filename: string, mimeType: string = 'application/json') => {
    try {
      const blob = new Blob([content], { type: mimeType })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Failed to download file:', error)
      uiStore.showError('Błąd podczas pobierania pliku')
    }
  }

  // Export and download as JSON
  const exportAndDownloadJSON = (diagram: FlowDiagram) => {
    try {
      const jsonContent = exportAsJSON(diagram)
      const filename = `${diagram.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_${Date.now()}.json`
      downloadFile(jsonContent, filename, 'application/json')
      uiStore.showSuccess('Diagram wyeksportowany jako JSON')
    } catch (error) {
      console.error('Failed to export and download JSON:', error)
      uiStore.showError('Błąd podczas eksportu JSON')
    }
  }

  // Create new diagram
  const createNewDiagram = (title: string = 'Nowy diagram'): FlowDiagram => {
    const newDiagram: FlowDiagram = {
      title,
      description: '',
      nodes: [],
      edges: [],
      metadata: {
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        version: '1.0',
        tags: []
      }
    }
    
    currentDiagram.value = newDiagram
    return newDiagram
  }

  // Duplicate diagram
  const duplicateDiagram = (diagram: FlowDiagram): FlowDiagram => {
    const duplicated: FlowDiagram = {
      ...diagram,
      id: undefined,
      title: `${diagram.title} (kopia)`,
      metadata: {
        ...diagram.metadata,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    }
    
    return duplicated
  }

  return {
    // State
    loading,
    saving,
    diagrams,
    currentDiagram,
    hasUnsavedChanges,
    
    // Methods
    saveDiagram,
    loadDiagram,
    loadUserDiagrams,
    deleteDiagram,
    exportAsJSON,
    importFromJSON,
    downloadFile,
    exportAndDownloadJSON,
    createNewDiagram,
    duplicateDiagram
  }
}
