# Supabase Integration Rules - Warhammer Fantasy GM Assistant

## Konfiguracja Bezpieczeństwa (Security Configuration)

### Row Level Security (RLS) Policies

#### 1. Tabela Przygód (Adventures)
```sql
-- Włącz RLS
ALTER TABLE adventures ENABLE ROW LEVEL SECURITY;

-- Polityka: Użytkownicy mogą widzieć tylko swoje przygody
CREATE POLICY "Users can view own adventures" ON adventures
  FOR SELECT USING (auth.uid() = user_id);

-- Polityka: Użytkownicy mogą tworzyć przygody
CREATE POLICY "Users can create adventures" ON adventures
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Polityka: Użytkownicy mogą edytować swoje przygody
CREATE POLICY "Users can update own adventures" ON adventures
  FOR UPDATE USING (auth.uid() = user_id);
```

#### 2. Tabela Karczmy (Tavern Data)
```sql
-- Włącz RLS dla danych karczmy
ALTER TABLE tavern_npcs ENABLE ROW LEVEL SECURITY;

-- Polityka: Publiczne NPC dostępne dla wszystkich
CREATE POLICY "Public NPCs are viewable by everyone" ON tavern_npcs
  FOR SELECT USING (is_public = true);

-- Polityka: Prywatne NPC tylko dla właściciela
CREATE POLICY "Private NPCs viewable by owner" ON tavern_npcs
  FOR SELECT USING (auth.uid() = created_by OR is_public = true);

-- Polityka: Tworzenie NPC
CREATE POLICY "Users can create NPCs" ON tavern_npcs
  FOR INSERT WITH CHECK (auth.uid() = created_by);
```

### Struktura Bazy Danych

#### Schema dla Przygód
```sql
-- Tabela przygód
CREATE TABLE adventures (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  setting TEXT, -- 'empire', 'bretonnia', 'kislev', etc.
  difficulty_level INTEGER CHECK (difficulty_level BETWEEN 1 AND 5),
  estimated_sessions INTEGER,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'completed', 'archived')),
  tags TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela scen w przygodzie
CREATE TABLE adventure_scenes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  adventure_id UUID REFERENCES adventures(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  scene_type TEXT CHECK (scene_type IN ('combat', 'social', 'exploration', 'investigation')),
  order_index INTEGER,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Schema dla Karczmy
```sql
-- Tabela NPC karczmy
CREATE TABLE tavern_npcs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  surname TEXT,
  profession TEXT NOT NULL,
  origin TEXT, -- 'empire', 'bretonnia', 'halfling', etc.
  mood TEXT DEFAULT 'neutral' CHECK (mood IN ('friendly', 'neutral', 'suspicious', 'hostile')),
  description TEXT,
  skills TEXT[],
  is_public BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela dialogów NPC
CREATE TABLE npc_dialogues (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  npc_id UUID REFERENCES tavern_npcs(id) ON DELETE CASCADE,
  dialogue_type TEXT CHECK (dialogue_type IN ('greeting', 'question', 'response', 'farewell')),
  content TEXT NOT NULL,
  conditions JSONB, -- Warunki wyświetlania dialogu
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Composables dla Supabase

### useSupabaseAuth
```typescript
// composables/useSupabaseAuth.ts
import { ref, computed } from 'vue'
import { supabase } from '@/lib/supabase'
import type { User, Session } from '@supabase/supabase-js'

export function useSupabaseAuth() {
  const user = ref<User | null>(null)
  const session = ref<Session | null>(null)
  const loading = ref(true)

  const isAuthenticated = computed(() => !!user.value)

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })
    
    if (error) throw error
    return data
  }

  const signUp = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password
    })
    
    if (error) throw error
    return data
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  }

  const initAuth = async () => {
    loading.value = true
    
    // Pobierz aktualną sesję
    const { data: { session: currentSession } } = await supabase.auth.getSession()
    session.value = currentSession
    user.value = currentSession?.user ?? null
    
    // Nasłuchuj zmian autoryzacji
    supabase.auth.onAuthStateChange((event, newSession) => {
      session.value = newSession
      user.value = newSession?.user ?? null
    })
    
    loading.value = false
  }

  return {
    user: readonly(user),
    session: readonly(session),
    loading: readonly(loading),
    isAuthenticated,
    signIn,
    signUp,
    signOut,
    initAuth
  }
}
```

### useSupabaseData
```typescript
// composables/useSupabaseData.ts
import { ref } from 'vue'
import { supabase } from '@/lib/supabase'
import type { PostgrestError } from '@supabase/supabase-js'

export function useSupabaseData<T = any>(tableName: string) {
  const data = ref<T[]>([])
  const loading = ref(false)
  const error = ref<PostgrestError | null>(null)

  const fetchData = async (query?: any) => {
    loading.value = true
    error.value = null
    
    try {
      let queryBuilder = supabase.from(tableName).select('*')
      
      if (query) {
        queryBuilder = queryBuilder.match(query)
      }
      
      const { data: result, error: fetchError } = await queryBuilder
      
      if (fetchError) {
        error.value = fetchError
        return
      }
      
      data.value = result || []
    } catch (err) {
      error.value = err as PostgrestError
    } finally {
      loading.value = false
    }
  }

  const insertData = async (newData: Partial<T>) => {
    loading.value = true
    error.value = null
    
    try {
      const { data: result, error: insertError } = await supabase
        .from(tableName)
        .insert(newData)
        .select()
        .single()
      
      if (insertError) {
        error.value = insertError
        return null
      }
      
      data.value.push(result)
      return result
    } catch (err) {
      error.value = err as PostgrestError
      return null
    } finally {
      loading.value = false
    }
  }

  const updateData = async (id: string, updates: Partial<T>) => {
    loading.value = true
    error.value = null
    
    try {
      const { data: result, error: updateError } = await supabase
        .from(tableName)
        .update(updates)
        .eq('id', id)
        .select()
        .single()
      
      if (updateError) {
        error.value = updateError
        return null
      }
      
      const index = data.value.findIndex((item: any) => item.id === id)
      if (index !== -1) {
        data.value[index] = result
      }
      
      return result
    } catch (err) {
      error.value = err as PostgrestError
      return null
    } finally {
      loading.value = false
    }
  }

  const deleteData = async (id: string) => {
    loading.value = true
    error.value = null
    
    try {
      const { error: deleteError } = await supabase
        .from(tableName)
        .delete()
        .eq('id', id)
      
      if (deleteError) {
        error.value = deleteError
        return false
      }
      
      data.value = data.value.filter((item: any) => item.id !== id)
      return true
    } catch (err) {
      error.value = err as PostgrestError
      return false
    } finally {
      loading.value = false
    }
  }

  return {
    data: readonly(data),
    loading: readonly(loading),
    error: readonly(error),
    fetchData,
    insertData,
    updateData,
    deleteData
  }
}
```

## Real-time Subscriptions

### useSupabaseRealtime
```typescript
// composables/useSupabaseRealtime.ts
import { ref, onUnmounted } from 'vue'
import { supabase } from '@/lib/supabase'
import type { RealtimeChannel } from '@supabase/supabase-js'

export function useSupabaseRealtime<T = any>(
  tableName: string,
  filter?: string
) {
  const data = ref<T[]>([])
  const connected = ref(false)
  let channel: RealtimeChannel | null = null

  const subscribe = () => {
    channel = supabase
      .channel(`${tableName}-changes`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: tableName,
          filter
        },
        (payload) => {
          handleRealtimeEvent(payload)
        }
      )
      .subscribe((status) => {
        connected.value = status === 'SUBSCRIBED'
      })
  }

  const handleRealtimeEvent = (payload: any) => {
    const { eventType, new: newRecord, old: oldRecord } = payload

    switch (eventType) {
      case 'INSERT':
        data.value.push(newRecord)
        break
      case 'UPDATE':
        const updateIndex = data.value.findIndex(
          (item: any) => item.id === newRecord.id
        )
        if (updateIndex !== -1) {
          data.value[updateIndex] = newRecord
        }
        break
      case 'DELETE':
        data.value = data.value.filter(
          (item: any) => item.id !== oldRecord.id
        )
        break
    }
  }

  const unsubscribe = () => {
    if (channel) {
      supabase.removeChannel(channel)
      channel = null
      connected.value = false
    }
  }

  onUnmounted(() => {
    unsubscribe()
  })

  return {
    data: readonly(data),
    connected: readonly(connected),
    subscribe,
    unsubscribe
  }
}
```

## Error Handling

### Centralized Error Handler
```typescript
// utils/supabaseErrorHandler.ts
import type { PostgrestError } from '@supabase/supabase-js'

export class SupabaseErrorHandler {
  static handle(error: PostgrestError): string {
    // Mapowanie błędów na polskie komunikaty
    const errorMessages: Record<string, string> = {
      'new row violates row-level security policy': 
        'Brak uprawnień do wykonania tej operacji',
      'duplicate key value violates unique constraint': 
        'Rekord o tej nazwie już istnieje',
      'foreign key constraint': 
        'Nie można usunąć - istnieją powiązane dane',
      'check constraint': 
        'Wprowadzone dane nie spełniają wymagań'
    }

    // Sprawdź czy mamy polskie tłumaczenie
    for (const [key, message] of Object.entries(errorMessages)) {
      if (error.message.includes(key)) {
        return message
      }
    }

    // Domyślny komunikat
    return 'Wystąpił błąd podczas operacji na bazie danych'
  }
}
```

## Performance Optimization

### 1. Indeksy Bazy Danych
```sql
-- Indeksy dla lepszej wydajności
CREATE INDEX idx_adventures_user_id ON adventures(user_id);
CREATE INDEX idx_adventures_status ON adventures(status);
CREATE INDEX idx_tavern_npcs_created_by ON tavern_npcs(created_by);
CREATE INDEX idx_tavern_npcs_is_public ON tavern_npcs(is_public);
```

### 2. Optymalizacja Zapytań
```typescript
// Używaj select() do ograniczenia pobieranych kolumn
const { data } = await supabase
  .from('adventures')
  .select('id, title, status, created_at')
  .eq('user_id', userId)
  .order('created_at', { ascending: false })
  .limit(10)

// Używaj count() dla paginacji
const { count } = await supabase
  .from('adventures')
  .select('*', { count: 'exact', head: true })
  .eq('user_id', userId)
```

### 3. Caching Strategy
```typescript
// composables/useSupabaseCache.ts
import { ref } from 'vue'

const cache = new Map<string, { data: any; timestamp: number }>()
const CACHE_DURATION = 5 * 60 * 1000 // 5 minut

export function useSupabaseCache() {
  const getCachedData = (key: string) => {
    const cached = cache.get(key)
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return cached.data
    }
    return null
  }

  const setCachedData = (key: string, data: any) => {
    cache.set(key, { data, timestamp: Date.now() })
  }

  const clearCache = (key?: string) => {
    if (key) {
      cache.delete(key)
    } else {
      cache.clear()
    }
  }

  return {
    getCachedData,
    setCachedData,
    clearCache
  }
}
```
