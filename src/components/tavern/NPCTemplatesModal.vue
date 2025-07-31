<template>
  <WfrpModal
    :show="true"
    :title="t('npc.selectTemplate')"
    size="xl"
    @close="$emit('close')"
  >
    <div class="space-y-6">
      <!-- Template Categories -->
      <div class="flex flex-wrap gap-2">
        <WfrpButton
          v-for="category in templateCategories"
          :key="category"
          :variant="selectedCategory === category ? 'primary' : 'ghost'"
          size="sm"
          @click="selectedCategory = category"
        >
          {{ t(`npc.categories.${category}`) }}
        </WfrpButton>
      </div>

      <!-- Templates Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
        <div
          v-for="template in filteredTemplates"
          :key="template.id"
          class="bg-wfrp-gray bg-opacity-50 rounded-lg p-4 border border-wfrp-gray-light hover:border-wfrp-gold transition-colors cursor-pointer"
          :class="{ 'border-wfrp-gold bg-wfrp-gold bg-opacity-10': selectedTemplate?.id === template.id }"
          @click="selectTemplate(template)"
        >
          <!-- Template Header -->
          <div class="flex items-center space-x-3 mb-3">
            <div class="w-10 h-10 bg-wfrp-gold rounded-full flex items-center justify-center">
              <span class="text-wfrp-dark font-bold">
                {{ template.name.charAt(0).toUpperCase() }}
              </span>
            </div>
            <div>
              <h3 class="font-semibold text-white">{{ template.name }}</h3>
              <p class="text-xs text-gray-400">{{ template.race }} {{ template.career }}</p>
            </div>
          </div>

          <!-- Template Details -->
          <div class="space-y-2 text-sm">
            <div class="flex justify-between">
              <span class="text-gray-400">{{ t('npc.mood') }}:</span>
              <span class="text-white">{{ t(`npc.moods.${template.current_mood}`) }}</span>
            </div>
            
            <div>
              <span class="text-gray-400">{{ t('npc.personality') }}:</span>
              <div class="flex flex-wrap gap-1 mt-1">
                <span
                  v-for="trait in getTopTraits(template.personality.traits)"
                  :key="trait"
                  class="px-2 py-1 bg-wfrp-dark rounded text-xs text-wfrp-gold"
                >
                  {{ t(`npc.traits.${trait}`) }}
                </span>
              </div>
            </div>
            
            <div v-if="template.personality.motivations.length > 0">
              <span class="text-gray-400">{{ t('npc.motivations') }}:</span>
              <p class="text-white text-xs mt-1">
                {{ template.personality.motivations.slice(0, 2).join(', ') }}
              </p>
            </div>
          </div>

          <!-- Template Tags -->
          <div class="flex flex-wrap gap-1 mt-3">
            <span
              v-for="tag in getTemplateTags(template)"
              :key="tag"
              class="px-2 py-1 bg-wfrp-gray rounded text-xs text-gray-300"
            >
              {{ tag }}
            </span>
          </div>
        </div>
      </div>

      <!-- Template Preview -->
      <div v-if="selectedTemplate" class="border-t border-wfrp-gray-light pt-4">
        <h3 class="text-lg font-semibold text-wfrp-gold mb-3">{{ t('npc.templatePreview') }}</h3>
        
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 space-y-3">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 class="font-semibold text-white mb-2">{{ selectedTemplate.name }}</h4>
              <p class="text-sm text-gray-300">{{ selectedTemplate.backstory }}</p>
            </div>
            
            <div>
              <h4 class="font-semibold text-white mb-2">{{ t('npc.speechPattern') }}</h4>
              <div class="text-sm text-gray-300 space-y-1">
                <div>{{ t('npc.formality') }}: {{ t(`npc.${selectedTemplate.speech_patterns.formality}`) }}</div>
                <div>{{ t('npc.verbosity') }}: {{ t(`npc.${selectedTemplate.speech_patterns.verbosity}`) }}</div>
                <div>{{ t('npc.accent') }}: {{ t(`npc.${selectedTemplate.speech_patterns.accent}Accent`) }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Customization Options -->
      <div v-if="selectedTemplate" class="border-t border-wfrp-gray-light pt-4">
        <h3 class="text-lg font-semibold text-wfrp-gold mb-3">{{ t('npc.customizeTemplate') }}</h3>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('npc.customName') }}
            </label>
            <input
              v-model="customizations.name"
              type="text"
              class="w-full px-3 py-2 bg-wfrp-gray border border-wfrp-gray-light rounded-md text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
              :placeholder="selectedTemplate.name"
            />
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('npc.customMood') }}
            </label>
            <select
              v-model="customizations.current_mood"
              class="w-full px-3 py-2 bg-wfrp-gray border border-wfrp-gray-light rounded-md text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
            >
              <option value="">{{ t('npc.keepOriginal') }}</option>
              <option v-for="mood in availableMoods" :key="mood" :value="mood">
                {{ t(`npc.moods.${mood}`) }}
              </option>
            </select>
          </div>
          
          <div class="md:col-span-2">
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('npc.customBackstory') }}
            </label>
            <textarea
              v-model="customizations.backstory"
              rows="3"
              class="w-full px-3 py-2 bg-wfrp-gray border border-wfrp-gray-light rounded-md text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
              :placeholder="selectedTemplate.backstory"
            ></textarea>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex justify-end space-x-3 pt-4 border-t border-wfrp-gray-light">
        <WfrpButton
          variant="ghost"
          @click="$emit('close')"
        >
          {{ t('common.cancel') }}
        </WfrpButton>
        
        <WfrpButton
          variant="primary"
          :disabled="!selectedTemplate"
          @click="useTemplate"
        >
          <DocumentDuplicateIcon class="w-4 h-4 mr-2" />
          {{ t('npc.useTemplate') }}
        </WfrpButton>
      </div>
    </div>
  </WfrpModal>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { useTavernNPCs } from '@/composables/useTavernNPCs'
import WfrpModal from '@/components/ui/WfrpModal.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import { DocumentDuplicateIcon } from '@heroicons/vue/24/outline'
import type { TavernNPC, NPCMood } from '@/types/tavern'

const emit = defineEmits<{
  close: []
  'template-selected': [templateId: string, customizations: any]
}>()

const { t } = useI18n()
const { templateNPCs, loadNPCs } = useTavernNPCs()

// State
const selectedCategory = ref('all')
const selectedTemplate = ref<TavernNPC | null>(null)
const customizations = ref<Partial<TavernNPC>>({
  name: '',
  current_mood: '',
  backstory: ''
})

// Template categories
const templateCategories = [
  'all',
  'social',
  'merchant',
  'warrior',
  'scholar',
  'criminal',
  'noble',
  'commoner'
]

const availableMoods: NPCMood[] = [
  'happy', 'sad', 'angry', 'fearful', 'excited', 'bored', 
  'drunk', 'suspicious', 'friendly', 'hostile', 'neutral'
]

// Computed
const filteredTemplates = computed(() => {
  if (selectedCategory.value === 'all') {
    return templateNPCs.value
  }
  
  return templateNPCs.value.filter(template => {
    return getTemplateTags(template).includes(selectedCategory.value)
  })
})

// Methods
const selectTemplate = (template: TavernNPC) => {
  selectedTemplate.value = template
  
  // Reset customizations
  customizations.value = {
    name: '',
    current_mood: '',
    backstory: ''
  }
}

const useTemplate = () => {
  if (!selectedTemplate.value) return
  
  // Filter out empty customizations
  const cleanCustomizations = Object.fromEntries(
    Object.entries(customizations.value).filter(([_, value]) => value && value.trim())
  )
  
  emit('template-selected', selectedTemplate.value.id, cleanCustomizations)
}

const getTopTraits = (traits: Record<string, number>): string[] => {
  return Object.entries(traits)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([trait]) => trait)
}

const getTemplateTags = (template: TavernNPC): string[] => {
  const tags: string[] = []
  
  // Add career-based tags
  const careerTags: Record<string, string[]> = {
    'Kupiec': ['merchant', 'social'],
    'Żołnierz': ['warrior', 'commoner'],
    'Rycerz': ['warrior', 'noble'],
    'Uczony': ['scholar', 'social'],
    'Złodziej': ['criminal', 'commoner'],
    'Szlachcic': ['noble', 'social'],
    'Rzemieślnik': ['commoner', 'social'],
    'Kapłan': ['scholar', 'social'],
    'Łowca': ['warrior', 'commoner'],
    'Bard': ['social', 'scholar']
  }
  
  if (careerTags[template.career]) {
    tags.push(...careerTags[template.career])
  }
  
  // Add personality-based tags
  if (template.personality.traits.extraversion > 7) {
    tags.push('social')
  }
  
  if (template.personality.traits.agreeableness < 4) {
    tags.push('hostile')
  }
  
  if (template.personality.motivations.some(m => m.includes('pieniądze') || m.includes('bogactwo'))) {
    tags.push('merchant')
  }
  
  if (template.personality.motivations.some(m => m.includes('wiedza') || m.includes('nauka'))) {
    tags.push('scholar')
  }
  
  // Add race-based tags
  if (template.race === 'Szlachcic' || template.personality.motivations.some(m => m.includes('honor'))) {
    tags.push('noble')
  }
  
  return [...new Set(tags)] // Remove duplicates
}

// Lifecycle
onMounted(async () => {
  // Load templates if not already loaded
  if (templateNPCs.value.length === 0) {
    await loadNPCs()
  }
})
</script>
