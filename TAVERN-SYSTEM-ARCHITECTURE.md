# Tavern System Architecture
## Warhammer Fantasy GM Assistant - Autonomous Tavern Dialogue System

### 1. System Overview

The Tavern system is an advanced autonomous dialogue engine where multiple NPCs interact with each other in a realistic tavern environment. Players can observe these interactions or join conversations naturally.

### 2. Core Components

#### 2.1 Tavern Engine (`TavernEngine`)
- **Purpose**: Orchestrates all tavern activities and NPC interactions
- **Responsibilities**:
  - Manage active NPCs in the tavern
  - Schedule autonomous conversations
  - Handle player interactions
  - Maintain tavern atmosphere and events

#### 2.2 NPC Agent System (`NPCAgent`)
- **Purpose**: Individual NPC behavior and personality management
- **Responsibilities**:
  - Maintain NPC personality, goals, and relationships
  - Generate contextual dialogue based on current situation
  - React to other NPCs and player actions
  - Track conversation history and emotional state

#### 2.3 Conversation Orchestrator (`ConversationOrchestrator`)
- **Purpose**: Manages multi-party conversations and turn-taking
- **Responsibilities**:
  - Determine who speaks next in group conversations
  - Maintain conversation flow and topics
  - Handle interruptions and topic changes
  - Ensure realistic dialogue pacing

#### 2.4 Atmosphere Manager (`AtmosphereManager`)
- **Purpose**: Creates immersive tavern environment
- **Responsibilities**:
  - Generate ambient events (new customers, weather, etc.)
  - Manage tavern mood and energy levels
  - Create background activities and sounds
  - Handle time-of-day effects

### 3. Database Schema Extensions

#### 3.1 Tavern Sessions Table
```sql
CREATE TABLE tavern_sessions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  tavern_name TEXT NOT NULL DEFAULT 'Karczma Czerwonego Księżyca',
  active_npcs JSONB NOT NULL DEFAULT '[]'::jsonb,
  atmosphere JSONB NOT NULL DEFAULT '{}'::jsonb,
  current_events JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### 3.2 Tavern NPCs Table
```sql
CREATE TABLE tavern_npcs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  race TEXT NOT NULL,
  career TEXT NOT NULL,
  personality JSONB NOT NULL,
  relationships JSONB NOT NULL DEFAULT '{}'::jsonb,
  current_mood TEXT DEFAULT 'neutral',
  goals JSONB NOT NULL DEFAULT '[]'::jsonb,
  backstory TEXT,
  speech_patterns JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_template BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### 3.3 Tavern Conversations Table
```sql
CREATE TABLE tavern_conversations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  session_id UUID REFERENCES tavern_sessions(id) ON DELETE CASCADE NOT NULL,
  participants JSONB NOT NULL, -- Array of NPC IDs and/or 'player'
  messages JSONB NOT NULL DEFAULT '[]'::jsonb,
  topic TEXT,
  mood TEXT DEFAULT 'casual',
  is_active BOOLEAN DEFAULT true,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ended_at TIMESTAMP WITH TIME ZONE
);
```

### 4. AI Integration Architecture

#### 4.1 Multi-Agent Conversation System
- **Primary Model**: Claude-3-Sonnet for complex character interactions
- **Fallback Model**: GPT-4 for high-quality dialogue generation
- **Specialized Prompts**: Custom WFRP-specific prompts for each NPC archetype

#### 4.2 Conversation Flow Management
```typescript
interface ConversationContext {
  participants: NPCAgent[]
  currentTopic: string
  mood: 'jovial' | 'tense' | 'mysterious' | 'casual' | 'heated'
  location: string
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night'
  recentEvents: string[]
}
```

#### 4.3 NPC Personality System
```typescript
interface NPCPersonality {
  traits: {
    openness: number      // 1-10 (reserved to outgoing)
    agreeableness: number // 1-10 (hostile to friendly)
    conscientiousness: number // 1-10 (careless to dutiful)
    neuroticism: number   // 1-10 (calm to anxious)
    extraversion: number  // 1-10 (introverted to extraverted)
  }
  motivations: string[]
  fears: string[]
  speechPatterns: {
    formality: 'casual' | 'formal' | 'archaic'
    verbosity: 'terse' | 'normal' | 'verbose'
    accent: string
    commonPhrases: string[]
  }
  relationships: Record<string, RelationshipType>
}
```

### 5. Autonomous Behavior System

#### 5.1 Conversation Triggers
- **Time-based**: NPCs initiate conversations based on schedules
- **Event-based**: Reactions to tavern events or news
- **Relationship-based**: NPCs seek out friends/rivals
- **Mood-based**: Conversations influenced by current emotional state

#### 5.2 Topic Generation
- **Local News**: Generated events affecting the region
- **Personal Stories**: NPC backstory elements
- **Rumors**: Procedurally generated gossip and legends
- **Current Events**: Player actions and campaign developments

### 6. Player Interaction Modes

#### 6.1 Observer Mode
- Watch autonomous conversations unfold
- Receive atmospheric descriptions
- Learn about NPCs and world lore

#### 6.2 Participant Mode
- Join ongoing conversations naturally
- Initiate new conversations with specific NPCs
- Influence conversation topics and outcomes

#### 6.3 Tavern Keeper Mode
- Manage tavern events and atmosphere
- Introduce new NPCs or situations
- Control pacing and dramatic moments

### 7. Technical Implementation Plan

#### Phase 1: Core Infrastructure
1. Database schema implementation
2. Basic NPC agent system
3. Simple conversation orchestrator
4. Tavern session management

#### Phase 2: AI Integration
1. OpenRouter integration for multi-NPC conversations
2. WFRP-specific prompt engineering
3. Personality-driven dialogue generation
4. Context-aware response system

#### Phase 3: Autonomous Behaviors
1. Conversation trigger system
2. Topic generation engine
3. Relationship dynamics
4. Atmosphere management

#### Phase 4: User Interface
1. Real-time conversation display
2. NPC status indicators
3. Interaction controls
4. Atmosphere visualization

### 8. Performance Considerations

#### 8.1 AI API Optimization
- Batch conversation generation when possible
- Cache common NPC responses
- Use cheaper models for simple interactions
- Implement conversation summarization

#### 8.2 Real-time Updates
- WebSocket connections for live updates
- Efficient state synchronization
- Optimistic UI updates
- Background conversation processing

### 9. Quality Assurance

#### 9.1 Conversation Quality
- Personality consistency checks
- Lore accuracy validation
- Polish language quality control
- Dialogue naturalness assessment

#### 9.2 System Reliability
- Graceful AI API failure handling
- Conversation state recovery
- Performance monitoring
- User experience metrics

This architecture provides a solid foundation for creating an immersive, autonomous tavern experience that feels alive and engaging for Warhammer Fantasy RPG sessions.
