# Project Setup Guide
# Warhammer GM Assistant

## 1. Prerequisites

### 1.1 Required Software
- **Node.js:** v18+ (recommended: v20 LTS)
- **pnpm:** v8+ (install with `npm install -g pnpm`)
- **Git:** Latest version
- **VS Code:** Recommended IDE with Vue extensions

### 1.2 Required Accounts & API Keys
- **Convex Account:** Sign up at https://convex.dev
- **OpenRouter Account:** Sign up at https://openrouter.ai
- **Vercel Account:** Sign up at https://vercel.com (for deployment)
- **Google OAuth:** For authentication (optional, can use email auth)

## 2. Initial Project Setup

### 2.1 Create Vue.js Project

```bash
# Create new Vue project with TypeScript
pnpm create vue@latest warhammer-gm-assistant

# Navigate to project directory
cd warhammer-gm-assistant

# Install dependencies
pnpm install

# Install additional dependencies
pnpm add @convex-dev/auth convex vue-bits tailwindcss @tailwindcss/typography
pnpm add -D @types/node vitest @vue/test-utils happy-dom
```

### 2.2 Initialize Convex Backend

```bash
#

# This creates:
# - convex/ directory with backend code
# - .env.local with CONVEX_URL
```

### 2.3 Configure Tailwind CSS

```bash
# Initialize Tailwind
npx tailwindcss init -p
```

```javascript
// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Warhammer Fantasy color palette
        'wfrp': {
          'dark': '#0a0a0a',
          'gray': '#1a1a1a',
          'red': '#8b0000',
          'gold': '#ffd700',
          'silver': '#c0c0c0',
          'chaos': '#4a0e4e',
          'empire': '#1e3a8a',
        }
      },
      fontFamily: {
        'medieval': ['Cinzel', 'serif'],
        'body': ['Inter', 'sans-serif'],
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      }
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
```

## 3. Project Structure

### 3.1 Frontend Structure

```
src/
├── assets/
│   ├── images/
│   │   ├── wfrp-logo.png
│   │   ├── races/
│   │   └── factions/
│   └── styles/
│       ├── main.css
│       └── wfrp-theme.css
├── components/
│   ├── ui/
│   │   ├── WfrpCard.vue
│   │   ├── WfrpButton.vue
│   │   ├── WfrpModal.vue
│   │   └── WfrpLoader.vue
│   ├── forms/
│   │   ├── AdventureForm.vue
│   │   ├── NPCForm.vue
│   │   └── ParameterSelector.vue
│   ├── chat/
│   │   ├── ChatWindow.vue
│   │   ├── MessageBubble.vue
│   │   ├── NPCAvatar.vue
│   │   └── ChatInput.vue
│   ├── campaign/
│   │   ├── CampaignCard.vue
│   │   ├── CampaignList.vue
│   │   └── CampaignEditor.vue
│   └── layout/
│       ├── AppHeader.vue
│       ├── AppSidebar.vue
│       └── AppFooter.vue
├── views/
│   ├── Dashboard.vue
│   ├── Generator.vue
│   ├── Chat.vue
│   ├── Campaigns.vue
│   ├── Profile.vue
│   └── Auth.vue
├── composables/
│   ├── useConvex.ts
│   ├── useAI.ts
│   ├── useWFRP.ts
│   ├── useAuth.ts
│   └── useTheme.ts
├── stores/
│   ├── auth.ts
│   ├── campaigns.ts
│   ├── generations.ts
│   └── ui.ts
├── types/
│   ├── wfrp.ts
│   ├── api.ts
│   └── ui.ts
├── utils/
│   ├── ai-prompts.ts
│   ├── wfrp-data.ts
│   ├── constants.ts
│   └── helpers.ts
├── router/
│   └── index.ts
├── App.vue
└── main.ts
```

### 3.2 Backend Structure (Convex)

```
convex/
├── schema.ts              # Database schema
├── auth.config.ts         # Authentication configuration
├── _generated/            # Auto-generated Convex files
├── lib/
│   ├── openrouter.ts     # OpenRouter API client
│   ├── wfrp-prompts.ts   # WFRP-specific AI prompts
│   └── utils.ts          # Helper functions
├── functions/
│   ├── auth.ts           # Authentication functions
│   ├── campaigns.ts      # Campaign CRUD operations
│   ├── generations.ts    # AI generation functions
│   ├── chat.ts           # Real-time chat functions
│   └── users.ts          # User management
└── http.ts               # HTTP endpoints (if needed)
```

## 4. Environment Configuration

### 4.1 Environment Variables

```bash
# .env.local
VITE_CONVEX_URL=https://your-deployment.convex.cloud
CONVEX_DEPLOY_KEY=your-convex-deploy-key
OPENROUTER_API_KEY=sk-or-your-openrouter-key
GOOGLE_CLIENT_ID=your-google-oauth-client-id
GOOGLE_CLIENT_SECRET=your-google-oauth-secret
VITE_APP_NAME="Warhammer GM Assistant"
VITE_APP_VERSION="1.0.0"
```

### 4.2 Convex Configuration

```typescript
// convex/auth.config.ts
export default {
  providers: [
    {
      domain: "https://accounts.google.com",
      applicationID: "google",
    },
  ],
}
```

## 5. Development Workflow

### 5.1 Development Commands

```bash
# Start development servers (run in separate terminals)
pnpm dev          # Frontend development server
npx convex dev    # Convex backend development

# Build for production
pnpm build        # Build frontend
npx convex deploy # Deploy backend

# Testing
pnpm test         # Run unit tests
pnpm test:ui      # Run tests with UI

# Code quality
pnpm lint         # ESLint
pnpm format       # Prettier
```

### 5.2 Git Workflow

```bash
# Initial commit
git init
git add .
git commit -m "Initial project setup"

# Feature branch workflow
git checkout -b feature/adventure-generator
# ... make changes ...
git add .
git commit -m "Add adventure generator component"
git push origin feature/adventure-generator
# Create PR on GitHub
```

## 6. Key Configuration Files

### 6.1 Package.json

```json
{
  "name": "warhammer-gm-assistant",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc && vite build",
    "preview": "vite preview",
    "convex:dev": "convex dev",
    "convex:deploy": "convex deploy",
    "test": "vitest",
    "lint": "eslint . --ext .vue,.js,.jsx,.cjs,.mjs,.ts,.tsx,.cts,.mts --fix",
    "format": "prettier --write src/"
  },
  "dependencies": {
    "vue": "^3.3.4",
    "vue-router": "^4.2.4",
    "pinia": "^2.1.6",
    "convex": "^1.5.0",
    "@convex-dev/auth": "^0.0.25",
    "vue-bits": "^1.0.0",
    "@headlessui/vue": "^1.7.16",
    "@heroicons/vue": "^2.0.18"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^4.3.4",
    "typescript": "^5.1.6",
    "vue-tsc": "^1.8.8",
    "vite": "^4.4.9",
    "vitest": "^0.34.6",
    "@vue/test-utils": "^2.4.1",
    "happy-dom": "^10.0.3",
    "tailwindcss": "^3.3.3",
    "autoprefixer": "^10.4.15",
    "postcss": "^8.4.29",
    "eslint": "^8.49.0",
    "prettier": "^3.0.3"
  }
}
```

### 6.2 Vite Configuration

```typescript
// vite.config.ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  server: {
    port: 3000,
    open: true,
  },
  build: {
    target: 'esnext',
    sourcemap: true,
  },
  test: {
    environment: 'happy-dom',
  },
})
```

### 6.3 TypeScript Configuration

```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "preserve",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src/**/*.ts", "src/**/*.d.ts", "src/**/*.tsx", "src/**/*.vue"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

## 7. Next Steps

### 7.1 Immediate Tasks
1. **Setup Development Environment:** Follow steps 1-4 above
2. **Create Basic Components:** Start with UI components using Vue Bits
3. **Implement Authentication:** Set up Convex Auth with Google OAuth
4. **Build MVP Features:** Adventure generator and basic NPC chat

### 7.2 Development Phases
- **Week 1-2:** Project setup, basic UI, authentication
- **Week 3-4:** Adventure generator, OpenRouter integration
- **Week 5-6:** NPC chat system, campaign management
- **Week 7-8:** Testing, optimization, deployment

### 7.3 Resources
- **Vue.js Documentation:** https://vuejs.org/guide/
- **Convex Documentation:** https://docs.convex.dev/
- **Vue Bits Components:** https://vue-bits.com/
- **OpenRouter API:** https://openrouter.ai/docs
- **WFRP 4e Reference:** Use for lore accuracy and game mechanics

This setup guide provides everything needed to start developing the Warhammer GM Assistant application with a solid foundation and clear development path.
