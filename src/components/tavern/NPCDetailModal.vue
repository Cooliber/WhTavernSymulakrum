<template>
  <WfrpModal v-model="openLocal" :title="npc?.name || t('tavern.npcDetails', 'NPC Details')" size="lg">
    <div class="space-y-3">
      <slot name="header">
        <div class="flex items-center gap-3">
          <NPCAvatar v-if="npc" :name="npc.name" :race="npc.race" class="w-10 h-10" />
          <div>
            <h3 class="text-wfrp-gold font-semibold">{{ npc?.name }}</h3>
            <p class="text-sm text-gray-400" v-if="npc">
              {{ npc.race }} • {{ npc.career }}
            </p>
          </div>
        </div>
      </slot>

      <slot>
        <div v-if="npc" class="space-y-2 text-sm text-gray-300">
          <p v-if="npc.description" class="leading-relaxed">{{ npc.description }}</p>

          <div class="grid grid-cols-2 gap-2">
            <div v-if="npc.mood" class="rounded bg-wfrp-gray/40 p-2">
              <div class="text-xs uppercase text-gray-400">Nasupój</div>
              <div class="text-wfrp-gold font-medium">{{ npc.mood }}</div>
            </div>
            <div v-if="npc.currentActivity" class="rounded bg-wfrp-gray/40 p-2">
              <div class="text-xs uppercase text-gray-400">Aktywność</div>
              <div class="text-wfrp-gold font-medium">{{ npc.currentActivity }}</div>
            </div>
            <div v-if="npc.drinkPreference" class="rounded bg-wfrp-gray/40 p-2">
              <div class="text-xs uppercase text-gray-400">Ulubiony napój</div>
              <div class="text-wfrp-gold font-medium">{{ npc.drinkPreference }}</div>
            </div>
          </div>

          <div v-if="Array.isArray(npc.conversationTopics) && npc.conversationTopics.length" class="rounded bg-wfrp-gray/40 p-2">
            <div class="text-xs uppercase text-gray-400 mb-1">Tematy rozmów</div>
            <div class="flex flex-wrap gap-1">
              <span v-for="(topic, i) in npc.conversationTopics" :key="i" class="px-2 py-0.5 rounded bg-wfrp-gray/60 text-xs">
                {{ topic }}
              </span>
            </div>
          </div>

          <div v-if="Array.isArray(npc.quirks) && npc.quirks.length" class="rounded bg-wfrp-gray/40 p-2">
            <div class="text-xs uppercase text-gray-400 mb-1">Dziwactwa</div>
            <ul class="list-disc list-inside text-sm">
              <li v-for="(q, i) in npc.quirks" :key="i">{{ q }}</li>
            </ul>
          </div>
        </div>
        <div v-else class="text-gray-400 text-sm">
          {{ t('tavern.noNpcSelected', 'No NPC selected') }}
        </div>
      </slot>

      <slot name="footer">
        <div class="flex justify-end gap-2">
          <WfrpButton variant="ghost" @click="emitClose">{{ t('common.close', 'Close') }}</WfrpButton>
        </div>
      </slot>
    </div>
  </WfrpModal>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import WfrpModal from '@/components/ui/WfrpModal.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import NPCAvatar from '@/components/tavern/NPCAvatar.vue'

type NPC = {
  id: string
  name: string
  race?: string
  career?: string
  mood?: string
  description?: string
  currentActivity?: string
  drinkPreference?: string
  conversationTopics?: string[]
  quirks?: string[]
}

const props = withDefaults(defineProps<{
  npc?: NPC | null
  modelValue?: boolean
}>(), {
  npc: null,
  modelValue: false
})

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'close'): void
}>()

const openLocal = computed({
  get: () => !!props.modelValue,
  set: (v: boolean) => emit('update:modelValue', v)
})

const emitClose = () => {
  emit('update:modelValue', false)
  emit('close')
}

const t = (key: string, fallback: string) => fallback
</script>

<style scoped>
</style>