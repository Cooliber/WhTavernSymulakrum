<template>
  <WfrpCard title="Import Danych WFRP" padding="lg">
    <div class="space-y-6">
      <!-- Import Status -->
      <div v-if="importStatus.status !== 'ready'" class="bg-wfrp-gray bg-opacity-50 rounded-lg p-4">
        <div class="flex items-center justify-between mb-2">
          <h3 class="text-lg font-semibold text-wfrp-gold">
            {{ t('dataImport.status') }}
          </h3>
          <span :class="statusClasses">
            {{ t(`dataImport.${importStatus.status}`) }}
          </span>
        </div>
        
        <!-- Progress Bar -->
        <div v-if="importStatus.status === 'importing'" class="mb-4">
          <div class="flex justify-between text-sm text-gray-400 mb-1">
            <span>{{ t('dataImport.currentFile') }}: {{ importStatus.currentFile }}</span>
            <span>{{ importStatus.completed }}/{{ importStatus.total }}</span>
          </div>
          <WfrpProgressBar 
            :value="importStatus.completed" 
            :max="importStatus.total"
            :animated="true"
          />
        </div>

        <!-- Errors -->
        <div v-if="importStatus.errors.length > 0" class="mt-4">
          <h4 class="text-red-400 font-semibold mb-2">{{ t('common.errors') }}:</h4>
          <ul class="space-y-1">
            <li v-for="error in importStatus.errors" :key="error" class="text-red-300 text-sm">
              • {{ error }}
            </li>
          </ul>
        </div>
      </div>

      <!-- Import Options -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="space-y-4">
          <h3 class="text-lg font-semibold text-wfrp-gold">{{ t('dataImport.importOptions') }}</h3>
          
          <div class="space-y-2">
            <label class="flex items-center space-x-2">
              <input 
                v-model="importOptions.coreData" 
                type="checkbox" 
                class="rounded border-wfrp-gray-light bg-wfrp-dark text-wfrp-gold focus:ring-wfrp-gold"
              />
              <span class="text-white">{{ t('dataImport.coreData') }}</span>
            </label>
            
            <label class="flex items-center space-x-2">
              <input 
                v-model="importOptions.additionalData" 
                type="checkbox" 
                class="rounded border-wfrp-gray-light bg-wfrp-dark text-wfrp-gold focus:ring-wfrp-gold"
              />
              <span class="text-white">{{ t('dataImport.additionalData') }}</span>
            </label>
            
            <label class="flex items-center space-x-2">
              <input 
                v-model="importOptions.createSearchIndex" 
                type="checkbox" 
                class="rounded border-wfrp-gray-light bg-wfrp-dark text-wfrp-gold focus:ring-wfrp-gold"
              />
              <span class="text-white">{{ t('dataImport.createSearchIndex') }}</span>
            </label>
            
            <label class="flex items-center space-x-2">
              <input 
                v-model="importOptions.clearExisting" 
                type="checkbox" 
                class="rounded border-wfrp-gray-light bg-wfrp-dark text-wfrp-gold focus:ring-wfrp-gold"
              />
              <span class="text-white">{{ t('dataImport.clearExisting') }}</span>
            </label>
          </div>
        </div>

        <div class="space-y-4">
          <h3 class="text-lg font-semibold text-wfrp-gold">{{ t('dataImport.statistics') }}</h3>
          
          <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 space-y-2">
            <div class="flex justify-between">
              <span class="text-gray-400">{{ t('dataImport.careers') }}:</span>
              <span class="text-wfrp-gold">{{ statistics.careers }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-400">{{ t('dataImport.creatures') }}:</span>
              <span class="text-wfrp-gold">{{ statistics.creatures }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-400">{{ t('dataImport.spells') }}:</span>
              <span class="text-wfrp-gold">{{ statistics.spells }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-400">{{ t('dataImport.skills') }}:</span>
              <span class="text-wfrp-gold">{{ statistics.skills }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-400">{{ t('dataImport.talents') }}:</span>
              <span class="text-wfrp-gold">{{ statistics.talents }}</span>
            </div>
            <hr class="border-wfrp-gray-light">
            <div class="flex justify-between font-semibold">
              <span class="text-white">{{ t('common.total') }}:</span>
              <span class="text-wfrp-gold">{{ totalEntries }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="flex space-x-4">
        <WfrpButton
          variant="primary"
          size="lg"
          @click="startImport"
          :disabled="isImporting"
          :loading="isImporting"
        >
          <DatabaseIcon class="w-5 h-5 mr-2" />
          {{ t('dataImport.startImport') }}
        </WfrpButton>
        
        <WfrpButton
          variant="outline"
          size="lg"
          @click="checkStatus"
          :disabled="isImporting"
        >
          <ArrowPathIcon class="w-5 h-5 mr-2" />
          {{ t('dataImport.checkStatus') }}
        </WfrpButton>
        
        <WfrpButton
          variant="ghost"
          size="lg"
          @click="clearData"
          :disabled="isImporting"
        >
          <TrashIcon class="w-5 h-5 mr-2" />
          {{ t('dataImport.clearData') }}
        </WfrpButton>
      </div>

      <!-- Import Log -->
      <div v-if="importLog.length > 0" class="mt-6">
        <h3 class="text-lg font-semibold text-wfrp-gold mb-4">{{ t('dataImport.importLog') }}</h3>
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 max-h-64 overflow-y-auto">
          <div v-for="(entry, index) in importLog" :key="index" class="text-sm mb-1">
            <span class="text-gray-500">{{ formatTime(entry.timestamp) }}</span>
            <span :class="getLogEntryClass(entry.level)" class="ml-2">{{ entry.message }}</span>
          </div>
        </div>
      </div>
    </div>
  </WfrpCard>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { WFRPDataImporter } from '@/services/wfrp-data-importer'
import WfrpCard from '@/components/ui/WfrpCard.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import WfrpProgressBar from '@/components/ui/WfrpProgressBar.vue'
import {
  DatabaseIcon,
  ArrowPathIcon,
  TrashIcon,
} from '@heroicons/vue/24/outline'

const { t } = useI18n()

// State
const importer = new WFRPDataImporter()
const isImporting = ref(false)
const importStatus = ref({
  status: 'ready' as 'ready' | 'importing' | 'complete' | 'error',
  completed: 0,
  total: 0,
  currentFile: '',
  errors: [] as string[]
})

const importOptions = ref({
  coreData: true,
  additionalData: true,
  createSearchIndex: true,
  clearExisting: true
})

const statistics = ref({
  careers: 0,
  creatures: 0,
  spells: 0,
  skills: 0,
  talents: 0
})

const importLog = ref<Array<{
  timestamp: number
  level: 'info' | 'warn' | 'error'
  message: string
}>>([])

// Computed
const statusClasses = computed(() => ({
  'text-blue-400': importStatus.value.status === 'importing',
  'text-green-400': importStatus.value.status === 'complete',
  'text-red-400': importStatus.value.status === 'error',
  'text-gray-400': importStatus.value.status === 'ready'
}))

const totalEntries = computed(() => 
  statistics.value.careers + 
  statistics.value.creatures + 
  statistics.value.spells + 
  statistics.value.skills + 
  statistics.value.talents
)

// Methods
const startImport = async () => {
  if (isImporting.value) return

  isImporting.value = true
  importStatus.value.status = 'importing'
  importLog.value = []
  
  addLogEntry('info', t('dataImport.startingImport'))

  try {
    let result
    
    if (importOptions.value.coreData && importOptions.value.additionalData) {
      result = await importer.fullImport()
    } else if (importOptions.value.coreData) {
      result = await importer.importAllCoreData()
    }

    if (result) {
      statistics.value = {
        careers: result.careers?.length || 0,
        creatures: result.creatures?.length || 0,
        spells: result.spells?.length || 0,
        skills: result.skills?.length || 0,
        talents: result.talents?.length || 0
      }
      
      importStatus.value.status = 'complete'
      addLogEntry('info', t('dataImport.importComplete'))
    }
  } catch (error) {
    importStatus.value.status = 'error'
    addLogEntry('error', `${t('dataImport.importFailed')}: ${error}`)
  } finally {
    isImporting.value = false
  }
}

const checkStatus = () => {
  const progress = importer.getImportProgress()
  importStatus.value = progress
  addLogEntry('info', `Status: ${progress.status}, ${progress.completed}/${progress.total}`)
}

const clearData = async () => {
  if (confirm(t('dataImport.confirmClear'))) {
    addLogEntry('info', t('dataImport.clearingData'))
    // Implementation would clear Supabase tables
    statistics.value = { careers: 0, creatures: 0, spells: 0, skills: 0, talents: 0 }
  }
}

const addLogEntry = (level: 'info' | 'warn' | 'error', message: string) => {
  importLog.value.push({
    timestamp: Date.now(),
    level,
    message
  })
}

const formatTime = (timestamp: number) => {
  return new Date(timestamp).toLocaleTimeString()
}

const getLogEntryClass = (level: string) => ({
  'text-white': level === 'info',
  'text-yellow-400': level === 'warn',
  'text-red-400': level === 'error'
})

// Initialize
onMounted(() => {
  checkStatus()
})
</script>
