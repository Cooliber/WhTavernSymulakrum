#!/usr/bin/env node

/**
 * Skrypt testowy dla systemu Warhammer AGI
 * Testuje integrację z OpenRouter i Supabase
 */

// Używamy fetch zamiast axios i process.env zamiast dotenv
import { readFileSync } from 'fs'

// Prosta funkcja do ładowania .env
function loadEnv() {
  try {
    const envContent = readFileSync('.env', 'utf8')
    const lines = envContent.split('\n')
    for (const line of lines) {
      const [key, value] = line.split('=')
      if (key && value) {
        process.env[key.trim()] = value.trim()
      }
    }
  } catch (error) {
    // .env może nie istnieć - to OK
  }
}

loadEnv()

const SUPABASE_URL = process.env.VITE_SUPABASE_URL
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY
const OPENROUTER_API_KEY = process.env.VITE_OPENROUTER_API_KEY

// Kolory dla konsoli
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
}

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`)
}

function logTest(testName) {
  log(`\n${colors.bold}🧪 Test: ${testName}${colors.reset}`, 'blue')
}

function logSuccess(message) {
  log(`✅ ${message}`, 'green')
}

function logError(message) {
  log(`❌ ${message}`, 'red')
}

function logWarning(message) {
  log(`⚠️  ${message}`, 'yellow')
}

async function testSupabaseConnection() {
  logTest('Połączenie z Supabase')

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    logError('Brak konfiguracji Supabase (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)')
    return false
  }

  try {
    // Test prostego zapytania do Supabase REST API
    const response = await fetch(`${SUPABASE_URL}/rest/v1/adventures?select=count&limit=1`, {
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      logError(`Błąd Supabase HTTP ${response.status}: ${response.statusText}`)
      return false
    }

    logSuccess('Połączenie z Supabase działa')
    return true
  } catch (error) {
    logError(`Błąd połączenia z Supabase: ${error.message}`)
    return false
  }
}

async function testSupabaseSchema() {
  logTest('Schema bazy danych Supabase')

  try {
    // Testuj tabele przez REST API
    const tables = [
      'adventures',
      'adventure_scenes',
      'tavern_npcs',
      'npc_dialogues',
      'npc_relationships',
      'agi_sessions',
      'agi_memory'
    ]

    for (const table of tables) {
      try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=*&limit=1`, {
          headers: {
            'apikey': SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json'
          }
        })

        if (response.ok) {
          logSuccess(`Tabela ${table}: OK`)
        } else {
          logError(`Tabela ${table}: HTTP ${response.status}`)
        }
      } catch (err) {
        logError(`Tabela ${table}: ${err.message}`)
      }
    }

    return true
  } catch (error) {
    logError(`Błąd testowania schematu: ${error.message}`)
    return false
  }
}

async function testOpenRouterConnection() {
  logTest('Połączenie z OpenRouter API')
  
  if (!OPENROUTER_API_KEY) {
    logError('Brak klucza API OpenRouter (VITE_OPENROUTER_API_KEY)')
    return false
  }
  
  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://localhost:5173',
        'X-Title': 'Warhammer GM Assistant Test'
      },
      body: JSON.stringify({
        model: 'anthropic/claude-3-haiku',
        messages: [
          { role: 'system', content: 'Jesteś pomocnym asystentem.' },
          { role: 'user', content: 'Powiedz "test połączenia działa"' }
        ],
        max_tokens: 50,
        temperature: 0.1
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      logError(`OpenRouter API błąd ${response.status}: ${errorText}`)
      return false
    }

    const data = await response.json()
    const content = data.choices[0]?.message?.content || ''

    if (content.toLowerCase().includes('test')) {
      logSuccess(`OpenRouter API działa: "${content.trim()}"`)
      return true
    } else {
      logWarning(`OpenRouter API odpowiedział, ale nieoczekiwanie: "${content}"`)
      return true
    }

  } catch (error) {
    logError(`Błąd połączenia z OpenRouter: ${error.message}`)
    return false
  }
}

async function testWarhammerPrompt() {
  logTest('Test promptu Warhammer Fantasy')
  
  if (!OPENROUTER_API_KEY) {
    logWarning('Pomijam test - brak klucza OpenRouter')
    return false
  }
  
  try {
    const systemPrompt = `Jesteś doświadczonym Mistrzem Gry w świecie Warhammer Fantasy Roleplay.
Tworzysz immersyjne opisy, zarządzasz fabułą i reagujesz na działania graczy.
Zachowuj mroczny ale nie beznadziejny ton świata. Używaj polskiej terminologii WFRP.`
    
    const userPrompt = 'Opisz krótko karczmę "Pod Złamanym Mieczem" w Altdorfie.'
    
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://localhost:5173',
        'X-Title': 'Warhammer GM Assistant Test'
      },
      body: JSON.stringify({
        model: 'anthropic/claude-3-haiku',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_tokens: 200,
        temperature: 0.8
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      logError(`OpenRouter API błąd ${response.status}: ${errorText}`)
      return false
    }

    const data = await response.json()
    const content = data.choices[0]?.message?.content || ''
    
    if (content.length > 50 && (content.includes('karczm') || content.includes('Altdorf'))) {
      logSuccess('Prompt Warhammer działa poprawnie')
      log(`Przykład odpowiedzi: "${content.substring(0, 100)}..."`, 'blue')
      return true
    } else {
      logWarning(`Odpowiedź AI może być niepoprawna: "${content.substring(0, 100)}..."`)
      return false
    }
    
  } catch (error) {
    logError(`Błąd testu promptu Warhammer: ${error.message}`)
    return false
  }
}

async function testNetlifyFunction() {
  logTest('Test funkcji Netlify (jeśli dostępna)')
  
  try {
    const response = await fetch('/.netlify/functions/warhammer-agi', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        prompt: 'Test funkcji Netlify',
        systemPrompt: 'Jesteś pomocnym asystentem. Odpowiedz krótko.',
        model: 'anthropic/claude-3-haiku',
        userId: 'test-user',
        agentId: 'test-agent'
      })
    })

    if (response.ok) {
      const data = await response.json()
      if (data.content) {
        logSuccess('Funkcja Netlify działa')
        return true
      } else {
        logWarning('Funkcja Netlify odpowiedziała, ale bez treści')
        return false
      }
    } else if (response.status === 404) {
      logWarning('Funkcja Netlify niedostępna (prawdopodobnie development mode)')
      return false
    } else {
      logError(`Funkcja Netlify błąd ${response.status}: ${response.statusText}`)
      return false
    }

  } catch (error) {
    logError(`Błąd funkcji Netlify: ${error.message}`)
    return false
  }
}

async function runAllTests() {
  log(`${colors.bold}🚀 Warhammer Fantasy GM Assistant - Test Systemu AGI${colors.reset}`)
  log('=' * 60)
  
  const results = []
  
  results.push(await testSupabaseConnection())
  results.push(await testSupabaseSchema())
  results.push(await testOpenRouterConnection())
  results.push(await testWarhammerPrompt())
  results.push(await testNetlifyFunction())
  
  const passed = results.filter(Boolean).length
  const total = results.length
  
  log('\n' + '=' * 60)
  log(`${colors.bold}📊 Wyniki testów: ${passed}/${total} przeszło${colors.reset}`)
  
  if (passed === total) {
    logSuccess('🎉 Wszystkie testy przeszły! System AGI jest gotowy.')
  } else if (passed >= total - 1) {
    logWarning('⚠️  Większość testów przeszła. System powinien działać.')
  } else {
    logError('❌ Wiele testów nie przeszło. Sprawdź konfigurację.')
  }
  
  log('\n📝 Następne kroki:')
  log('1. Upewnij się, że wszystkie zmienne środowiskowe są ustawione')
  log('2. Uruchom migracje Supabase: supabase db push')
  log('3. Wdróż na Netlify z odpowiednimi zmiennymi środowiskowymi')
  log('4. Przetestuj aplikację w przeglądarce')
  
  process.exit(passed < total - 1 ? 1 : 0)
}

// Uruchom testy
runAllTests().catch(error => {
  logError(`Krytyczny błąd: ${error.message}`)
  process.exit(1)
})
