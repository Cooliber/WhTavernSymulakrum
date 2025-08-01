#!/usr/bin/env node

/**
 * WFRP Data Import Script
 * 
 * This script imports all WFRP lore data from the Polish compendium files
 * into the Supabase database for use with the RAG system.
 * 
 * Usage:
 *   node scripts/import-wfrp-data.js [options]
 * 
 * Options:
 *   --core-only     Import only core data (careers, creatures, spells, skills, talents)
 *   --additional    Import additional data (criticals, diseases, etc.)
 *   --full          Import everything including search indexing (default)
 *   --clear         Clear existing data before import
 *   --dry-run       Show what would be imported without actually importing
 */

import { createClient } from '@supabase/supabase-js'
import { readFileSync, existsSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Configuration
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://owfelwsgdrmpxutpgngl.supabase.co'
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY || process.env.VITE_SUPABASE_ANON_KEY

if (!SUPABASE_SERVICE_KEY) {
  console.error('❌ SUPABASE_SERVICE_KEY environment variable is required')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

// Parse command line arguments
const args = process.argv.slice(2)
const options = {
  coreOnly: args.includes('--core-only'),
  additional: args.includes('--additional'),
  full: args.includes('--full') || args.length === 0,
  clear: args.includes('--clear'),
  dryRun: args.includes('--dry-run')
}

console.log('🏰 WFRP Data Import Script')
console.log('==========================')
console.log(`Options: ${JSON.stringify(options, null, 2)}`)
console.log('')

// Data paths
const DATA_DIR = join(__dirname, '../data/warhammer-pl/compendium')

// Core data files
const CORE_FILES = {
  careers: 'wfrp4e-core.careers.json',
  bestiary: 'wfrp4e-core.bestiary.json',
  spells: 'wfrp4e-core.spells.json',
  skills: 'wfrp4e-core.skills.json',
  talents: 'wfrp4e-core.talents.json'
}

// Additional data files
const ADDITIONAL_FILES = {
  criticals: 'wfrp4e-core.criticals.json',
  diseases: 'wfrp4e-core.diseases.json',
  injuries: 'wfrp4e-core.injuries.json',
  mutations: 'wfrp4e-core.mutations.json',
  prayers: 'wfrp4e-core.prayers.json',
  psychologies: 'wfrp4e-core.psychologies.json',
  tables: 'wfrp4e-core.tables.json',
  traits: 'wfrp4e-core.traits.json',
  trappings: 'wfrp4e-core.trappings.json'
}

// Load and parse JSON file
function loadCompendium(filename) {
  const filePath = join(DATA_DIR, filename)
  
  if (!existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`)
  }
  
  try {
    const content = readFileSync(filePath, 'utf-8')
    return JSON.parse(content)
  } catch (error) {
    throw new Error(`Failed to parse ${filename}: ${error.message}`)
  }
}

// Clean description text
function cleanDescription(description) {
  if (!description) return ''
  
  return description
    .replace(/@Compendium\[[\w\-\.]+\]\{([^}]+)\}/g, '$1')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim()
}

// Process careers data
function processCareers(compendium) {
  if (!compendium.entries) return []
  
  return compendium.entries.map(entry => ({
    id: entry.id,
    name: entry.name,
    skills: Array.isArray(entry.skills) ? entry.skills : [],
    talents: Array.isArray(entry.talents) ? entry.talents : [],
    trappings: Array.isArray(entry.trappings) ? entry.trappings : [],
    description: cleanDescription(entry.description),
    class: entry.class || null,
    careergroup: entry.careergroup || null,
    advancement: entry.advancement || [],
    created_at: new Date().toISOString()
  }))
}

// Process bestiary data
function processBestiary(compendium) {
  if (!compendium.entries) return []
  
  return compendium.entries.map(entry => ({
    id: entry.id,
    name: entry.name,
    characteristics: entry.characteristics || {},
    traits: Array.isArray(entry.traits) ? entry.traits : [],
    skills: Array.isArray(entry.skills) ? entry.skills : [],
    talents: Array.isArray(entry.talents) ? entry.talents : [],
    description: cleanDescription(entry.description),
    habitat: Array.isArray(entry.habitat) ? entry.habitat : [],
    rarity: entry.rarity || 'Common',
    size: entry.size || null,
    movement: entry.movement || null,
    armour: entry.armour || null,
    weapons: Array.isArray(entry.weapons) ? entry.weapons : [],
    created_at: new Date().toISOString()
  }))
}

// Process spells data
function processSpells(compendium) {
  if (!compendium.entries) return []
  
  return compendium.entries.map(entry => ({
    id: entry.id,
    name: entry.name,
    cn: parseInt(entry.cn) || 0,
    range_value: entry.range || '',
    target_value: entry.target || '',
    duration_value: entry.duration || '',
    effect: cleanDescription(entry.effect),
    lore: entry.lore || 'Petty',
    ingredients: Array.isArray(entry.ingredients) ? entry.ingredients : [],
    overcast: Array.isArray(entry.overcast) ? entry.overcast : [],
    created_at: new Date().toISOString()
  }))
}

// Process skills data
function processSkills(compendium) {
  if (!compendium.entries) return []
  
  return compendium.entries.map(entry => ({
    id: entry.id,
    name: entry.name,
    characteristic: entry.characteristic || 'Int',
    type: entry.advanced ? 'Advanced' : 'Basic',
    description: cleanDescription(entry.description),
    specializations: Array.isArray(entry.specializations) ? entry.specializations : [],
    grouped: entry.grouped || false,
    created_at: new Date().toISOString()
  }))
}

// Process talents data
function processTalents(compendium) {
  if (!compendium.entries) return []
  
  return compendium.entries.map(entry => ({
    id: entry.id,
    name: entry.name,
    description: cleanDescription(entry.description),
    tests: entry.tests || '',
    max_rank: parseInt(entry.max) || 1,
    prerequisites: Array.isArray(entry.prerequisites) ? entry.prerequisites : [],
    type: entry.type || 'Basic',
    created_at: new Date().toISOString()
  }))
}

// Save data to Supabase
async function saveToSupabase(tableName, data) {
  if (options.dryRun) {
    console.log(`📋 Would save ${data.length} entries to ${tableName}`)
    return
  }
  
  if (data.length === 0) {
    console.log(`⚠️  No data to save for ${tableName}`)
    return
  }
  
  console.log(`💾 Saving ${data.length} entries to ${tableName}...`)
  
  try {
    // Clear existing data if requested
    if (options.clear) {
      const { error: deleteError } = await supabase
        .from(tableName)
        .delete()
        .neq('id', 'never-match')
      
      if (deleteError) {
        console.warn(`⚠️  Warning: Could not clear existing data from ${tableName}:`, deleteError.message)
      }
    }
    
    // Insert data in batches
    const batchSize = 100
    for (let i = 0; i < data.length; i += batchSize) {
      const batch = data.slice(i, i + batchSize)
      
      const { error } = await supabase
        .from(tableName)
        .insert(batch)
      
      if (error) {
        throw new Error(`Error inserting batch ${Math.floor(i / batchSize) + 1}: ${error.message}`)
      }
    }
    
    console.log(`✅ Successfully saved ${data.length} entries to ${tableName}`)
  } catch (error) {
    console.error(`❌ Failed to save data to ${tableName}:`, error.message)
    throw error
  }
}

// Main import function
async function importData() {
  const stats = {
    careers: 0,
    creatures: 0,
    spells: 0,
    skills: 0,
    talents: 0,
    total: 0
  }
  
  try {
    // Import core data
    if (options.full || options.coreOnly) {
      console.log('📚 Importing core WFRP data...')
      
      // Careers
      console.log('👔 Processing careers...')
      const careersData = loadCompendium(CORE_FILES.careers)
      const careers = processCareers(careersData)
      await saveToSupabase('wfrp_careers', careers)
      stats.careers = careers.length
      
      // Bestiary
      console.log('🐉 Processing bestiary...')
      const bestiaryData = loadCompendium(CORE_FILES.bestiary)
      const creatures = processBestiary(bestiaryData)
      await saveToSupabase('wfrp_creatures', creatures)
      stats.creatures = creatures.length
      
      // Spells
      console.log('✨ Processing spells...')
      const spellsData = loadCompendium(CORE_FILES.spells)
      const spells = processSpells(spellsData)
      await saveToSupabase('wfrp_spells', spells)
      stats.spells = spells.length
      
      // Skills
      console.log('🎯 Processing skills...')
      const skillsData = loadCompendium(CORE_FILES.skills)
      const skills = processSkills(skillsData)
      await saveToSupabase('wfrp_skills', skills)
      stats.skills = skills.length
      
      // Talents
      console.log('⭐ Processing talents...')
      const talentsData = loadCompendium(CORE_FILES.talents)
      const talents = processTalents(talentsData)
      await saveToSupabase('wfrp_talents', talents)
      stats.talents = talents.length
    }
    
    // Import additional data
    if (options.full || options.additional) {
      console.log('📖 Importing additional WFRP data...')
      
      for (const [type, filename] of Object.entries(ADDITIONAL_FILES)) {
        try {
          console.log(`📄 Processing ${type}...`)
          const data = loadCompendium(filename)
          
          if (data.entries && Array.isArray(data.entries)) {
            const processedData = data.entries.map(entry => ({
              id: entry.id || crypto.randomUUID(),
              name: entry.name || 'Unknown',
              description: cleanDescription(entry.description || ''),
              data: entry,
              source_file: filename,
              created_at: new Date().toISOString()
            }))
            
            const tableName = `wfrp_${type}`
            await saveToSupabase(tableName, processedData)
          }
        } catch (error) {
          console.warn(`⚠️  Failed to import ${type}:`, error.message)
        }
      }
    }
    
    stats.total = stats.careers + stats.creatures + stats.spells + stats.skills + stats.talents
    
    console.log('')
    console.log('🎉 Import completed successfully!')
    console.log('================================')
    console.log(`📊 Statistics:`)
    console.log(`   Careers: ${stats.careers}`)
    console.log(`   Creatures: ${stats.creatures}`)
    console.log(`   Spells: ${stats.spells}`)
    console.log(`   Skills: ${stats.skills}`)
    console.log(`   Talents: ${stats.talents}`)
    console.log(`   Total: ${stats.total}`)
    
  } catch (error) {
    console.error('❌ Import failed:', error.message)
    process.exit(1)
  }
}

// Run the import
importData()
