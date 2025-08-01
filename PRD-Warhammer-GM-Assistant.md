# Product Requirements Document (PRD)
# Warhammer GM Assistant

## 1. Executive Summary

### 1.1 Product Overview
**Warhammer GM Assistant** is an AI-powered application designed to support Game Masters (GMs) in running Warhammer Fantasy Roleplay (WFRP) sessions. The application provides comprehensive generative solutions for creating adventures, NPCs, maps, items, and events, plus real-time interactive conversations with NPCs.

**Technical Stack:**
- **Backend:** Convex (scalable database, auth, real-time sync)
- **AI Integration:** OpenRouter (routing to optimal AI models: GPT-4, Claude, Llama)
- **Frontend:** Vue.js with Vue Bits component library
- **Styling:** Tailwind CSS with dark fantasy theme

### 1.2 Business Objectives
- **Primary Goal:** Reduce GM preparation time while maintaining immersion and WFRP lore consistency
- **Monetization:** Subscription model with premium AI model access via OpenRouter
- **Target Market:** WFRP community (estimated 10,000+ active GMs globally)

## 2. User Personas & Use Cases

### 2.1 Primary Personas

**Persona 1: Experienced GM - "Jan"**
- Age: 35, runs weekly sessions
- Pain Point: Needs quick NPC/adventure generation to avoid repetition
- Goal: Streamline preparation while maintaining quality

**Persona 2: Novice GM - "Anna"**
- Age: 28, new to WFRP
- Pain Point: Understanding lore and creating coherent stories
- Goal: Learn WFRP while getting AI assistance

### 2.2 Core Use Cases
1. **Adventure Generation:** Input prompt → AI generates complete adventure with NPCs, maps, objectives
2. **Interactive NPC Chat:** Real-time conversations during sessions
3. **Campaign Management:** Store, organize, and sync generated content
4. **Lore Integration:** AI responses consistent with WFRP universe

## 3. Functional Requirements

### 3.1 Authentication & User Management
- **Auth Provider:** Convex Auth (email, Google OAuth)
- **User Profile:** Campaign history, saved generations, AI model preferences
- **Data Storage:** Encrypted user data, GDPR compliant

### 3.2 Content Generation Module

#### 3.2.1 Adventure Generator
- **Input:** Text prompts (e.g., "Empire intrigue with Chaos corruption")
- **Output:** Complete adventure with:
  - Story outline and objectives
  - Key NPCs with WFRP 4e stats
  - Location descriptions
  - Plot hooks and complications
- **AI Integration:** OpenRouter → GPT-4 for text, DALL-E for maps/images

#### 3.2.2 NPC Generator
- **Features:**
  - Race selection (Human, Dwarf, Elf, Halfling)
  - Career/profession assignment
  - WFRP 4e compatible statistics
  - Backstory and personality traits
  - Faction affiliations (Empire, Chaos, etc.)

#### 3.2.3 Interactive Elements
- **Maps:** Text descriptions + optional image generation
- **Items:** Custom magical/mundane items with WFRP mechanics
- **Events:** Random encounters and plot developments

### 3.3 Conversational AI Module

#### 3.3.1 NPC Chat System
- **Real-time Chat:** WebSocket via Convex for instant responses
- **Context Awareness:** AI remembers:
  - WFRP lore and setting
  - Previous session interactions
  - Character relationships
  - Campaign history
- **Multi-NPC Support:** Switch between characters in single conversation
- **AI Routing:** OpenRouter → Claude for natural conversation

#### 3.3.2 Session Integration
- **Live Mode:** Chat during active sessions
- **History Tracking:** Conversation logs stored in Convex
- **Export Options:** PDF/JSON conversation exports

### 3.4 Campaign Management

#### 3.4.1 Campaign Organization
- **Campaign Creation:** Name, description, player roster
- **Content Library:** All generated materials organized by campaign
- **Version Control:** Track changes and iterations
- **Sharing:** Optional content sharing with players

#### 3.4.2 Real-time Synchronization
- **Convex Integration:** Instant updates across devices
- **Collaborative Features:** Multiple GMs can contribute (future feature)
- **Offline Support:** Basic functionality without internet

## 4. Technical Architecture

### 4.1 System Architecture

```
Frontend (Vue.js + Vue Bits)
    ↓
Convex Backend
    ├── Database (Users, Campaigns, Generations)
    ├── Auth System
    ├── Real-time Functions
    └── API Integration Layer
        ↓
OpenRouter API
    ├── Text Generation (GPT-4, Claude)
    ├── Image Generation (DALL-E, Midjourney)
    └── Conversation Models (Claude, GPT-4)
```

### 4.2 Data Schema (Convex)

```javascript
// Users table
{
  _id: Id<"users">,
  email: string,
  name: string,
  preferences: {
    defaultAIModel: string,
    theme: "dark" | "light",
    language: "en" | "pl"
  },
  subscription: "free" | "premium"
}

// Campaigns table
{
  _id: Id<"campaigns">,
  userId: Id<"users">,
  name: string,
  description: string,
  createdAt: number,
  generations: Id<"generations">[]
}

// Generations table
{
  _id: Id<"generations">,
  campaignId: Id<"campaigns">,
  type: "adventure" | "npc" | "item" | "map",
  prompt: string,
  content: object, // Generated content
  aiModel: string,
  createdAt: number
}
```

## 5. User Interface Design

### 5.1 Vue Bits Integration
- **Component Library:** 80+ animated, configurable components
- **Theme:** Dark fantasy (blacks, reds, gold) inspired by WFRP
- **Animations:** Subtle, immersive effects (floating runes, gothic elements)
- **Responsiveness:** Mobile-first design with collapsible sidebar

### 5.2 Key UI Components

#### 5.2.1 Dashboard
- **Animated Cards:** Campaign overview with hover effects
- **Quick Actions:** Generate NPC, Start Chat, New Adventure
- **Statistics:** Session metrics, generation history
- **Background:** Dynamic animated WFRP-themed elements

#### 5.2.2 Generation Interface
- **Form Inputs:** Expandable textarea with focus animations
- **Parameter Controls:** Dropdowns for race, faction, difficulty
- **Results Display:** Tabbed interface with smooth transitions
- **Loading States:** Animated progress indicators

#### 5.2.3 Chat Interface
- **Message Bubbles:** Animated appearance with character-specific styling
- **NPC Avatars:** Breathing animations, character portraits
- **Input Bar:** Send button with ripple effects
- **Auto-scroll:** Smooth scrolling to new messages

## 6. Non-Functional Requirements

### 6.1 Performance
- **Response Times:** <5s for text generation, <10s for images
- **Scalability:** Support 500 concurrent users (Convex auto-scaling)
- **Caching:** Frequently used content cached locally

### 6.2 Security & Privacy
- **Data Encryption:** All user data encrypted at rest and in transit
- **API Security:** Secure OpenRouter API key management
- **GDPR Compliance:** User data deletion, export capabilities

### 6.3 Reliability
- **Uptime:** 99% availability (Convex SLA)
- **Error Handling:** Graceful degradation, retry mechanisms
- **Backup:** Automated data backups via Convex

## 7. Success Metrics & KPIs

### 7.1 User Engagement
- **Target:** 100 active GMs in first month
- **Retention:** 70% monthly active users
- **Session Length:** Average 30+ minutes per session

### 7.2 Content Quality
- **User Satisfaction:** NPS score >8
- **Content Usage:** 80% of generated content used in actual sessions
- **AI Accuracy:** <5% content requiring major revisions

### 7.3 Technical Performance
- **API Response Time:** 95th percentile <5s
- **Error Rate:** <1% failed generations
- **Uptime:** 99.5% availability

## 8. Implementation Roadmap

### Phase 1: MVP (Months 1-2)
- Basic adventure generation
- Simple NPC chat
- User authentication
- Core Convex integration

### Phase 2: Enhanced Features (Months 3-4)
- Advanced NPC generation
- Campaign management
- Image generation integration
- Mobile optimization

### Phase 3: Community Features (Months 5-6)
- Content sharing
- Community templates
- Advanced AI model options
- Premium subscription launch

## 9. Risk Assessment

### 9.1 Technical Risks
- **OpenRouter Costs:** High usage could exceed budget
- **AI Model Changes:** Dependency on third-party AI services
- **Mitigation:** Usage monitoring, multiple model fallbacks

### 9.2 Business Risks
- **Copyright Issues:** Games Workshop IP concerns
- **Market Size:** Limited WFRP community
- **Mitigation:** Fair use compliance, expansion to other RPG systems

### 9.3 User Adoption Risks
- **Learning Curve:** Complex interface for new users
- **Content Quality:** AI-generated content may not meet expectations
- **Mitigation:** Extensive beta testing, user feedback integration

## 10. Conclusion

The Warhammer GM Assistant represents a unique opportunity to serve the WFRP community with cutting-edge AI technology. By combining Convex's robust backend capabilities with OpenRouter's AI model flexibility and Vue Bits' engaging UI components, we can create a tool that significantly enhances the GM experience while respecting the rich lore of the Warhammer Fantasy universe.

The phased approach allows for iterative development and user feedback integration, ensuring the final product meets the real needs of the WFRP community while maintaining technical excellence and business viability.
