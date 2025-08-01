-- Warhammer Fantasy GM Assistant - AGI Enhanced Schema
-- Zgodny z regułami z .augment/rules/supabase-integration.md

-- Włącz rozszerzenia
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- TABELA PRZYGÓD (Adventures)
-- =====================================================

CREATE TABLE IF NOT EXISTS adventures (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  setting TEXT CHECK (setting IN ('empire', 'bretonnia', 'kislev', 'tilea', 'estalia', 'border-princes', 'badlands', 'norsca')),
  difficulty_level INTEGER CHECK (difficulty_level BETWEEN 1 AND 5),
  estimated_sessions INTEGER,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'completed', 'archived')),
  tags TEXT[],
  theme TEXT CHECK (theme IN ('investigation', 'exploration', 'political-intrigue', 'chaos-threat', 'trade-mission', 'defense', 'rescue', 'heist')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  -- AGI metadata
  generated_by_agent TEXT,
  agent_confidence DECIMAL(3,2),
  context_data JSONB
);

-- RLS dla przygód
ALTER TABLE adventures ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own adventures" ON adventures
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create adventures" ON adventures
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own adventures" ON adventures
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own adventures" ON adventures
  FOR DELETE USING (auth.uid() = user_id);

-- =====================================================
-- TABELA SCEN PRZYGÓD (Adventure Scenes)
-- =====================================================

CREATE TABLE IF NOT EXISTS adventure_scenes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  adventure_id UUID REFERENCES adventures(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  scene_type TEXT CHECK (scene_type IN ('combat', 'social', 'exploration', 'investigation', 'puzzle', 'stealth')),
  order_index INTEGER,
  notes TEXT,
  -- Wyzwania i mechaniki
  challenges JSONB, -- Array of challenge objects
  success_outcomes TEXT[],
  failure_outcomes TEXT[],
  -- AGI metadata
  generated_by_agent TEXT,
  agent_suggestions JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS dla scen
ALTER TABLE adventure_scenes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage scenes of own adventures" ON adventure_scenes
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM adventures 
      WHERE adventures.id = adventure_scenes.adventure_id 
      AND adventures.user_id = auth.uid()
    )
  );

-- =====================================================
-- TABELA NPC KARCZMY (Tavern NPCs)
-- =====================================================

CREATE TABLE IF NOT EXISTS tavern_npcs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  surname TEXT,
  profession TEXT NOT NULL,
  race TEXT DEFAULT 'human' CHECK (race IN ('human', 'halfling', 'dwarf', 'elf', 'ogre', 'other')),
  origin TEXT CHECK (origin IN ('empire', 'bretonnia', 'kislev', 'tilea', 'estalia', 'norsca', 'border-princes', 'other')),
  current_mood TEXT DEFAULT 'neutral' CHECK (current_mood IN ('friendly', 'neutral', 'suspicious', 'hostile', 'drunk', 'melancholic', 'excited')),
  description TEXT,
  background_story TEXT,
  skills TEXT[],
  goals JSONB, -- Array of goal objects
  secrets TEXT[],
  is_public BOOLEAN DEFAULT false,
  -- AGI enhancements
  personality_traits JSONB,
  generated_by_agent TEXT,
  agent_context JSONB,
  last_interaction TIMESTAMP WITH TIME ZONE,
  interaction_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS dla NPC karczmy
ALTER TABLE tavern_npcs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public NPCs are viewable by everyone" ON tavern_npcs
  FOR SELECT USING (is_public = true);

CREATE POLICY "Private NPCs viewable by owner" ON tavern_npcs
  FOR SELECT USING (auth.uid() = created_by OR is_public = true);

CREATE POLICY "Users can create NPCs" ON tavern_npcs
  FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update own NPCs" ON tavern_npcs
  FOR UPDATE USING (auth.uid() = created_by);

CREATE POLICY "Users can delete own NPCs" ON tavern_npcs
  FOR DELETE USING (auth.uid() = created_by);

-- =====================================================
-- TABELA DIALOGÓW NPC (NPC Dialogues)
-- =====================================================

CREATE TABLE IF NOT EXISTS npc_dialogues (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  npc_id UUID REFERENCES tavern_npcs(id) ON DELETE CASCADE,
  dialogue_type TEXT CHECK (dialogue_type IN ('greeting', 'question', 'response', 'farewell', 'quest', 'trade', 'gossip')),
  content TEXT NOT NULL,
  conditions JSONB, -- Warunki wyświetlania dialogu
  mood_requirement TEXT, -- Wymagany nastrój NPC
  -- AGI metadata
  generated_by_agent TEXT,
  context_tags TEXT[],
  usage_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS dla dialogów
ALTER TABLE npc_dialogues ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage dialogues of own NPCs" ON npc_dialogues
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM tavern_npcs 
      WHERE tavern_npcs.id = npc_dialogues.npc_id 
      AND (tavern_npcs.created_by = auth.uid() OR tavern_npcs.is_public = true)
    )
  );

-- =====================================================
-- TABELA RELACJI NPC (NPC Relationships)
-- =====================================================

CREATE TABLE IF NOT EXISTS npc_relationships (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  npc_id UUID REFERENCES tavern_npcs(id) ON DELETE CASCADE,
  target_npc_id UUID REFERENCES tavern_npcs(id) ON DELETE CASCADE,
  relationship_type TEXT CHECK (relationship_type IN ('friend', 'enemy', 'rival', 'lover', 'family', 'business', 'political')),
  strength INTEGER CHECK (strength BETWEEN -5 AND 5), -- -5 = wrogość, 5 = bliska więź
  description TEXT,
  is_mutual BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(npc_id, target_npc_id)
);

-- RLS dla relacji
ALTER TABLE npc_relationships ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage relationships of own NPCs" ON npc_relationships
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM tavern_npcs 
      WHERE tavern_npcs.id = npc_relationships.npc_id 
      AND tavern_npcs.created_by = auth.uid()
    )
  );

-- =====================================================
-- TABELA SESJI AGI (AGI Sessions)
-- =====================================================

CREATE TABLE IF NOT EXISTS agi_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  session_name TEXT,
  context_data JSONB,
  conversation_history JSONB,
  active_agents TEXT[],
  session_mood TEXT DEFAULT 'neutral',
  current_location JSONB,
  active_npcs UUID[],
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_activity TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_active BOOLEAN DEFAULT true
);

-- RLS dla sesji AGI
ALTER TABLE agi_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own AGI sessions" ON agi_sessions
  FOR ALL USING (auth.uid() = user_id);

-- =====================================================
-- TABELA PAMIĘCI AGI (AGI Memory)
-- =====================================================

CREATE TABLE IF NOT EXISTS agi_memory (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID REFERENCES agi_sessions(id) ON DELETE CASCADE,
  memory_type TEXT CHECK (memory_type IN ('user-interaction', 'npc-creation', 'story-development', 'combat-event', 'lore-query', 'character-development', 'plot-critical')),
  content TEXT NOT NULL,
  response TEXT,
  importance DECIMAL(3,2) CHECK (importance BETWEEN 0 AND 1),
  emotional_impact DECIMAL(3,2) CHECK (emotional_impact BETWEEN 0 AND 1),
  references UUID[],
  tags TEXT[],
  agent_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS dla pamięci AGI
ALTER TABLE agi_memory ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage memory of own sessions" ON agi_memory
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM agi_sessions 
      WHERE agi_sessions.id = agi_memory.session_id 
      AND agi_sessions.user_id = auth.uid()
    )
  );

-- =====================================================
-- INDEKSY DLA WYDAJNOŚCI
-- =====================================================

-- Indeksy dla przygód
CREATE INDEX IF NOT EXISTS idx_adventures_user_id ON adventures(user_id);
CREATE INDEX IF NOT EXISTS idx_adventures_status ON adventures(status);
CREATE INDEX IF NOT EXISTS idx_adventures_theme ON adventures(theme);
CREATE INDEX IF NOT EXISTS idx_adventures_created_at ON adventures(created_at);

-- Indeksy dla scen
CREATE INDEX IF NOT EXISTS idx_adventure_scenes_adventure_id ON adventure_scenes(adventure_id);
CREATE INDEX IF NOT EXISTS idx_adventure_scenes_order ON adventure_scenes(adventure_id, order_index);

-- Indeksy dla NPC karczmy
CREATE INDEX IF NOT EXISTS idx_tavern_npcs_created_by ON tavern_npcs(created_by);
CREATE INDEX IF NOT EXISTS idx_tavern_npcs_is_public ON tavern_npcs(is_public);
CREATE INDEX IF NOT EXISTS idx_tavern_npcs_mood ON tavern_npcs(current_mood);
CREATE INDEX IF NOT EXISTS idx_tavern_npcs_race ON tavern_npcs(race);

-- Indeksy dla dialogów
CREATE INDEX IF NOT EXISTS idx_npc_dialogues_npc_id ON npc_dialogues(npc_id);
CREATE INDEX IF NOT EXISTS idx_npc_dialogues_type ON npc_dialogues(dialogue_type);

-- Indeksy dla relacji
CREATE INDEX IF NOT EXISTS idx_npc_relationships_npc_id ON npc_relationships(npc_id);
CREATE INDEX IF NOT EXISTS idx_npc_relationships_target ON npc_relationships(target_npc_id);

-- Indeksy dla sesji AGI
CREATE INDEX IF NOT EXISTS idx_agi_sessions_user_id ON agi_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_agi_sessions_active ON agi_sessions(is_active);
CREATE INDEX IF NOT EXISTS idx_agi_sessions_last_activity ON agi_sessions(last_activity);

-- Indeksy dla pamięci AGI
CREATE INDEX IF NOT EXISTS idx_agi_memory_session_id ON agi_memory(session_id);
CREATE INDEX IF NOT EXISTS idx_agi_memory_type ON agi_memory(memory_type);
CREATE INDEX IF NOT EXISTS idx_agi_memory_importance ON agi_memory(importance);
CREATE INDEX IF NOT EXISTS idx_agi_memory_created_at ON agi_memory(created_at);

-- =====================================================
-- FUNKCJE POMOCNICZE
-- =====================================================

-- Funkcja do aktualizacji updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggery dla updated_at
CREATE TRIGGER update_adventures_updated_at BEFORE UPDATE ON adventures
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tavern_npcs_updated_at BEFORE UPDATE ON tavern_npcs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Funkcja do automatycznego tworzenia sesji AGI
CREATE OR REPLACE FUNCTION create_default_agi_session()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO agi_sessions (user_id, session_name, context_data)
    VALUES (NEW.id, 'Domyślna Sesja', '{"initialized": true}');
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger dla nowych użytkowników
CREATE TRIGGER create_user_agi_session AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION create_default_agi_session();
