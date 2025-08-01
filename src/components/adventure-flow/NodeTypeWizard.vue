<template>
  <WfrpModal v-model="open" :title="modalTitle" size="xl">
    <div class="space-y-6">
      <!-- Stepper -->
      <div class="flex items-center gap-2 text-xs text-gray-400">
        <span :class="stepClass(1)">1. Basics</span>
        <span>›</span>
        <span :class="stepClass(2)">2. Research</span>
        <span>›</span>
        <span :class="stepClass(3)">3. Plan</span>
        <span>›</span>
        <span :class="stepClass(4)">4. Generate</span>
      </div>

      <!-- Step 1: Basics -->
      <div v-if="step === 1" class="space-y-6">
        <!-- AGI Agent Selection -->
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 border border-wfrp-gray-light">
          <h3 class="text-lg font-medieval font-semibold text-wfrp-gold mb-4 flex items-center">
            <SparklesIcon class="w-5 h-5 mr-2" />
            Wybierz Agenta AI
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <button
              v-for="agent in availableAgents"
              :key="agent.id"
              @click="selectedAgent = agent"
              :class="[
                'p-4 rounded-lg border text-left transition-all duration-200',
                selectedAgent?.id === agent.id
                  ? 'border-wfrp-gold bg-wfrp-gold bg-opacity-10 text-wfrp-gold'
                  : 'border-wfrp-gray-light bg-wfrp-dark text-gray-300 hover:border-wfrp-gold hover:text-wfrp-gold'
              ]"
            >
              <div class="flex items-center space-x-3">
                <component :is="agent.icon" class="w-6 h-6" />
                <div>
                  <div class="font-medium">{{ agent.name }}</div>
                  <div class="text-xs text-gray-400 mt-1">{{ agent.description }}</div>
                </div>
              </div>
            </button>
          </div>
        </div>

        <!-- Basic Node Configuration -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="space-y-3">
            <label class="block text-sm text-gray-300">
              Typ węzła (kebab-case)
              <input
                v-model="form.type"
                placeholder="quest"
                class="mt-1 w-full rounded border border-zinc-700/60 bg-zinc-900/60 p-2 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </label>
            <label class="block text-sm text-gray-300">
              Etykieta wyświetlana
              <input
                v-model="form.label"
                placeholder="Zadanie"
                class="mt-1 w-full rounded border border-zinc-700/60 bg-zinc-900/60 p-2 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </label>

            <label class="block text-sm text-gray-300">
              Theme color
              <select
                v-model="form.theme"
                class="mt-1 w-full rounded border border-zinc-700/60 bg-zinc-900/60 p-2 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                <option v-for="c in themes" :key="c.key" :value="c.key">
                  {{ c.key }}
                </option>
              </select>
            </label>

            <div class="block text-sm text-gray-300">
              Icon
              <div class="mt-2 grid grid-cols-5 gap-2">
                <button
                  v-for="it in iconOptions"
                  :key="it.key"
                  @click="form.icon = it.key"
                  :class="[
                    'rounded border p-2 flex items-center justify-center',
                    form.icon === it.key
                      ? 'border-emerald-500 bg-emerald-500/10'
                      : 'border-zinc-700/60 hover:border-zinc-600'
                  ]"
                  title="Choose icon"
                >
                  <component :is="it.comp" class="w-5 h-5 text-gray-200" />
                </button>
              </div>
            </div>

            <div class="block text-sm text-gray-300">
              Handles
              <div class="mt-2 grid grid-cols-2 gap-2">
                <label class="inline-flex items-center gap-2">
                  <input type="checkbox" v-model="form.handles.targetTop" class="accent-emerald-600" />
                  target: top
                </label>
                <label class="inline-flex items-center gap-2">
                  <input type="checkbox" v-model="form.handles.sourceBottom" class="accent-emerald-600" />
                  source: bottom
                </label>
                <label class="inline-flex items-center gap-2">
                  <input type="checkbox" v-model="form.handles.sourceRight" class="accent-emerald-600" />
                  source: right
                </label>
              </div>
            </div>
          </div> <!-- close left column -->
          <div class="space-y-3"><!-- right column content -->
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-300">Properties schema (JSON)</span>
              <div class="flex gap-2">
                <WfrpButton variant="ghost" size="sm" @click="loadPreset('event')">Preset: event</WfrpButton>
                <WfrpButton variant="ghost" size="sm" @click="loadPreset('npc')">npc</WfrpButton>
                <WfrpButton variant="ghost" size="sm" @click="loadPreset('location')">location</WfrpButton>
                <WfrpButton variant="ghost" size="sm" @click="loadPreset('item')">item</WfrpButton>
              </div>
            </div>
            <textarea
              v-model="form.propertiesText"
              rows="10"
              class="w-full rounded border border-zinc-700/60 bg-zinc-900/60 p-2 text-sm text-gray-100 font-mono"
              placeholder='[{"key":"description","label":"Description","type":"string"}]'
            ></textarea>
            <p v-if="propertiesError" class="text-xs text-red-400">{{ propertiesError }}</p>
          </div> <!-- close right column -->
        </div> <!-- close grid -->
      </div> <!-- close step-1 container -->

      <!-- Step 2: Research -->
      <div v-else-if="step === 2" class="space-y-3">
        <div class="flex items-center gap-2">
          <WfrpButton :disabled="researching" variant="primary" size="sm" @click="doResearch">
            <SparklesIcon v-if="!researching" class="w-4 h-4 mr-2" /> {{ researching ? 'Researching…' : 'Research with Tavily (LLM-backed)' }}
          </WfrpButton>
          <span class="text-xs text-gray-500">Derives insights via LLM; optional Tavily proxy supported</span>
        </div>
        <!-- Step 1 container closed above, keep adjacency for v-else-if below -->
        <div class="rounded border border-zinc-700/60 bg-zinc-900/60">
          <div v-if="researching" class="p-3 text-sm text-gray-400">Gathering sources…</div>
          <div v-else-if="research.length === 0" class="p-3 text-sm text-gray-500">No results yet.</div>
          <ul v-else class="divide-y divide-zinc-800">
            <li v-for="(r, idx) in research" :key="idx" class="p-3">
              <a :href="r.url" target="_blank" class="text-emerald-400 hover:text-emerald-300 text-sm">{{ r.title || r.url }}</a>
              <p class="text-xs text-gray-400 mt-1">{{ r.snippet }}</p>
              <div class="mt-2">
                <WfrpButton variant="ghost" size="sm" @click="applyResearchProps(r)">Use suggested fields (if any)</WfrpButton>
              </div>
            </li>
          </ul>
        </div>
      </div>

      <!-- Step 3: Plan -->
      <div v-else-if="step === 3" class="space-y-3">
        <div class="flex items-center gap-2">
          <WfrpButton :disabled="planning" variant="primary" size="sm" @click="doPlan">
            <SparklesIcon v-if="!planning" class="w-4 h-4 mr-2" /> {{ planning ? 'Planning…' : 'Auto-plan with Sequential Thinking' }}
          </WfrpButton>
          <span class="text-xs text-gray-500">Suggest properties/slots/preview data</span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <h4 class="text-sm text-gray-300 mb-1">Plan (JSON)</h4>
            <textarea
              v-model="planText"
              rows="10"
              class="w-full rounded border border-zinc-700/60 bg-zinc-900/60 p-2 text-sm text-gray-100 font-mono"
            ></textarea>
          </div>
          <div>
            <h4 class="text-sm text-gray-300 mb-1">Actions</h4>
            <div class="flex gap-2">
              <WfrpButton variant="outline" size="sm" @click="mergePlan">Merge plan into properties</WfrpButton>
              <WfrpButton variant="ghost" size="sm" @click="loadPreviewFromPlan">Load preview data</WfrpButton>
            </div>
            <div class="mt-3">
              <h5 class="text-xs text-gray-400 mb-1">Preview data</h5>
              <textarea
                v-model="previewDataText"
                rows="8"
                class="w-full rounded border border-zinc-700/60 bg-zinc-900/60 p-2 text-sm text-gray-100 font-mono"
              ></textarea>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 4: Generate -->
      <div v-else-if="step === 4" class="space-y-4">
        <div class="flex items-center gap-2">
          <WfrpButton :disabled="generating" variant="primary" size="sm" @click="doGenerateSFC">
            <SparklesIcon v-if="!generating" class="w-4 h-4 mr-2" /> {{ generating ? 'Generating…' : 'Generate SFC (Context-guided)' }}
          </WfrpButton>
          <WfrpButton variant="outline" size="sm" @click="registerPreview">Register & Preview (runtime)</WfrpButton>
          <WfrpButton variant="ghost" size="sm" :disabled="!codeSFC" @click="downloadSFC">Download .vue</WfrpButton>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 class="text-sm text-gray-300 mb-1">Generated .vue (edit as needed)</h4>
            <textarea
              v-model="codeSFC"
              rows="22"
              class="w-full rounded border border-zinc-700/60 bg-zinc-900/60 p-2 text-xs text-gray-100 font-mono"
              placeholder="/* generated component code will appear here */"
            ></textarea>
          </div>
          <div>
            <h4 class="text-sm text-gray-300 mb-1">Interactive Preview</h4>
            <div class="rounded border border-zinc-700/60 bg-zinc-900/60 p-3">
              <component
                v-if="runtimeComp"
                :is="runtimeComp"
                :id="'preview-' + form.type"
                :data="previewData"
                :selected="false"
                :connecting="false"
              />
              <div v-else class="text-sm text-gray-500">Click “Register & Preview” to see a live preview.</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="flex items-center justify-between w-full">
        <div class="text-xs text-gray-500">
          Tip: You can refine props after generation; file can be saved to NodeTypes/{{ properCase(form.type) }}Node.vue
        </div>
        <div class="flex items-center gap-2">
          <WfrpButton variant="ghost" @click="close">Close</WfrpButton>
          <WfrpButton v-if="step > 1" variant="outline" @click="step--">Back</WfrpButton>
          <WfrpButton v-if="step < 4" variant="primary" :disabled="!canGoNext" @click="step++">Next</WfrpButton>
          <WfrpButton v-else variant="primary" :disabled="!canFinish" @click="emitGenerated">Finish</WfrpButton>
        </div>
      </div>
    </template>
  </WfrpModal>
</template>

<script setup lang="ts">
import { ref, computed, defineComponent, h } from 'vue'
import { Handle } from '@vue-flow/core'
import { useAgno } from '@/composables/useAgno'
import { useWarhammerAGI } from '@/composables/useWarhammerAGI'
import WfrpModal from '@/components/ui/WfrpModal.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import {
  CalendarIcon,
  UserIcon,
  BuildingOfficeIcon,
  CubeIcon,
  SparklesIcon,
  MapIcon,
  BookOpenIcon,
  ShieldCheckIcon,
  AcademicCapIcon,
  ChatBubbleLeftRightIcon,
  BeakerIcon
} from '@heroicons/vue/24/outline'

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'generated', payload: { type: string; label: string; component: any; icon?: any }): void
}>()

const open = ref(true)
const modalTitle = computed(() => `Kreator Węzłów Przygody`)
const { sendMessage } = useAgno('json')
const { getActiveAgents, processUserInput } = useWarhammerAGI()

const step = ref(1)
const selectedAgent = ref(null)

// Dostępni agenci AI dla kreatora węzłów
const availableAgents = [
  {
    id: 'adventure-planner',
    name: 'Architekt Przygód',
    description: 'Specjalista od planowania kompleksowych przygód',
    icon: MapIcon
  },
  {
    id: 'story-weaver',
    name: 'Tkacz Opowieści',
    description: 'Tworzy narracyjne elementy i dialogi',
    icon: BookOpenIcon
  },
  {
    id: 'npc-generator',
    name: 'Kreator Postaci',
    description: 'Generuje realistyczne NPC z historiami',
    icon: UserIcon
  },
  {
    id: 'combat-manager',
    name: 'Zarządca Walki',
    description: 'Projektuje sceny walki i wyzwania',
    icon: ShieldCheckIcon
  },
  {
    id: 'lore-keeper',
    name: 'Strażnik Wiedzy',
    description: 'Dostarcza informacje o świecie Warhammer',
    icon: AcademicCapIcon
  }
]
const themes = [
  { key: 'amber', colors: { baseFrom: 'from-amber-800', baseTo: 'to-amber-900', border: 'border-amber-600', text: 'text-amber-100', chip: 'text-amber-300', bgSoft: 'bg-amber-900 bg-opacity-30' } },
  { key: 'yellow', colors: { baseFrom: 'from-yellow-600', baseTo: 'to-yellow-700', border: 'border-yellow-500', text: 'text-yellow-100', chip: 'text-yellow-300', bgSoft: 'bg-yellow-800 bg-opacity-30' } },
  { key: 'emerald', colors: { baseFrom: 'from-emerald-700', baseTo: 'to-emerald-800', border: 'border-emerald-500', text: 'text-emerald-100', chip: 'text-emerald-300', bgSoft: 'bg-emerald-900 bg-opacity-30' } },
  { key: 'blue', colors: { baseFrom: 'from-blue-700', baseTo: 'to-blue-800', border: 'border-blue-600', text: 'text-blue-100', chip: 'text-blue-300', bgSoft: 'bg-blue-900 bg-opacity-30' } },
  { key: 'purple', colors: { baseFrom: 'from-purple-700', baseTo: 'to-purple-800', border: 'border-purple-600', text: 'text-purple-100', chip: 'text-purple-300', bgSoft: 'bg-purple-900 bg-opacity-30' } },
]
const iconOptions = [
  { key: 'calendar', comp: CalendarIcon },
  { key: 'user', comp: UserIcon },
  { key: 'building', comp: BuildingOfficeIcon },
  { key: 'cube', comp: CubeIcon },
  { key: 'sparkles', comp: SparklesIcon },
]
const iconMap: Record<string, any> = {
  calendar: CalendarIcon, user: UserIcon, building: BuildingOfficeIcon, cube: CubeIcon, sparkles: SparklesIcon
}

const form = ref({
  type: '',
  label: '',
  theme: themes[0].key,
  icon: 'sparkles',
  handles: {
    targetTop: true,
    sourceBottom: true,
    sourceRight: true,
  },
  propertiesText: `[{"key":"description","label":"Description","type":"string"}]`,
})
const propertiesError = ref<string | null>(null)

const research = ref<{ title?: string; url: string; snippet?: string; props?: any[] }[]>([])
const researching = ref(false)

const planning = ref(false)
const planText = ref('')
const previewDataText = ref('{"description": "Example description"}')
const previewData = computed(() => {
  try {
    return JSON.parse(previewDataText.value || '{}')
  } catch {
    return {}
  }
})

const generating = ref(false)
const codeSFC = ref('')
const runtimeComp = ref<any | null>(null)

const canGoNext = computed(() => {
  if (step.value === 1) {
    return !!form.value.type.trim() && !!form.value.label.trim() && parseProps().ok
  }
  if (step.value === 2) return true
  if (step.value === 3) return true
  return true
})
const canFinish = computed(() => !!runtimeComp.value || !!codeSFC.value)

function stepClass(n: number) {
  return [
    'px-2 py-1 rounded border',
    n === step.value
      ? 'border-emerald-500 text-emerald-400 bg-emerald-500/10'
      : 'border-zinc-700/60 text-zinc-400'
  ]
}

function properCase(s: string) {
  if (!s) return s
  return s.replace(/(^|[-_ ])(\w)/g, (_: string, __: string, c: string) => c.toUpperCase()).replace(/[-_ ]/g, '')
}

function parseProps(): { ok: boolean; value: Array<{ key: string; label?: string; type?: string }> } {
  try {
    const val = JSON.parse(form.value.propertiesText || '[]')
    if (!Array.isArray(val)) throw new Error('not array')
    propertiesError.value = null
    return { ok: true, value: val }
  } catch {
    propertiesError.value = 'Invalid JSON'
    return { ok: false, value: [] }
  }
}

function loadPreset(kind: 'event'|'npc'|'location'|'item') {
  const presetMap: Record<string, any[]> = {
    event: [
      { key: 'description', label: 'Description', type: 'string' },
      { key: 'difficulty', label: 'Difficulty', type: 'enum:easy|average|hard|veryHard' },
      { key: 'duration', label: 'Duration', type: 'string' },
      { key: 'participants', label: 'Participants', type: 'string' },
      { key: 'tags', label: 'Tags', type: 'string[]' },
    ],
    npc: [
      { key: 'description', label: 'Description', type: 'string' },
      { key: 'race', label: 'Race', type: 'enum:human|dwarf|elf|halfling' },
      { key: 'career', label: 'Career', type: 'string' },
      { key: 'attitude', label: 'Attitude', type: 'enum:friendly|neutral|hostile|suspicious' },
      { key: 'importance', label: 'Importance', type: 'enum:minor|major|critical' },
      { key: 'tags', label: 'Tags', type: 'string[]' },
    ],
    location: [
      { key: 'description', label: 'Description', type: 'string' },
      { key: 'region', label: 'Region', type: 'string' },
      { key: 'threat', label: 'Threat Level', type: 'enum:low|medium|high' },
      { key: 'tags', label: 'Tags', type: 'string[]' },
    ],
    item: [
      { key: 'description', label: 'Description', type: 'string' },
      { key: 'rarity', label: 'Rarity', type: 'enum:common|uncommon|rare|legendary' },
      { key: 'value', label: 'Value', type: 'string' },
      { key: 'tags', label: 'Tags', type: 'string[]' },
    ],
  }
  form.value.propertiesText = JSON.stringify(presetMap[kind], null, 2)
}

async function doResearch() {
  researching.value = true
  research.value = []
  try {
    // Try optional proxy (if present)
    const q = `vue flow custom node "${form.value.type || form.value.label}" best practices`
    try {
      const res = await fetch('/.netlify/functions/tavily-proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q, max_results: 5 })
      })
      if (res.ok) {
        const data = await res.json()
        const items = Array.isArray(data?.results) ? data.results : []
        research.value = items.map((r: any) => ({
          title: r.title,
          url: r.url,
          snippet: r.content?.slice(0, 220),
          props: r.props || undefined,
        }))
      }
    } catch {
      // ignore proxy errors; continue with LLM fallback
    }

    if (research.value.length === 0) {
      // LLM fallback: propose fields and links
      const out = await sendMessage({
        prompt: `Given a Vue Flow custom node of type "${form.value.type}" (label "${form.value.label}"), propose 1-2 relevant documentation links and a short list of recommended fields.\nReturn JSON: { "links":[{"title":"","url":""}], "props":[{"key":"","label":"","type":""}] }`,
        model: 'openrouter/horizon-alpha',
        temperature: 0.3,
        max_tokens: 500,
        domain: 'general',
        stream: false
      })
      if (out) {
        try {
          const js = JSON.parse(out)
          const links = Array.isArray(js?.links) ? js.links : []
          const props = Array.isArray(js?.props) ? js.props : []
          research.value = links.map((l: any) => ({ title: l.title, url: l.url, snippet: 'LLM-suggested reference', props }))
        } catch {
          research.value = [
            { url: 'https://vueflow.dev/guide/custom-nodes', title: 'Vue Flow Custom Nodes', snippet: 'Guidance on building custom nodes with Handles and data props.' }
          ]
        }
      }
    }
  } finally {
    researching.value = false
  }
}

function applyResearchProps(r: any) {
  if (Array.isArray(r?.props) && r.props.length) {
    try {
      const cur = parseProps().value
      const merged = [...cur]
      for (const p of r.props) {
        if (!merged.find((m) => m.key === p.key)) merged.push(p)
      }
      form.value.propertiesText = JSON.stringify(merged, null, 2)
    } catch {}
  }
}

async function doPlan() {
  planning.value = true
  try {
    const props = parseProps().value
    const prompt = `You are a senior Vue + Vue Flow engineer. Plan a new Adventure Flow node type.

Type: ${form.value.type}
Label: ${form.value.label}
Theme: ${form.value.theme}
Base properties: ${JSON.stringify(props)}

Return strictly JSON with:
{
  "properties": [ { "key": "string", "label": "string", "type": "string" } ],
  "previewData": { "...": "..." },
  "notes": "short guidance for node UI"
}`
    const out = await sendMessage({
      prompt,
      model: 'openrouter/horizon-alpha',
      temperature: 0.4,
      max_tokens: 800,
      domain: 'general',
      stream: false
    })
    if (out) {
      planText.value = out
      try {
        const js = JSON.parse(out)
        if (js?.previewData) {
          previewDataText.value = JSON.stringify(js.previewData, null, 2)
        }
      } catch {}
    }
  } finally {
    planning.value = false
  }
}

function mergePlan() {
  try {
    const js = JSON.parse(planText.value || '{}')
    if (Array.isArray(js?.properties)) {
      const cur = parseProps().value
      const merged = [...cur]
      for (const p of js.properties) {
        if (!merged.find((m) => m.key === p.key)) merged.push(p)
      }
      form.value.propertiesText = JSON.stringify(merged, null, 2)
    }
  } catch {}
}

function loadPreviewFromPlan() {
  try {
    const js = JSON.parse(planText.value || '{}')
    if (js?.previewData) {
      previewDataText.value = JSON.stringify(js.previewData, null, 2)
    }
  } catch {}
}

function themeClasses(themeKey: string) {
  const t = themes.find((t) => t.key === themeKey) || themes[0]
  return t.colors
}

function swatchColorHex(themeKey: string) {
  switch (themeKey) {
    case 'amber': return '#8B4513'
    case 'yellow': return '#FFD700'
    case 'emerald': return '#10B981'
    case 'blue': return '#4169E1'
    case 'purple': return '#7C3AED'
    default: return '#8B4513'
  }
}

function iconTagName(k: string) {
  const map: Record<string, string> = { calendar: 'CalendarIcon', user: 'UserIcon', building: 'BuildingOfficeIcon', cube: 'CubeIcon', sparkles: 'SparklesIcon' }
  return map[k] || 'SparklesIcon'
}
function iconImportName(k: string) {
  return iconTagName(k)
}

function buildSFCCode(): string {
  const t = themeClasses(form.value.theme)
  const propsArr = parseProps().value
  const iconName = (form.value.icon in iconMap) ? form.value.icon : 'sparkles'

  const handles: string[] = []
  if (form.value.handles.targetTop) handles.push(`<Handle type="target" position="top" class="handle handle-target" :style="{ background: '${swatchColorHex(form.value.theme)}' }" />`)
  if (form.value.handles.sourceBottom) handles.push(`<Handle type="source" position="bottom" class="handle handle-source" :style="{ background: '${swatchColorHex(form.value.theme)}' }" />`)
  if (form.value.handles.sourceRight) handles.push(`<Handle type="source" position="right" class="handle handle-source" :style="{ background: '${swatchColorHex(form.value.theme)}' }" />`)

  const propsHtml = propsArr.map((p) => {
    if (p.key === 'tags') {
      return `
      <div v-if="data.tags && data.tags.length" class="node-tags">
        <span v-for="tag in data.tags" :key="tag" class="tag">{{ tag }}</span>
      </div>`
    }
    return `
      <div v-if="data.${p.key}" class="property">
        <span class="property-label">${p.label || p.key}:</span>
        <span class="property-value">{{ data.${p.key} }}</span>
      </div>`
  }).join('\n')

  // Avoid literal closing tag sequences in this SFC generator to keep the SFC parser safe
  const scriptOpen = '<script setup lang="ts">'
  const scriptClose = '</scr' + 'ipt>'
  const styleOpen = '<style scoped>'
  const styleClose = '</sty' + 'le>'

  const sfc =
`<template>
  <div class="${form.value.type}-node ${t.baseFrom} ${t.baseTo} border-2 ${t.border} rounded-lg shadow-lg min-w-64 max-w-80">
    <!-- Header -->
    <div class="node-header border-b ${t.border} border-opacity-30 p-3 flex items-center">
      <div class="node-icon flex-shrink-0 w-8 h-8 ${t.bgSoft?.replace('bg-opacity-30', '')} rounded-full flex items-center justify-center ${t.text} mr-3">
        <${iconTagName(iconName)} class="w-5 h-5" />
      </div>
      <div class="node-title flex-1 min-w-0">
        <h4 class="text-sm font-semibold ${t.text} truncate">{{ data.label || '${form.value.label}' }}</h4>
        <span class="node-type ${t.chip} opacity-80">${form.value.label}</span>
      </div>
    </div>

    <!-- Content -->
    <div class="node-content p-3 space-y-3">
      <div v-if="data.description" class="node-description ${t.text} leading-relaxed text-sm">
        {{ data.description }}
      </div>
      <div class="node-properties space-y-1 text-xs">
${propsHtml}
      </div>
    </div>

${handles.join('\n')}
  </div>
</template>

${scriptOpen}
import { Handle } from '@vue-flow/core'
import { ${iconImportName(iconName)} } from '@heroicons/vue/24/outline'

interface Props {
  id: string
  data: Record<string, any>
  selected?: boolean
  connecting?: boolean
}
defineProps<Props>()
${scriptClose}

${styleOpen}
.handle { @apply w-3 h-3 border-2 border-white; }
.handle-target { top: -6px; }
.handle-source { bottom: -6px; }
.handle-source[data-position="right"] { right: -6px; bottom: 50%; transform: translateY(50%); }
.node-description {
  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
}
${styleClose}
`
  return sfc.trim()
}

async function doGenerateSFC() {
  generating.value = true
  try {
    codeSFC.value = buildSFCCode()
  } finally {
    generating.value = false
  }
}

function registerPreview() {
  // Build a minimal runtime component for preview
  const t = themeClasses(form.value.theme)
  const Icon = iconMap[form.value.icon] || SparklesIcon
  const propsDef = parseProps().value

  runtimeComp.value = defineComponent({
    name: properCase(form.value.type) + 'PreviewNode',
    props: {
      id: { type: String, required: true },
      data: { type: Object as any, required: true },
      selected: { type: Boolean, default: false },
      connecting: { type: Boolean, default: false },
    },
    setup(props) {
      return () => h(
        'div',
        { class: `${form.value.type}-node ${t.baseFrom} ${t.baseTo} border-2 ${t.border} rounded-lg shadow-lg min-w-64 max-w-80` },
        [
          // Header
          h('div', { class: `p-3 flex items-center border-b ${t.border} border-opacity-30` }, [
            h('div', { class: `flex-shrink-0 w-8 h-8 ${t.bgSoft?.replace('bg-opacity-30', '')} rounded-full flex items-center justify-center ${t.text} mr-3` }, [
              h(Icon, { class: 'w-5 h-5' })
            ]),
            h('div', { class: 'flex-1 min-w-0' }, [
              h('h4', { class: `text-sm font-semibold ${t.text} truncate` }, String((props as any).data?.label || form.value.label)),
              h('span', { class: `text-xs ${t.chip} opacity-80` }, form.value.label)
            ])
          ]),
          // Content
          h('div', { class: 'p-3 space-y-3' }, [
            (props as any).data?.description ? h('div', { class: `text-sm ${t.text} leading-relaxed` }, String((props as any).data.description)) : null,
            h('div', { class: 'space-y-1 text-xs' }, [
              ...propsDef.map((p) => {
                if (p.key === 'description') return null
                const val = (props as any).data?.[p.key]
                if (!val || (Array.isArray(val) && val.length === 0)) return null
                if (p.key === 'tags' && Array.isArray(val)) {
                  return h('div', { class: 'node-tags flex flex-wrap gap-1' }, (val as string[]).map((tag) =>
                    h('span', { class: 'tag px-2 py-1 bg-zinc-800/60 text-zinc-200 text-xs rounded-full' }, tag)
                  ))
                }
                return h('div', { class: 'property flex items-center justify-between' }, [
                  h('span', { class: 'property-label text-zinc-400' }, p.label || p.key),
                  h('span', { class: `property-value ${t.text} font-medium` }, String(val))
                ])
              }).filter(Boolean) as any
            ])
          ]),
          // Handles (visual only in preview)
          form.value.handles.targetTop ? h(Handle as any, { type: 'target', position: 'top', class: 'handle handle-target', style: { background: swatchColorHex(form.value.theme) } }) : null,
          form.value.handles.sourceBottom ? h(Handle as any, { type: 'source', position: 'bottom', class: 'handle handle-source', style: { background: swatchColorHex(form.value.theme) } }) : null,
          form.value.handles.sourceRight ? h(Handle as any, { type: 'source', position: 'right', class: 'handle handle-source', style: { background: swatchColorHex(form.value.theme) } }) : null,
        ]
      )
    }
  })
}

function downloadSFC() {
  const name = `${properCase(form.value.type)}Node.vue`
  const blob = new Blob([codeSFC.value || buildSFCCode()], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function emitGenerated() {
  // Ensure we have a runtime component; if not, register a default one on-the-fly
  if (!runtimeComp.value) {
    registerPreview()
  }
  emit('generated', {
    type: form.value.type,
    label: form.value.label,
    component: runtimeComp.value,
    icon: iconMap[form.value.icon] || SparklesIcon,
  })
}

function close() {
  emit('close')
}
</script>

<style scoped>
/* Minimal local styles; node styles are Tailwind-based in generated code or preview */
</style>