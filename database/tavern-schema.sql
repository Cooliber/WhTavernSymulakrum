-- =====================================================
-- INTERAKTYWNA TAWERNIA - SCHEMAT BAZY DANYCH
-- Warhammer Fantasy GM Assistant
-- =====================================================

-- 1. TABELA SESJI TAWERNY
-- =====================================================
CREATE TABLE IF NOT EXISTS tavern_sessions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  tavern_name TEXT NOT NULL DEFAULT 'Karczma Czerwonego Księżyca',
  location TEXT NOT NULL DEFAULT 'Altdorf',
  region TEXT NOT NULL DEFAULT 'Reikland',
  
  -- Atmosfera tawerny
  atmosphere JSONB NOT NULL DEFAULT '{
    "mood": "casual",
    "crowdLevel": "moderate", 
    "noiseLevel": "normal",
    "lighting": "dim",
    "temperature": "warm",
    "weather": "clear"
  }'::jsonb,
  
  -- Aktywne NPC w tawernie
  active_npcs JSONB NOT NULL DEFAULT '[]'::jsonb,
  
  -- Bieżące wydarzenia
  current_events JSONB NOT NULL DEFAULT '[]'::jsonb,
  
  -- Ekonomia tawerny
  economy JSONB NOT NULL DEFAULT '{
    "ale_price": 2,
    "wine_price": 5,
    "food_price": 3,
    "room_price": 10,
    "reputation": 50
  }'::jsonb,
  
  -- Status sesji
  is_active BOOLEAN DEFAULT true,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ended_at TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. TABELA NPC TAWERNY
-- =====================================================
CREATE TABLE IF NOT EXISTS tavern_npcs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  race TEXT NOT NULL CHECK (race IN ('human', 'dwarf', 'elf', 'halfling', 'ogre', 'beastman')),
  career TEXT NOT NULL,
  
  -- Wygląd i charakterystyka
  appearance JSONB NOT NULL DEFAULT '{
    "age": "adult",
    "height": "average", 
    "build": "average",
    "hair": "brown",
    "eyes": "brown",
    "clothing": "common",
    "distinguishing_marks": []
  }'::jsonb,
  
  -- Osobowość i zachowanie
  personality JSONB NOT NULL DEFAULT '{
    "traits": [],
    "quirks": [],
    "fears": [],
    "motivations": [],
    "speech_pattern": "normal"
  }'::jsonb,
  
  -- Relacje z innymi NPC
  relationships JSONB NOT NULL DEFAULT '{}'::jsonb,
  
  -- Stan emocjonalny
  current_mood TEXT DEFAULT 'neutral' CHECK (current_mood IN ('happy', 'sad', 'angry', 'neutral', 'excited', 'worried', 'drunk')),
  
  -- Cele i motywacje
  goals JSONB NOT NULL DEFAULT '[]'::jsonb,
  
  -- Historia postaci
  backstory TEXT,
  
  -- Wzorce mowy
  speech_patterns JSONB NOT NULL DEFAULT '{
    "accent": "none",
    "vocabulary": "common",
    "favorite_phrases": [],
    "topics_of_interest": []
  }'::jsonb,
  
  -- Preferencje w tawernie
  tavern_preferences JSONB NOT NULL DEFAULT '{
    "favorite_drink": "ale",
    "usual_activity": "drinking",
    "preferred_seating": "bar",
    "spending_habits": "moderate"
  }'::jsonb,
  
  -- Umiejętności i wiedza
  skills JSONB NOT NULL DEFAULT '{
    "combat": 0,
    "social": 0,
    "knowledge": 0,
    "craft": 0
  }'::jsonb,
  
  -- Czy to szablon czy konkretna instancja
  is_template BOOLEAN DEFAULT false,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. TABELA ROZMÓW W TAWERNIE
-- =====================================================
CREATE TABLE IF NOT EXISTS tavern_conversations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  session_id UUID REFERENCES tavern_sessions(id) ON DELETE CASCADE NOT NULL,
  
  -- Uczestnicy rozmowy (NPC IDs + 'player')
  participants JSONB NOT NULL,
  
  -- Wiadomości w rozmowie
  messages JSONB NOT NULL DEFAULT '[]'::jsonb,
  
  -- Temat rozmowy
  topic TEXT,
  topic_category TEXT CHECK (topic_category IN ('gossip', 'politics', 'trade', 'adventure', 'personal', 'rumors', 'news')),
  
  -- Nastrój rozmowy
  mood TEXT DEFAULT 'casual' CHECK (mood IN ('casual', 'heated', 'secretive', 'jovial', 'tense', 'romantic')),
  
  -- Lokalizacja w tawernie
  location TEXT DEFAULT 'main_hall' CHECK (location IN ('main_hall', 'bar', 'corner_table', 'fireplace', 'private_room')),
  
  -- Status rozmowy
  is_active BOOLEAN DEFAULT true,
  is_public BOOLEAN DEFAULT true, -- czy gracze mogą podsłuchiwać
  
  -- Znaczenie dla fabuły
  plot_relevance INTEGER DEFAULT 0 CHECK (plot_relevance >= 0 AND plot_relevance <= 10),
  
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ended_at TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. TABELA PLOTEK I INFORMACJI
-- =====================================================
CREATE TABLE IF NOT EXISTS tavern_rumors (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  session_id UUID REFERENCES tavern_sessions(id) ON DELETE CASCADE,
  
  -- Treść plotki
  content TEXT NOT NULL,
  source_npc_id UUID REFERENCES tavern_npcs(id),
  
  -- Kategoria plotki
  category TEXT NOT NULL CHECK (category IN ('local_news', 'politics', 'adventure_hooks', 'gossip', 'warnings', 'opportunities')),
  
  -- Wiarygodność (0-100)
  credibility INTEGER DEFAULT 50 CHECK (credibility >= 0 AND credibility <= 100),
  
  -- Czy plotka jest prawdziwa
  is_true BOOLEAN DEFAULT true,
  
  -- Znaczenie dla fabuły
  plot_importance INTEGER DEFAULT 1 CHECK (plot_importance >= 1 AND plot_importance <= 10),
  
  -- Warunki rozpowszechniania
  spread_conditions JSONB DEFAULT '{
    "min_reputation": 0,
    "required_race": null,
    "required_career": null,
    "cost": 0
  }'::jsonb,
  
  -- Ile razy była rozpowszechniana
  spread_count INTEGER DEFAULT 0,
  
  -- Czy plotka wygasła
  is_expired BOOLEAN DEFAULT false,
  expires_at TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. TABELA MINI-GIER
-- =====================================================
CREATE TABLE IF NOT EXISTS tavern_minigames (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  session_id UUID REFERENCES tavern_sessions(id) ON DELETE CASCADE NOT NULL,
  
  -- Typ gry
  game_type TEXT NOT NULL CHECK (game_type IN ('dice', 'cards', 'drinking_contest', 'arm_wrestling', 'storytelling', 'riddles')),
  
  -- Uczestnicy gry
  participants JSONB NOT NULL, -- player + NPC IDs
  
  -- Stawka
  stakes JSONB DEFAULT '{
    "type": "coins",
    "amount": 5,
    "items": []
  }'::jsonb,
  
  -- Stan gry
  game_state JSONB NOT NULL DEFAULT '{}'::jsonb,
  
  -- Wyniki
  results JSONB DEFAULT '{}'::jsonb,
  
  -- Status gry
  status TEXT DEFAULT 'waiting' CHECK (status IN ('waiting', 'active', 'finished', 'cancelled')),
  
  -- Zwycięzca
  winner_id TEXT, -- może być 'player' lub UUID NPC
  
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  finished_at TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. TABELA WYDARZEŃ W TAWERNIE
-- =====================================================
CREATE TABLE IF NOT EXISTS tavern_events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  session_id UUID REFERENCES tavern_sessions(id) ON DELETE CASCADE,
  
  -- Typ wydarzenia
  event_type TEXT NOT NULL CHECK (event_type IN ('brawl', 'music_performance', 'storytelling', 'merchant_arrival', 'news_announcement', 'celebration', 'argument', 'theft')),
  
  -- Opis wydarzenia
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  
  -- Uczestnicy wydarzenia
  participants JSONB DEFAULT '[]'::jsonb,
  
  -- Wpływ na atmosferę
  atmosphere_effects JSONB DEFAULT '{
    "mood_change": 0,
    "crowd_change": 0,
    "noise_change": 0
  }'::jsonb,
  
  -- Czas trwania (w minutach)
  duration_minutes INTEGER DEFAULT 10,
  
  -- Status wydarzenia
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'finished')),
  
  -- Czy wydarzenie wymaga interakcji gracza
  requires_player_action BOOLEAN DEFAULT false,
  
  triggered_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  started_at TIMESTAMP WITH TIME ZONE,
  ended_at TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. TABELA REPUTACJI GRACZA
-- =====================================================
CREATE TABLE IF NOT EXISTS tavern_player_reputation (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  tavern_session_id UUID REFERENCES tavern_sessions(id) ON DELETE CASCADE,

  -- Ogólna reputacja (0-100)
  overall_reputation INTEGER DEFAULT 50 CHECK (overall_reputation >= 0 AND overall_reputation <= 100),

  -- Reputacja z konkretnymi NPC
  npc_relationships JSONB DEFAULT '{}'::jsonb,

  -- Osiągnięcia w tawernie
  achievements JSONB DEFAULT '[]'::jsonb,

  -- Historia akcji gracza
  action_history JSONB DEFAULT '[]'::jsonb,

  -- Statystyki
  stats JSONB DEFAULT '{
    "games_won": 0,
    "games_lost": 0,
    "drinks_bought": 0,
    "fights_started": 0,
    "secrets_learned": 0,
    "gold_spent": 0
  }'::jsonb,

  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. INDEKSY DLA WYDAJNOŚCI
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_tavern_sessions_user_id ON tavern_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_tavern_sessions_active ON tavern_sessions(is_active);
CREATE INDEX IF NOT EXISTS idx_tavern_conversations_session_id ON tavern_conversations(session_id);
CREATE INDEX IF NOT EXISTS idx_tavern_conversations_active ON tavern_conversations(is_active);
CREATE INDEX IF NOT EXISTS idx_tavern_rumors_session_id ON tavern_rumors(session_id);
CREATE INDEX IF NOT EXISTS idx_tavern_rumors_category ON tavern_rumors(category);
CREATE INDEX IF NOT EXISTS idx_tavern_events_session_id ON tavern_events(session_id);
CREATE INDEX IF NOT EXISTS idx_tavern_events_status ON tavern_events(status);
CREATE INDEX IF NOT EXISTS idx_tavern_minigames_session_id ON tavern_minigames(session_id);
CREATE INDEX IF NOT EXISTS idx_tavern_player_reputation_user_id ON tavern_player_reputation(user_id);

-- 9. FUNKCJE POMOCNICZE
-- =====================================================

-- Funkcja do aktualizacji timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggery dla automatycznej aktualizacji timestamp
CREATE TRIGGER update_tavern_sessions_updated_at BEFORE UPDATE ON tavern_sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tavern_npcs_updated_at BEFORE UPDATE ON tavern_npcs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tavern_player_reputation_updated_at BEFORE UPDATE ON tavern_player_reputation FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 10. DANE STARTOWE - SZABLONY NPC
-- =====================================================
INSERT INTO tavern_npcs (name, race, career, personality, backstory, is_template) VALUES
('Hans Müller', 'human', 'Farmer',
 '{"traits": ["honest", "hardworking"], "quirks": ["always talks about weather"], "speech_pattern": "simple"}',
 'Prosty rolnik z okolic Altdorfu. Przychodzi do tawerny po ciężkim dniu pracy.', true),

('Greta Steinberg', 'dwarf', 'Merchant',
 '{"traits": ["shrewd", "talkative"], "quirks": ["counts coins constantly"], "speech_pattern": "business-like"}',
 'Kupiec krasnoludzki specjalizujący się w handlu metalami i narzędziami.', true),

('Elara Moonwhisper', 'elf', 'Scholar',
 '{"traits": ["intellectual", "aloof"], "quirks": ["quotes ancient texts"], "speech_pattern": "formal"}',
 'Elfka badająca starożytne runy i magię. Rzadko opuszcza swoje księgi.', true),

('Pip Greenhill', 'halfling', 'Cook',
 '{"traits": ["cheerful", "generous"], "quirks": ["always offers food"], "speech_pattern": "warm"}',
 'Kucharz halfling znany z najlepszych potraw w okolicy.', true),

('Gunther Ironbeard', 'dwarf', 'Warrior',
 '{"traits": ["brave", "boastful"], "quirks": ["shows off scars"], "speech_pattern": "loud"}',
 'Weteran wielu bitew, teraz zarabia na życie jako najemnik.', true);
