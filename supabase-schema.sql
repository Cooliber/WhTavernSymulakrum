-- Warhammer GM Assistant - Supabase Database Schema
-- This script creates all necessary tables to replace PocketBase collections

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
CREATE TYPE user_tier AS ENUM ('free', 'premium', 'pro');
CREATE TYPE user_theme AS ENUM ('dark', 'light');
CREATE TYPE user_language AS ENUM ('en', 'pl');
CREATE TYPE generation_type AS ENUM ('adventure', 'npc', 'item', 'map', 'event', 'location', 'organization');
CREATE TYPE template_type AS ENUM ('adventure', 'npc', 'item', 'prompt');
CREATE TYPE feedback_target_type AS ENUM ('generation', 'template', 'conversation');

-- Users table (extends Supabase auth.users)
CREATE TABLE public.users (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  avatar TEXT,
  preferences JSONB NOT NULL DEFAULT '{
    "defaultAIModel": "openai/gpt-3.5-turbo",
    "theme": "dark",
    "language": "pl",
    "autoSave": true,
    "notifications": true
  }'::jsonb,
  subscription JSONB NOT NULL DEFAULT '{
    "tier": "free",
    "tokensUsed": 0,
    "tokensLimit": 10000
  }'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Campaigns table
CREATE TABLE public.campaigns (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL CHECK (length(name) >= 1 AND length(name) <= 200),
  description TEXT NOT NULL CHECK (length(description) >= 1 AND length(description) <= 2000),
  settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  tags JSONB DEFAULT '[]'::jsonb,
  is_active BOOLEAN DEFAULT true,
  is_public BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Generations table
CREATE TABLE public.generations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  type generation_type NOT NULL,
  title TEXT NOT NULL CHECK (length(title) >= 1 AND length(title) <= 200),
  prompt TEXT NOT NULL CHECK (length(prompt) >= 1 AND length(prompt) <= 2000),
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  tags JSONB DEFAULT '[]'::jsonb,
  is_favorite BOOLEAN DEFAULT false,
  is_archived BOOLEAN DEFAULT false,
  parent_id UUID REFERENCES public.generations(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Conversations table
CREATE TABLE public.conversations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  npc_id TEXT NOT NULL CHECK (length(npc_id) >= 1 AND length(npc_id) <= 50),
  npc_name TEXT NOT NULL CHECK (length(npc_name) >= 1 AND length(npc_name) <= 100),
  title TEXT NOT NULL CHECK (length(title) >= 1 AND length(title) <= 200),
  messages JSONB NOT NULL DEFAULT '[]'::jsonb,
  context JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN DEFAULT true,
  is_archived BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sessions table
CREATE TABLE public.sessions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL CHECK (length(title) >= 1 AND length(title) <= 200),
  description TEXT CHECK (length(description) <= 2000),
  date DATE NOT NULL,
  duration INTEGER CHECK (duration >= 0),
  players JSONB DEFAULT '[]'::jsonb,
  events JSONB DEFAULT '[]'::jsonb,
  generations_used JSONB DEFAULT '[]'::jsonb,
  conversations_used JSONB DEFAULT '[]'::jsonb,
  notes TEXT CHECK (length(notes) <= 5000),
  is_completed BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Templates table
CREATE TABLE public.templates (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  type template_type NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  tags JSONB DEFAULT '[]'::jsonb,
  is_public BOOLEAN DEFAULT false,
  usage_count INTEGER DEFAULT 0,
  rating NUMERIC(3,2) DEFAULT 0,
  rating_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Feedback table
CREATE TABLE public.feedback (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  target_type feedback_target_type NOT NULL,
  target_id UUID NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  tags JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Analytics table
CREATE TABLE public.analytics (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  event TEXT NOT NULL CHECK (length(event) >= 1 AND length(event) <= 100),
  properties JSONB DEFAULT '{}'::jsonb,
  timestamp BIGINT NOT NULL,
  session_id TEXT NOT NULL CHECK (length(session_id) >= 1 AND length(session_id) <= 100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_campaigns_user_id ON public.campaigns(user_id);
CREATE INDEX idx_campaigns_is_active ON public.campaigns(is_active);
CREATE INDEX idx_campaigns_is_public ON public.campaigns(is_public);

CREATE INDEX idx_generations_campaign_id ON public.generations(campaign_id);
CREATE INDEX idx_generations_user_id ON public.generations(user_id);
CREATE INDEX idx_generations_type ON public.generations(type);
CREATE INDEX idx_generations_is_favorite ON public.generations(is_favorite);
CREATE INDEX idx_generations_parent_id ON public.generations(parent_id);

CREATE INDEX idx_conversations_campaign_id ON public.conversations(campaign_id);
CREATE INDEX idx_conversations_user_id ON public.conversations(user_id);
CREATE INDEX idx_conversations_npc_id ON public.conversations(npc_id);
CREATE INDEX idx_conversations_is_active ON public.conversations(is_active);

CREATE INDEX idx_sessions_campaign_id ON public.sessions(campaign_id);
CREATE INDEX idx_sessions_user_id ON public.sessions(user_id);
CREATE INDEX idx_sessions_date ON public.sessions(date);

CREATE INDEX idx_analytics_user_id ON public.analytics(user_id);
CREATE INDEX idx_analytics_event ON public.analytics(event);
CREATE INDEX idx_analytics_timestamp ON public.analytics(timestamp);

-- Create updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_campaigns_updated_at BEFORE UPDATE ON public.campaigns FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_generations_updated_at BEFORE UPDATE ON public.generations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_conversations_updated_at BEFORE UPDATE ON public.conversations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_sessions_updated_at BEFORE UPDATE ON public.sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_templates_updated_at BEFORE UPDATE ON public.templates FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Tavern Sessions table
CREATE TABLE public.tavern_sessions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE CASCADE,
  tavern_name TEXT NOT NULL DEFAULT 'Karczma Czerwonego Księżyca',
  active_npcs JSONB NOT NULL DEFAULT '[]'::jsonb,
  atmosphere JSONB NOT NULL DEFAULT '{}'::jsonb,
  current_events JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tavern NPCs table
CREATE TABLE public.tavern_npcs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(name) >= 1 AND length(name) <= 100),
  race TEXT NOT NULL CHECK (length(race) >= 1 AND length(race) <= 50),
  career TEXT NOT NULL CHECK (length(career) >= 1 AND length(career) <= 100),
  personality JSONB NOT NULL,
  relationships JSONB NOT NULL DEFAULT '{}'::jsonb,
  current_mood TEXT DEFAULT 'neutral',
  goals JSONB NOT NULL DEFAULT '[]'::jsonb,
  backstory TEXT,
  speech_patterns JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_template BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tavern Conversations table
CREATE TABLE public.tavern_conversations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  session_id UUID REFERENCES public.tavern_sessions(id) ON DELETE CASCADE NOT NULL,
  participants JSONB NOT NULL, -- Array of NPC IDs and/or 'player'
  messages JSONB NOT NULL DEFAULT '[]'::jsonb,
  topic TEXT,
  mood TEXT DEFAULT 'casual',
  is_active BOOLEAN DEFAULT true,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ended_at TIMESTAMP WITH TIME ZONE
);

-- Tavern table triggers
CREATE TRIGGER update_tavern_sessions_updated_at BEFORE UPDATE ON public.tavern_sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- WFRP Lore Tables
CREATE TABLE public.wfrp_careers (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(name) >= 1 AND length(name) <= 100),
  skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  talents JSONB NOT NULL DEFAULT '[]'::jsonb,
  trappings JSONB NOT NULL DEFAULT '[]'::jsonb,
  description TEXT,
  class TEXT,
  careergroup TEXT,
  advancement JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.wfrp_creatures (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(name) >= 1 AND length(name) <= 100),
  characteristics JSONB NOT NULL DEFAULT '{}'::jsonb,
  traits JSONB NOT NULL DEFAULT '[]'::jsonb,
  skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  talents JSONB NOT NULL DEFAULT '[]'::jsonb,
  description TEXT,
  habitat JSONB NOT NULL DEFAULT '[]'::jsonb,
  rarity TEXT DEFAULT 'Common',
  size TEXT,
  movement INTEGER,
  armour JSONB,
  weapons JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.wfrp_spells (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(name) >= 1 AND length(name) <= 100),
  cn INTEGER DEFAULT 0,
  range_value TEXT,
  target_value TEXT,
  duration_value TEXT,
  effect TEXT,
  lore TEXT DEFAULT 'Petty',
  ingredients JSONB DEFAULT '[]'::jsonb,
  overcast JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.wfrp_skills (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(name) >= 1 AND length(name) <= 100),
  characteristic TEXT DEFAULT 'Int',
  type TEXT DEFAULT 'Basic',
  description TEXT,
  specializations JSONB DEFAULT '[]'::jsonb,
  grouped BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.wfrp_talents (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(name) >= 1 AND length(name) <= 100),
  description TEXT,
  tests TEXT,
  max_rank INTEGER DEFAULT 1,
  prerequisites JSONB DEFAULT '[]'::jsonb,
  type TEXT DEFAULT 'Basic',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Additional WFRP Lore Tables for comprehensive data
CREATE TABLE public.wfrp_criticals (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(name) >= 1 AND length(name) <= 100),
  description TEXT,
  data JSONB DEFAULT '{}'::jsonb,
  source_file TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.wfrp_diseases (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(name) >= 1 AND length(name) <= 100),
  description TEXT,
  symptoms JSONB DEFAULT '[]'::jsonb,
  duration TEXT,
  data JSONB DEFAULT '{}'::jsonb,
  source_file TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.wfrp_injuries (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(name) >= 1 AND length(name) <= 100),
  description TEXT,
  location TEXT,
  severity TEXT,
  data JSONB DEFAULT '{}'::jsonb,
  source_file TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.wfrp_mutations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(name) >= 1 AND length(name) <= 100),
  description TEXT,
  type TEXT DEFAULT 'Physical',
  data JSONB DEFAULT '{}'::jsonb,
  source_file TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.wfrp_prayers (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(name) >= 1 AND length(name) <= 100),
  description TEXT,
  deity TEXT,
  range_value TEXT,
  target_value TEXT,
  duration_value TEXT,
  data JSONB DEFAULT '{}'::jsonb,
  source_file TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.wfrp_psychologies (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(name) >= 1 AND length(name) <= 100),
  description TEXT,
  effects JSONB DEFAULT '[]'::jsonb,
  data JSONB DEFAULT '{}'::jsonb,
  source_file TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.wfrp_tables (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(name) >= 1 AND length(name) <= 100),
  description TEXT,
  table_data JSONB DEFAULT '{}'::jsonb,
  category TEXT,
  data JSONB DEFAULT '{}'::jsonb,
  source_file TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.wfrp_traits (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(name) >= 1 AND length(name) <= 100),
  description TEXT,
  type TEXT DEFAULT 'Basic',
  data JSONB DEFAULT '{}'::jsonb,
  source_file TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.wfrp_trappings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(name) >= 1 AND length(name) <= 100),
  description TEXT,
  type TEXT,
  price JSONB DEFAULT '{}'::jsonb,
  availability TEXT DEFAULT 'Common',
  data JSONB DEFAULT '{}'::jsonb,
  source_file TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for better performance
CREATE INDEX idx_wfrp_careers_name ON public.wfrp_careers(name);
CREATE INDEX idx_wfrp_careers_class ON public.wfrp_careers(class);
CREATE INDEX idx_wfrp_creatures_name ON public.wfrp_creatures(name);
CREATE INDEX idx_wfrp_creatures_rarity ON public.wfrp_creatures(rarity);
CREATE INDEX idx_wfrp_spells_name ON public.wfrp_spells(name);
CREATE INDEX idx_wfrp_spells_lore ON public.wfrp_spells(lore);
CREATE INDEX idx_wfrp_skills_name ON public.wfrp_skills(name);
CREATE INDEX idx_wfrp_talents_name ON public.wfrp_talents(name);

-- Additional table indexes
CREATE INDEX idx_wfrp_criticals_name ON public.wfrp_criticals(name);
CREATE INDEX idx_wfrp_diseases_name ON public.wfrp_diseases(name);
CREATE INDEX idx_wfrp_injuries_name ON public.wfrp_injuries(name);
CREATE INDEX idx_wfrp_injuries_location ON public.wfrp_injuries(location);
CREATE INDEX idx_wfrp_mutations_name ON public.wfrp_mutations(name);
CREATE INDEX idx_wfrp_mutations_type ON public.wfrp_mutations(type);
CREATE INDEX idx_wfrp_prayers_name ON public.wfrp_prayers(name);
CREATE INDEX idx_wfrp_prayers_deity ON public.wfrp_prayers(deity);
CREATE INDEX idx_wfrp_psychologies_name ON public.wfrp_psychologies(name);
CREATE INDEX idx_wfrp_tables_name ON public.wfrp_tables(name);
CREATE INDEX idx_wfrp_tables_category ON public.wfrp_tables(category);
CREATE INDEX idx_wfrp_traits_name ON public.wfrp_traits(name);
CREATE INDEX idx_wfrp_traits_type ON public.wfrp_traits(type);
CREATE INDEX idx_wfrp_trappings_name ON public.wfrp_trappings(name);
CREATE INDEX idx_wfrp_trappings_type ON public.wfrp_trappings(type);
CREATE INDEX idx_wfrp_trappings_availability ON public.wfrp_trappings(availability);

-- Advanced AI Agent System Tables for Autonomous Tavern NPCs

-- NPC Emotional States and Memory
CREATE TABLE public.npc_emotional_states (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  npc_id UUID REFERENCES public.tavern_npcs(id) ON DELETE CASCADE,
  emotional_data JSONB NOT NULL DEFAULT '{
    "joy": 50,
    "anger": 0,
    "fear": 0,
    "sadness": 0,
    "disgust": 0,
    "surprise": 0,
    "trust": 50
  }'::jsonb,
  mood_state TEXT DEFAULT 'neutral',
  mood_intensity INTEGER DEFAULT 50 CHECK (mood_intensity >= 0 AND mood_intensity <= 100),
  mood_decay_rate DECIMAL(3,2) DEFAULT 0.95,
  personality_traits JSONB DEFAULT '{}'::jsonb,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- NPC Relationships and Social Dynamics
CREATE TABLE public.npc_relationships (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  npc_a_id UUID REFERENCES public.tavern_npcs(id) ON DELETE CASCADE,
  npc_b_id UUID REFERENCES public.tavern_npcs(id) ON DELETE CASCADE,
  relationship_data JSONB NOT NULL DEFAULT '{
    "friendship": 0,
    "romance": 0,
    "rivalry": 0,
    "respect": 0,
    "trust": 0
  }'::jsonb,
  relationship_type TEXT DEFAULT 'neutral',
  strength INTEGER DEFAULT 0 CHECK (strength >= -100 AND strength <= 100),
  history JSONB DEFAULT '[]'::jsonb,
  last_interaction TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(npc_a_id, npc_b_id)
);

-- NPC Memory Events and Experiences
CREATE TABLE public.npc_memory_events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  npc_id UUID REFERENCES public.tavern_npcs(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  event_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  participants JSONB DEFAULT '[]'::jsonb,
  emotional_impact INTEGER DEFAULT 0 CHECK (emotional_impact >= -100 AND emotional_impact <= 100),
  memory_strength INTEGER DEFAULT 100 CHECK (memory_strength >= 0 AND memory_strength <= 100),
  memory_tags TEXT[] DEFAULT '{}',
  location TEXT,
  session_id UUID REFERENCES public.tavern_sessions(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Autonomous Timeline Events
CREATE TABLE public.autonomous_events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  session_id UUID REFERENCES public.tavern_sessions(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  event_category TEXT DEFAULT 'social',
  participants JSONB NOT NULL DEFAULT '[]'::jsonb,
  event_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  trigger_conditions JSONB DEFAULT '{}'::jsonb,
  scheduled_time TIMESTAMP WITH TIME ZONE,
  executed_time TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'executing', 'completed', 'cancelled')),
  priority INTEGER DEFAULT 50 CHECK (priority >= 0 AND priority <= 100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- NPC Agent Configuration and Behavior Patterns
CREATE TABLE public.npc_agent_configs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  npc_id UUID REFERENCES public.tavern_npcs(id) ON DELETE CASCADE UNIQUE,
  agent_type TEXT DEFAULT 'standard',
  behavior_patterns JSONB DEFAULT '{
    "autonomy_level": 70,
    "social_tendency": 50,
    "conflict_avoidance": 50,
    "curiosity": 50,
    "loyalty": 50
  }'::jsonb,
  decision_weights JSONB DEFAULT '{
    "emotion": 0.4,
    "logic": 0.3,
    "social": 0.2,
    "random": 0.1
  }'::jsonb,
  memory_retention_days INTEGER DEFAULT 30,
  learning_rate DECIMAL(3,2) DEFAULT 0.1,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Conversation Context and Dialogue History
CREATE TABLE public.npc_conversation_contexts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  session_id UUID REFERENCES public.tavern_sessions(id) ON DELETE CASCADE,
  conversation_id TEXT NOT NULL,
  participants JSONB NOT NULL DEFAULT '[]'::jsonb,
  context_data JSONB DEFAULT '{}'::jsonb,
  emotional_tone TEXT DEFAULT 'neutral',
  topic_tags TEXT[] DEFAULT '{}',
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_message_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'paused', 'ended'))
);

-- Advanced AI Agent System Indexes
CREATE INDEX idx_npc_emotional_states_npc_id ON public.npc_emotional_states(npc_id);
CREATE INDEX idx_npc_emotional_states_mood ON public.npc_emotional_states(mood_state);
CREATE INDEX idx_npc_emotional_states_updated ON public.npc_emotional_states(last_updated);

CREATE INDEX idx_npc_relationships_npc_a ON public.npc_relationships(npc_a_id);
CREATE INDEX idx_npc_relationships_npc_b ON public.npc_relationships(npc_b_id);
CREATE INDEX idx_npc_relationships_type ON public.npc_relationships(relationship_type);
CREATE INDEX idx_npc_relationships_strength ON public.npc_relationships(strength);

CREATE INDEX idx_npc_memory_events_npc_id ON public.npc_memory_events(npc_id);
CREATE INDEX idx_npc_memory_events_type ON public.npc_memory_events(event_type);
CREATE INDEX idx_npc_memory_events_session ON public.npc_memory_events(session_id);
CREATE INDEX idx_npc_memory_events_created ON public.npc_memory_events(created_at);
CREATE INDEX idx_npc_memory_events_tags ON public.npc_memory_events USING GIN(memory_tags);

CREATE INDEX idx_autonomous_events_session ON public.autonomous_events(session_id);
CREATE INDEX idx_autonomous_events_type ON public.autonomous_events(event_type);
CREATE INDEX idx_autonomous_events_status ON public.autonomous_events(status);
CREATE INDEX idx_autonomous_events_scheduled ON public.autonomous_events(scheduled_time);
CREATE INDEX idx_autonomous_events_priority ON public.autonomous_events(priority);

CREATE INDEX idx_npc_agent_configs_npc_id ON public.npc_agent_configs(npc_id);
CREATE INDEX idx_npc_agent_configs_type ON public.npc_agent_configs(agent_type);
CREATE INDEX idx_npc_agent_configs_active ON public.npc_agent_configs(active);

CREATE INDEX idx_npc_conversation_contexts_session ON public.npc_conversation_contexts(session_id);
CREATE INDEX idx_npc_conversation_contexts_conversation ON public.npc_conversation_contexts(conversation_id);
CREATE INDEX idx_npc_conversation_contexts_status ON public.npc_conversation_contexts(status);

-- Row Level Security (RLS) policies
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tavern_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tavern_npcs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tavern_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wfrp_careers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wfrp_creatures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wfrp_spells ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wfrp_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wfrp_talents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wfrp_criticals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wfrp_diseases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wfrp_injuries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wfrp_mutations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wfrp_prayers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wfrp_psychologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wfrp_tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wfrp_traits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wfrp_trappings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.npc_emotional_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.npc_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.npc_memory_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.autonomous_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.npc_agent_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.npc_conversation_contexts ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view own profile" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);

-- Campaigns policies
CREATE POLICY "Users can view own campaigns or public campaigns" ON public.campaigns FOR SELECT USING (auth.uid() = user_id OR is_public = true);
CREATE POLICY "Users can create campaigns" ON public.campaigns FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own campaigns" ON public.campaigns FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own campaigns" ON public.campaigns FOR DELETE USING (auth.uid() = user_id);

-- Generations policies
CREATE POLICY "Users can view own generations" ON public.generations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create generations" ON public.generations FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own generations" ON public.generations FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own generations" ON public.generations FOR DELETE USING (auth.uid() = user_id);

-- Conversations policies
CREATE POLICY "Users can view own conversations" ON public.conversations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create conversations" ON public.conversations FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own conversations" ON public.conversations FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own conversations" ON public.conversations FOR DELETE USING (auth.uid() = user_id);

-- Sessions policies
CREATE POLICY "Users can view own sessions" ON public.sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create sessions" ON public.sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own sessions" ON public.sessions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own sessions" ON public.sessions FOR DELETE USING (auth.uid() = user_id);

-- Templates policies
CREATE POLICY "Users can view own templates or public templates" ON public.templates FOR SELECT USING (auth.uid() = user_id OR is_public = true);
CREATE POLICY "Users can create templates" ON public.templates FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own templates" ON public.templates FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own templates" ON public.templates FOR DELETE USING (auth.uid() = user_id);

-- Feedback policies
CREATE POLICY "Users can view all feedback" ON public.feedback FOR SELECT USING (true);
CREATE POLICY "Users can create feedback" ON public.feedback FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Analytics policies
CREATE POLICY "Users can create analytics" ON public.analytics FOR INSERT WITH CHECK (true);

-- Tavern Sessions policies
CREATE POLICY "Users can view own tavern sessions" ON public.tavern_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create tavern sessions" ON public.tavern_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own tavern sessions" ON public.tavern_sessions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own tavern sessions" ON public.tavern_sessions FOR DELETE USING (auth.uid() = user_id);

-- Tavern NPCs policies (public read, authenticated write)
CREATE POLICY "Anyone can view tavern NPCs" ON public.tavern_npcs FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create tavern NPCs" ON public.tavern_npcs FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can update tavern NPCs" ON public.tavern_npcs FOR UPDATE USING (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can delete tavern NPCs" ON public.tavern_npcs FOR DELETE USING (auth.uid() IS NOT NULL);

-- Tavern Conversations policies
CREATE POLICY "Users can view tavern conversations from their sessions" ON public.tavern_conversations FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.tavern_sessions
    WHERE tavern_sessions.id = tavern_conversations.session_id
    AND tavern_sessions.user_id = auth.uid()
  )
);
CREATE POLICY "Users can create tavern conversations for their sessions" ON public.tavern_conversations FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.tavern_sessions
    WHERE tavern_sessions.id = session_id
    AND tavern_sessions.user_id = auth.uid()
  )
);
CREATE POLICY "Users can update tavern conversations from their sessions" ON public.tavern_conversations FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM public.tavern_sessions
    WHERE tavern_sessions.id = tavern_conversations.session_id
    AND tavern_sessions.user_id = auth.uid()
  )
);
CREATE POLICY "Users can delete tavern conversations from their sessions" ON public.tavern_conversations FOR DELETE USING (
  EXISTS (
    SELECT 1 FROM public.tavern_sessions
    WHERE tavern_sessions.id = tavern_conversations.session_id
    AND tavern_sessions.user_id = auth.uid()
  )
);

-- WFRP Lore policies (public read access)
CREATE POLICY "Anyone can view WFRP careers" ON public.wfrp_careers FOR SELECT USING (true);
CREATE POLICY "Anyone can view WFRP creatures" ON public.wfrp_creatures FOR SELECT USING (true);
CREATE POLICY "Anyone can view WFRP spells" ON public.wfrp_spells FOR SELECT USING (true);
CREATE POLICY "Anyone can view WFRP skills" ON public.wfrp_skills FOR SELECT USING (true);
CREATE POLICY "Anyone can view WFRP talents" ON public.wfrp_talents FOR SELECT USING (true);
CREATE POLICY "Anyone can view WFRP criticals" ON public.wfrp_criticals FOR SELECT USING (true);
CREATE POLICY "Anyone can view WFRP diseases" ON public.wfrp_diseases FOR SELECT USING (true);
CREATE POLICY "Anyone can view WFRP injuries" ON public.wfrp_injuries FOR SELECT USING (true);
CREATE POLICY "Anyone can view WFRP mutations" ON public.wfrp_mutations FOR SELECT USING (true);
CREATE POLICY "Anyone can view WFRP prayers" ON public.wfrp_prayers FOR SELECT USING (true);
CREATE POLICY "Anyone can view WFRP psychologies" ON public.wfrp_psychologies FOR SELECT USING (true);
CREATE POLICY "Anyone can view WFRP tables" ON public.wfrp_tables FOR SELECT USING (true);
CREATE POLICY "Anyone can view WFRP traits" ON public.wfrp_traits FOR SELECT USING (true);
CREATE POLICY "Anyone can view WFRP trappings" ON public.wfrp_trappings FOR SELECT USING (true);

-- Admin users can modify lore data (for data import)
CREATE POLICY "Authenticated users can insert WFRP careers" ON public.wfrp_careers FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can insert WFRP creatures" ON public.wfrp_creatures FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can insert WFRP spells" ON public.wfrp_spells FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can insert WFRP skills" ON public.wfrp_skills FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can insert WFRP talents" ON public.wfrp_talents FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can insert WFRP criticals" ON public.wfrp_criticals FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can insert WFRP diseases" ON public.wfrp_diseases FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can insert WFRP injuries" ON public.wfrp_injuries FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can insert WFRP mutations" ON public.wfrp_mutations FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can insert WFRP prayers" ON public.wfrp_prayers FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can insert WFRP psychologies" ON public.wfrp_psychologies FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can insert WFRP tables" ON public.wfrp_tables FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can insert WFRP traits" ON public.wfrp_traits FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can insert WFRP trappings" ON public.wfrp_trappings FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- AI Agent System policies (public read access for tavern functionality)
CREATE POLICY "Anyone can view NPC emotional states" ON public.npc_emotional_states FOR SELECT USING (true);
CREATE POLICY "Anyone can view NPC relationships" ON public.npc_relationships FOR SELECT USING (true);
CREATE POLICY "Anyone can view NPC memory events" ON public.npc_memory_events FOR SELECT USING (true);
CREATE POLICY "Anyone can view autonomous events" ON public.autonomous_events FOR SELECT USING (true);
CREATE POLICY "Anyone can view NPC agent configs" ON public.npc_agent_configs FOR SELECT USING (true);
CREATE POLICY "Anyone can view conversation contexts" ON public.npc_conversation_contexts FOR SELECT USING (true);

-- Authenticated users can modify AI agent data (for system operations)
CREATE POLICY "Authenticated users can insert NPC emotional states" ON public.npc_emotional_states FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can update NPC emotional states" ON public.npc_emotional_states FOR UPDATE USING (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can insert NPC relationships" ON public.npc_relationships FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can update NPC relationships" ON public.npc_relationships FOR UPDATE USING (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can insert NPC memory events" ON public.npc_memory_events FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can insert autonomous events" ON public.autonomous_events FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can update autonomous events" ON public.autonomous_events FOR UPDATE USING (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can insert NPC agent configs" ON public.npc_agent_configs FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can update NPC agent configs" ON public.npc_agent_configs FOR UPDATE USING (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can insert conversation contexts" ON public.npc_conversation_contexts FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated users can update conversation contexts" ON public.npc_conversation_contexts FOR UPDATE USING (auth.uid() IS NOT NULL);

-- Function to handle new user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'name', 'User'));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user creation
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
