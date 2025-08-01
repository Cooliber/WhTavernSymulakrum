# Warhammer Fantasy Lore Integration Plan
## Comprehensive Integration of J:\whgmtrok\data\warhammer-pl\compendium

### 1. Overview

The `data/warhammer-pl/compendium` directory contains extensive Warhammer Fantasy Roleplay 4th Edition data in Polish, including:

- **Careers** (Profesje) - 2066+ entries
- **Bestiary** (Bestiarusz) - 517+ creatures
- **Spells** (Zaklęcia) - 2505+ magical spells
- **Skills** (Umiejętności)
- **Talents** (Talenty)
- **Traits** (Cechy)
- **Equipment** (Wyposażenie)
- **Diseases** (Choroby)
- **Mutations** (Mutacje)
- **Tables** (Tabele)
- **Journal Entries** (Wpisy do Dziennika)

### 2. Integration Strategy

#### Phase 1: Data Processing and Import (Week 1)
1. **Create Data Processing Pipeline**
   - Build TypeScript interfaces for all compendium data types
   - Create JSON parsers for each compendium file
   - Implement data validation and sanitization
   - Convert WFRP4e data format to our application format

2. **Database Schema Extension**
   - Extend Supabase schema with lore tables
   - Create indexes for efficient searching
   - Implement proper relationships between data types

3. **Core Data Import**
   - Import careers with full skill/talent trees
   - Import bestiary with creature stats and descriptions
   - Import spells with casting requirements and effects
   - Import skills, talents, and traits

#### Phase 2: Tavern System Enhancement (Week 2)
1. **Enhanced NPC Generation**
   - Use real career data for authentic NPC creation
   - Implement proper skill/talent combinations
   - Add career progression paths
   - Include authentic equipment and trappings

2. **Lore-Aware Conversations**
   - NPCs reference actual spells, creatures, and locations
   - Career-specific knowledge and terminology
   - Authentic skill checks and game mechanics discussion
   - Regional lore and cultural references

3. **Dynamic Content Generation**
   - Random encounters based on bestiary
   - Spell discussions for magical NPCs
   - Disease and mutation references for appropriate contexts
   - Table-based random events

#### Phase 3: Advanced Features (Week 3)
1. **Interactive Lore Browser**
   - Searchable compendium interface
   - Cross-referenced entries
   - Favorites and bookmarking system
   - GM notes and custom additions

2. **Campaign Integration**
   - Link NPCs to specific careers and backgrounds
   - Track character progression and relationships
   - Generate plot hooks based on lore data
   - Create custom scenarios using compendium data

### 3. Technical Implementation

#### 3.1 Data Structure Design

```typescript
// Core lore data interfaces
interface WFRPCareer {
  id: string
  name: string
  skills: string[]
  talents: string[]
  trappings: string[]
  description: string
  class: CareerClass
  careergroup: CareerGroup
  advancement: CareerAdvancement[]
}

interface WFRPCreature {
  id: string
  name: string
  characteristics: CreatureStats
  traits: string[]
  skills: string[]
  talents: string[]
  description: string
  habitat: string[]
  rarity: 'Common' | 'Uncommon' | 'Rare' | 'Very Rare'
}

interface WFRPSpell {
  id: string
  name: string
  cn: number // Casting Number
  range: string
  target: string
  duration: string
  effect: string
  lore: MagicLore
  ingredients?: string[]
}
```

#### 3.2 Database Schema Extensions

```sql
-- Careers table
CREATE TABLE wfrp_careers (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  talents JSONB NOT NULL DEFAULT '[]'::jsonb,
  trappings JSONB NOT NULL DEFAULT '[]'::jsonb,
  description TEXT,
  career_class TEXT,
  career_group TEXT,
  advancement JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bestiary table
CREATE TABLE wfrp_creatures (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  characteristics JSONB NOT NULL,
  traits JSONB NOT NULL DEFAULT '[]'::jsonb,
  skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  talents JSONB NOT NULL DEFAULT '[]'::jsonb,
  description TEXT,
  habitat JSONB NOT NULL DEFAULT '[]'::jsonb,
  rarity TEXT DEFAULT 'Common',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Spells table
CREATE TABLE wfrp_spells (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  casting_number INTEGER,
  range_value TEXT,
  target_value TEXT,
  duration_value TEXT,
  effect TEXT,
  lore TEXT,
  ingredients JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Skills, Talents, Traits tables...
```

#### 3.3 Data Import Pipeline

```typescript
// Data import service
class WFRPDataImporter {
  async importCareers() {
    const careersData = await this.loadJSON('wfrp4e-core.careers.json')
    // Process and import careers
  }
  
  async importBestiary() {
    const bestiaryData = await this.loadJSON('wfrp4e-core.bestiary.json')
    // Process and import creatures
  }
  
  async importSpells() {
    const spellsData = await this.loadJSON('wfrp4e-core.spells.json')
    // Process and import spells
  }
}
```

### 4. Tavern System Enhancements

#### 4.1 Authentic NPC Creation
- Use real WFRP careers for NPC generation
- Implement proper skill/talent combinations
- Add authentic equipment and backgrounds
- Include career-specific speech patterns and knowledge

#### 4.2 Lore-Aware Dialogue
- NPCs reference actual spells, creatures, and locations from compendium
- Career-specific conversations (merchants talk trade, soldiers discuss battles)
- Regional knowledge based on WFRP geography
- Authentic game mechanics discussions

#### 4.3 Dynamic Events
- Random encounters using bestiary data
- Spell-related incidents for magical NPCs
- Disease outbreaks and mutations
- Table-based random tavern events

### 5. User Interface Enhancements

#### 5.1 Lore Browser
- Searchable compendium with filters
- Cross-referenced entries (spells link to lores, careers to skills)
- Bookmarking and favorites system
- GM notes and custom additions

#### 5.2 Enhanced Tavern Interface
- NPC tooltips showing career details
- Spell references in magical conversations
- Creature knowledge for appropriate NPCs
- Interactive lore elements

### 6. Implementation Timeline

#### Week 1: Foundation
- [ ] Create TypeScript interfaces for all data types
- [ ] Build JSON parsing and validation system
- [ ] Extend Supabase schema with lore tables
- [ ] Import core data (careers, bestiary, spells)

#### Week 2: Integration
- [ ] Enhance NPC generation with real career data
- [ ] Update dialogue system with lore references
- [ ] Implement dynamic content generation
- [ ] Add lore-aware conversation topics

#### Week 3: Polish and Features
- [ ] Build interactive lore browser
- [ ] Add advanced search and filtering
- [ ] Implement cross-referencing system
- [ ] Create GM tools and custom content features

### 7. Quality Assurance

#### 7.1 Data Integrity
- Validate all imported data against WFRP4e rules
- Ensure Polish translations are accurate
- Cross-check references between data types
- Test data consistency and completeness

#### 7.2 User Experience
- Test lore integration in tavern conversations
- Verify authentic WFRP atmosphere
- Ensure smooth performance with large datasets
- Validate search and filtering functionality

### 8. Future Enhancements

#### 8.1 Advanced Features
- Character sheet integration
- Campaign management tools
- Custom content creation
- Community sharing features

#### 8.2 Additional Data Sources
- Supplement books integration
- Community-created content
- Custom GM additions
- Player-generated lore

This comprehensive plan will transform our Warhammer Fantasy GM Assistant into a complete lore-integrated experience, providing authentic WFRP content and immersive gameplay support.
