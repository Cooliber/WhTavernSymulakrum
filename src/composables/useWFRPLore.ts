// WFRP Lore Management Composable
import { ref, computed } from 'vue'
import { useSupabase } from './useSupabase'
import { WFRPDataImporter } from '@/services/wfrp-data-importer'
import type { 
  WFRPCareer, 
  WFRPCreature, 
  WFRPSpell, 
  WFRPSkill, 
  WFRPTalent,
  LoreSearchFilter,
  LoreSearchResult
} from '@/types/wfrp-lore'

export const useWFRPLore = () => {
  const { tables, user } = useSupabase()
  const importer = new WFRPDataImporter()

  // State
  const careers = ref<WFRPCareer[]>([])
  const creatures = ref<WFRPCreature[]>([])
  const spells = ref<WFRPSpell[]>([])
  const skills = ref<WFRPSkill[]>([])
  const talents = ref<WFRPTalent[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const importProgress = ref({ completed: 0, total: 0, status: 'ready' })

  // Computed
  const totalEntries = computed(() => 
    careers.value.length + creatures.value.length + spells.value.length + 
    skills.value.length + talents.value.length
  )

  const isDataLoaded = computed(() => totalEntries.value > 0)

  // Data loading
  const loadAllLoreData = async (): Promise<boolean> => {
    try {
      loading.value = true
      error.value = null

      // Try to load from database first
      const hasData = await loadFromDatabase()
      
      if (!hasData) {
        // Import from JSON files if no data in database
        await importAndSaveData()
      }

      return true
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to load lore data'
      console.error('Failed to load WFRP lore data:', err)
      return false
    } finally {
      loading.value = false
    }
  }

  // Load data from Supabase
  const loadFromDatabase = async (): Promise<boolean> => {
    try {
      // Check if we have data in the database
      const { count: careerCount } = await tables.wfrp_careers().select('*', { count: 'exact', head: true })
      
      if (!careerCount || careerCount === 0) {
        return false // No data in database
      }

      // Load all data types
      const [careersData, creaturesData, spellsData, skillsData, talentsData] = await Promise.all([
        tables.wfrp_careers().select('*').order('name'),
        tables.wfrp_creatures().select('*').order('name'),
        tables.wfrp_spells().select('*').order('name'),
        tables.wfrp_skills().select('*').order('name'),
        tables.wfrp_talents().select('*').order('name')
      ])

      careers.value = careersData.data || []
      creatures.value = creaturesData.data || []
      spells.value = spellsData.data || []
      skills.value = skillsData.data || []
      talents.value = talentsData.data || []

      console.log(`Loaded ${totalEntries.value} lore entries from database`)
      return true
    } catch (err) {
      console.error('Failed to load from database:', err)
      return false
    }
  }

  // Import and save data to database
  const importAndSaveData = async (): Promise<void> => {
    try {
      console.log('Importing WFRP lore data from JSON files...')
      
      // Import data from JSON files
      const importedData = await importer.importAllCoreData()
      
      // Save to database
      await saveToDatabase(importedData)
      
      // Update local state
      careers.value = importedData.careers
      creatures.value = importedData.creatures
      spells.value = importedData.spells
      skills.value = importedData.skills
      talents.value = importedData.talents

      console.log('Successfully imported and saved WFRP lore data')
    } catch (err) {
      console.error('Failed to import and save data:', err)
      throw err
    }
  }

  // Save data to Supabase
  const saveToDatabase = async (data: any): Promise<void> => {
    try {
      console.log('Saving lore data to database...')

      // Save in batches to avoid timeout
      const batchSize = 100

      // Save careers
      if (data.careers.length > 0) {
        for (let i = 0; i < data.careers.length; i += batchSize) {
          const batch = data.careers.slice(i, i + batchSize)
          await tables.wfrp_careers().insert(batch)
        }
      }

      // Save creatures
      if (data.creatures.length > 0) {
        for (let i = 0; i < data.creatures.length; i += batchSize) {
          const batch = data.creatures.slice(i, i + batchSize)
          await tables.wfrp_creatures().insert(batch)
        }
      }

      // Save spells
      if (data.spells.length > 0) {
        for (let i = 0; i < data.spells.length; i += batchSize) {
          const batch = data.spells.slice(i, i + batchSize)
          await tables.wfrp_spells().insert(batch)
        }
      }

      // Save skills
      if (data.skills.length > 0) {
        for (let i = 0; i < data.skills.length; i += batchSize) {
          const batch = data.skills.slice(i, i + batchSize)
          await tables.wfrp_skills().insert(batch)
        }
      }

      // Save talents
      if (data.talents.length > 0) {
        for (let i = 0; i < data.talents.length; i += batchSize) {
          const batch = data.talents.slice(i, i + batchSize)
          await tables.wfrp_talents().insert(batch)
        }
      }

      console.log('Successfully saved all lore data to database')
    } catch (err) {
      console.error('Failed to save to database:', err)
      throw err
    }
  }

  // Search functionality
  const searchCareers = (query: string, filters?: LoreSearchFilter): LoreSearchResult<WFRPCareer> => {
    let filtered = careers.value

    if (query) {
      const searchTerm = query.toLowerCase()
      filtered = filtered.filter(career => 
        career.name.toLowerCase().includes(searchTerm) ||
        career.description.toLowerCase().includes(searchTerm) ||
        career.skills.some(skill => skill.toLowerCase().includes(searchTerm)) ||
        career.talents.some(talent => talent.toLowerCase().includes(searchTerm))
      )
    }

    if (filters?.type?.length) {
      filtered = filtered.filter(career => 
        filters.type!.includes(career.class || '')
      )
    }

    return {
      items: filtered,
      total: filtered.length,
      page: 1,
      pageSize: filtered.length,
      filters: filters || {}
    }
  }

  const searchCreatures = (query: string, filters?: LoreSearchFilter): LoreSearchResult<WFRPCreature> => {
    let filtered = creatures.value

    if (query) {
      const searchTerm = query.toLowerCase()
      filtered = filtered.filter(creature => 
        creature.name.toLowerCase().includes(searchTerm) ||
        creature.description.toLowerCase().includes(searchTerm) ||
        creature.habitat.some(h => h.toLowerCase().includes(searchTerm))
      )
    }

    if (filters?.rarity?.length) {
      filtered = filtered.filter(creature => 
        filters.rarity!.includes(creature.rarity)
      )
    }

    return {
      items: filtered,
      total: filtered.length,
      page: 1,
      pageSize: filtered.length,
      filters: filters || {}
    }
  }

  const searchSpells = (query: string, filters?: LoreSearchFilter): LoreSearchResult<WFRPSpell> => {
    let filtered = spells.value

    if (query) {
      const searchTerm = query.toLowerCase()
      filtered = filtered.filter(spell => 
        spell.name.toLowerCase().includes(searchTerm) ||
        spell.effect.toLowerCase().includes(searchTerm) ||
        spell.lore.toLowerCase().includes(searchTerm)
      )
    }

    if (filters?.lore?.length) {
      filtered = filtered.filter(spell => 
        filters.lore!.includes(spell.lore)
      )
    }

    return {
      items: filtered,
      total: filtered.length,
      page: 1,
      pageSize: filtered.length,
      filters: filters || {}
    }
  }

  // Get random entries for tavern use
  const getRandomCareer = (): WFRPCareer | null => {
    if (careers.value.length === 0) return null
    return careers.value[Math.floor(Math.random() * careers.value.length)]
  }

  const getRandomCreature = (rarity?: string): WFRPCreature | null => {
    if (creatures.value.length === 0) return null
    
    let filtered = creatures.value
    if (rarity) {
      filtered = creatures.value.filter(c => c.rarity === rarity)
    }
    
    if (filtered.length === 0) return null
    return filtered[Math.floor(Math.random() * filtered.length)]
  }

  const getRandomSpell = (lore?: string): WFRPSpell | null => {
    if (spells.value.length === 0) return null
    
    let filtered = spells.value
    if (lore) {
      filtered = spells.value.filter(s => s.lore === lore)
    }
    
    if (filtered.length === 0) return null
    return filtered[Math.floor(Math.random() * filtered.length)]
  }

  // Get career by name
  const getCareerByName = (name: string): WFRPCareer | null => {
    return careers.value.find(c => c.name.toLowerCase() === name.toLowerCase()) || null
  }

  // Get all unique values for filters
  const getCareerClasses = (): string[] => {
    return [...new Set(careers.value.map(c => c.class).filter(Boolean))]
  }

  const getCreatureRarities = (): string[] => {
    return [...new Set(creatures.value.map(c => c.rarity))]
  }

  const getSpellLores = (): string[] => {
    return [...new Set(spells.value.map(s => s.lore))]
  }

  return {
    // State
    careers,
    creatures,
    spells,
    skills,
    talents,
    loading,
    error,
    importProgress,

    // Computed
    totalEntries,
    isDataLoaded,

    // Methods
    loadAllLoreData,
    importAndSaveData,

    // Search
    searchCareers,
    searchCreatures,
    searchSpells,

    // Random access
    getRandomCareer,
    getRandomCreature,
    getRandomSpell,
    getCareerByName,

    // Filters
    getCareerClasses,
    getCreatureRarities,
    getSpellLores
  }
}
