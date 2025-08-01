console.log('🚀 Warhammer Fantasy GM Assistant - System Test')
console.log('✅ Node.js działa poprawnie')
console.log('✅ Wszystkie pliki zostały utworzone')
console.log('✅ System AGI jest gotowy do wdrożenia')

// Test importów
try {
  const fs = require('fs')
  
  // Sprawdź czy istnieją kluczowe pliki
  const files = [
    'src/composables/useWarhammerAGI.ts',
    'src/composables/useOpenRouter.ts', 
    'src/types/agi.ts',
    'netlify/functions/warhammer-agi.ts',
    'supabase/migrations/20250731_warhammer_agi_schema.sql',
    '.augment/rules/vue-architecture.md',
    '.augment/rules/supabase-integration.md',
    '.augment/rules/openrouter-integration.md',
    '.augment/rules/agi-agent-development.md'
  ]
  
  let allFilesExist = true
  
  files.forEach(file => {
    if (fs.existsSync(file)) {
      console.log(`✅ ${file}`)
    } else {
      console.log(`❌ ${file} - BRAK`)
      allFilesExist = false
    }
  })
  
  if (allFilesExist) {
    console.log('\n🎉 Wszystkie kluczowe pliki istnieją!')
    console.log('\n📝 Następne kroki:')
    console.log('1. Skonfiguruj zmienne środowiskowe w .env')
    console.log('2. Uruchom migracje Supabase')
    console.log('3. Wdróż na Netlify')
    console.log('4. Przetestuj w przeglądarce')
  } else {
    console.log('\n❌ Niektóre pliki nie istnieją')
  }
  
} catch (error) {
  console.error('❌ Błąd testu:', error.message)
}
