# Technical Specification
# Warhammer GM Assistant

## 1. Technology Stack Overview

### 1.1 Core Technologies
- **Frontend Framework:** Vue.js 3 with Composition API
- **UI Components:** Vue Bits (80+ animated components)
- **Styling:** Tailwind CSS with custom WFRP theme
- **Backend:** Convex (serverless, real-time database)
- **AI Integration:** OpenRouter API (multi-model routing)
- **Authentication:** Convex Auth with OAuth providers
- **Deployment:** Vercel (frontend) + Convex Cloud (backend)

### 1.2 Development Tools
- **Package Manager:** pnpm (performance optimized)
- **Build Tool:** Vite (fast development server)
- **TypeScript:** Full type safety across frontend and backend
- **Testing:** Vitest + Vue Testing Library
- **Code Quality:** ESLint + Prettier + Husky pre-commit hooks

## 2. Frontend Architecture

### 2.1 Vue.js Application Structure

```
src/
├── components/
│   ├── ui/           # Vue Bits wrapper components
│   ├── forms/        # Generation forms
│   ├── chat/         # NPC conversation components
│   └── campaign/     # Campaign management
├── views/
│   ├── Dashboard.vue
│   ├── Generator.vue
│   ├── Chat.vue
│   └── Campaigns.vue
├── composables/
│   ├── useConvex.ts  # Convex integration
│   ├── useAI.ts      # OpenRouter API calls
│   └── useWFRP.ts    # WFRP lore and rules
├── stores/
│   ├── auth.ts       # User authentication
│   ├── campaigns.ts  # Campaign state
│   └── ui.ts         # UI state (theme, modals)
└── utils/
    ├── ai-prompts.ts # AI prompt templates
    └── wfrp-data.ts  # WFRP races, careers, etc.
```

### 2.2 Vue Bits Integration

```typescript
// Example: Animated Adventure Card Component
<template>
  <AnimatedCard
    :hover-effect="'scale-glow'"
    :animation-duration="300"
    class="bg-gray-900 border-red-800"
  >
    <AnimatedText
      :text="adventure.title"
      :effect="'fade-in-letters'"
      :delay="100"
      class="text-gold-400 font-medieval"
    />
    <AnimatedButton
      @click="openAdventure"
      :loading="isLoading"
      :ripple-color="'red'"
    >
      Open Adventure
    </AnimatedButton>
  </AnimatedCard>
</template>

<script setup lang="ts">
import { AnimatedCard, AnimatedText, AnimatedButton } from 'vue-bits'
import type { Adventure } from '@/types/wfrp'

interface Props {
  adventure: Adventure
}

const props = defineProps<Props>()
const isLoading = ref(false)

const openAdventure = async () => {
  isLoading.value = true
  // Navigate to adventure detail
  await router.push(`/adventures/${props.adventure.id}`)
  isLoading.value = false
}
</script>
```

### 2.3 State Management with Pinia

```typescript
// stores/campaigns.ts
import { defineStore } from 'pinia'
import { useConvex } from '@/composables/useConvex'
import type { Campaign, Generation } from '@/types/wfrp'

export const useCampaignsStore = defineStore('campaigns', () => {
  const { query, mutation } = useConvex()
  
  const campaigns = ref<Campaign[]>([])
  const currentCampaign = ref<Campaign | null>(null)
  const generations = ref<Generation[]>([])

  const loadCampaigns = async () => {
    campaigns.value = await query('campaigns:list')
  }

  const createCampaign = async (data: Partial<Campaign>) => {
    const newCampaign = await mutation('campaigns:create', data)
    campaigns.value.push(newCampaign)
    return newCampaign
  }

  const generateContent = async (prompt: string, type: string) => {
    const generation = await mutation('ai:generate', {
      campaignId: currentCampaign.value?._id,
      prompt,
      type
    })
    generations.value.push(generation)
    return generation
  }

  return {
    campaigns,
    currentCampaign,
    generations,
    loadCampaigns,
    createCampaign,
    generateContent
  }
})
```

## 3. Backend Architecture (Convex)

### 3.1 Database Schema

```typescript
// convex/schema.ts
import { defineSchema, defineTable } from "convex/server"
import { v } from "convex/values"

export default defineSchema({
  users: defineTable({
    email: v.string(),
    name: v.string(),
    preferences: v.object({
      defaultAIModel: v.string(),
      theme: v.union(v.literal("dark"), v.literal("light")),
      language: v.union(v.literal("en"), v.literal("pl"))
    }),
    subscription: v.union(v.literal("free"), v.literal("premium")),
    createdAt: v.number()
  }).index("by_email", ["email"]),

  campaigns: defineTable({
    userId: v.id("users"),
    name: v.string(),
    description: v.string(),
    settings: v.object({
      defaultRace: v.optional(v.string()),
      preferredFaction: v.optional(v.string()),
      campaignTone: v.string()
    }),
    createdAt: v.number(),
    updatedAt: v.number()
  }).index("by_user", ["userId"]),

  generations: defineTable({
    campaignId: v.id("campaigns"),
    userId: v.id("users"),
    type: v.union(
      v.literal("adventure"),
      v.literal("npc"),
      v.literal("item"),
      v.literal("map"),
      v.literal("event")
    ),
    prompt: v.string(),
    content: v.any(), // Generated content (flexible structure)
    aiModel: v.string(),
    metadata: v.object({
      tokens: v.number(),
      cost: v.number(),
      generationTime: v.number()
    }),
    createdAt: v.number()
  }).index("by_campaign", ["campaignId"])
    .index("by_user", ["userId"])
    .index("by_type", ["type"]),

  conversations: defineTable({
    campaignId: v.id("campaigns"),
    npcId: v.string(), // Reference to NPC in generation content
    messages: v.array(v.object({
      role: v.union(v.literal("user"), v.literal("assistant")),
      content: v.string(),
      timestamp: v.number()
    })),
    isActive: v.boolean(),
    createdAt: v.number()
  }).index("by_campaign", ["campaignId"])
})
```

### 3.2 Convex Functions

```typescript
// convex/ai.ts - AI Generation Functions
import { mutation, query } from "./_generated/server"
import { v } from "convex/values"
import { OpenRouter } from "./lib/openrouter"

export const generate = mutation({
  args: {
    campaignId: v.id("campaigns"),
    prompt: v.string(),
    type: v.string(),
    parameters: v.optional(v.object({
      race: v.optional(v.string()),
      faction: v.optional(v.string()),
      difficulty: v.optional(v.string())
    }))
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error("Not authenticated")

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email))
      .first()

    if (!user) throw new Error("User not found")

    // Build AI prompt based on type and parameters
    const enhancedPrompt = buildWFRPPrompt(args.prompt, args.type, args.parameters)
    
    // Call OpenRouter API
    const openRouter = new OpenRouter(process.env.OPENROUTER_API_KEY!)
    const startTime = Date.now()
    
    const response = await openRouter.generate({
      model: user.preferences.defaultAIModel || "openai/gpt-4",
      prompt: enhancedPrompt,
      maxTokens: getMaxTokensForType(args.type)
    })

    const generationTime = Date.now() - startTime

    // Save generation to database
    const generation = await ctx.db.insert("generations", {
      campaignId: args.campaignId,
      userId: user._id,
      type: args.type as any,
      prompt: args.prompt,
      content: response.content,
      aiModel: response.model,
      metadata: {
        tokens: response.usage.totalTokens,
        cost: calculateCost(response.usage.totalTokens, response.model),
        generationTime
      },
      createdAt: Date.now()
    })

    return { generationId: generation, content: response.content }
  }
})

// Helper function to build WFRP-specific prompts
function buildWFRPPrompt(userPrompt: string, type: string, parameters?: any): string {
  const baseContext = `
    You are an expert Warhammer Fantasy Roleplay (WFRP 4th Edition) Game Master assistant.
    The setting is the grim and perilous Old World, where Chaos threatens civilization.
    
    Key lore elements to remember:
    - The Empire: Human nation inspired by Holy Roman Empire
    - Chaos: Corrupting force with four main gods (Khorne, Tzeentch, Nurgle, Slaanesh)
    - Races: Humans (most common), Dwarfs, Elves, Halflings
    - Magic: Dangerous and corrupting, regulated by Colleges of Magic
    - Technology: Renaissance-era with some fantasy elements
  `

  const typeSpecificInstructions = {
    adventure: `Generate a complete WFRP adventure including:
      - Background and setup
      - Key NPCs with motivations
      - Locations and encounters
      - Potential complications
      - Rewards and consequences`,
    npc: `Create a detailed NPC with:
      - Name and physical description
      - Race and career (use WFRP careers)
      - Personality traits and motivations
      - Background and connections
      - Basic game statistics if relevant`,
    item: `Design a WFRP item with:
      - Name and description
      - Mechanical effects (if magical)
      - History and significance
      - Value and availability`,
    map: `Describe a location with:
      - Physical layout and features
      - Important areas and their purposes
      - Inhabitants and their activities
      - Potential adventure hooks`
  }

  let prompt = baseContext + "\n\n" + typeSpecificInstructions[type as keyof typeof typeSpecificInstructions]
  
  if (parameters) {
    if (parameters.race) prompt += `\nFocus on ${parameters.race} characters/culture.`
    if (parameters.faction) prompt += `\nIncorporate ${parameters.faction} elements.`
    if (parameters.difficulty) prompt += `\nDifficulty level: ${parameters.difficulty}.`
  }

  prompt += `\n\nUser Request: ${userPrompt}`
  
  return prompt
}
```

### 3.3 Real-time Chat Implementation

```typescript
// convex/chat.ts
import { mutation, query } from "./_generated/server"
import { v } from "convex/values"

export const sendMessage = mutation({
  args: {
    conversationId: v.id("conversations"),
    message: v.string()
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error("Not authenticated")

    // Get conversation context
    const conversation = await ctx.db.get(args.conversationId)
    if (!conversation) throw new Error("Conversation not found")

    // Add user message
    const updatedMessages = [
      ...conversation.messages,
      {
        role: "user" as const,
        content: args.message,
        timestamp: Date.now()
      }
    ]

    // Generate NPC response using AI
    const npcResponse = await generateNPCResponse(
      conversation.npcId,
      updatedMessages,
      conversation.campaignId
    )

    // Add NPC response
    updatedMessages.push({
      role: "assistant" as const,
      content: npcResponse,
      timestamp: Date.now()
    })

    // Update conversation
    await ctx.db.patch(args.conversationId, {
      messages: updatedMessages
    })

    return npcResponse
  }
})

async function generateNPCResponse(
  npcId: string,
  messageHistory: any[],
  campaignId: string
): Promise<string> {
  // Implementation would call OpenRouter with NPC context
  // and conversation history to generate appropriate response
  return "NPC response placeholder"
}
```

## 4. AI Integration (OpenRouter)

### 4.1 OpenRouter Client

```typescript
// lib/openrouter.ts
export class OpenRouter {
  private apiKey: string
  private baseUrl = "https://openrouter.ai/api/v1"

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  async generate(params: {
    model: string
    prompt: string
    maxTokens: number
    temperature?: number
  }) {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://warhammer-gm-assistant.com",
        "X-Title": "Warhammer GM Assistant"
      },
      body: JSON.stringify({
        model: params.model,
        messages: [
          { role: "user", content: params.prompt }
        ],
        max_tokens: params.maxTokens,
        temperature: params.temperature || 0.7
      })
    })

    if (!response.ok) {
      throw new Error(`OpenRouter API error: ${response.statusText}`)
    }

    return await response.json()
  }

  // Model selection based on task type
  static getOptimalModel(taskType: string, userTier: string): string {
    const models = {
      conversation: {
        free: "anthropic/claude-3-haiku",
        premium: "anthropic/claude-3-sonnet"
      },
      generation: {
        free: "openai/gpt-3.5-turbo",
        premium: "openai/gpt-4"
      },
      image: {
        free: "openai/dall-e-2",
        premium: "openai/dall-e-3"
      }
    }

    return models[taskType as keyof typeof models]?.[userTier as keyof typeof models.conversation] || models.generation.free
  }
}
```

## 5. Deployment & DevOps

### 5.1 Environment Configuration

```typescript
// .env.local
VITE_CONVEX_URL=https://your-convex-deployment.convex.cloud
CONVEX_DEPLOY_KEY=your-deploy-key
OPENROUTER_API_KEY=your-openrouter-key
GOOGLE_CLIENT_ID=your-google-oauth-id
GOOGLE_CLIENT_SECRET=your-google-oauth-secret
```

### 5.2 Build & Deployment Scripts

```json
// package.json scripts
{
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc && vite build",
    "preview": "vite preview",
    "convex:dev": "convex dev",
    "convex:deploy": "convex deploy",
    "deploy": "npm run build && npm run convex:deploy && vercel --prod",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "lint": "eslint . --ext .vue,.js,.jsx,.cjs,.mjs,.ts,.tsx,.cts,.mts --fix",
    "format": "prettier --write src/"
  }
}
```

This technical specification provides the foundation for implementing the Warhammer GM Assistant with modern web technologies, ensuring scalability, maintainability, and an excellent user experience.
