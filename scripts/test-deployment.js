#!/usr/bin/env node

/**
 * Deployment Testing Script for Warhammer Fantasy GM Assistant
 * Tests all critical functionality before production deployment
 */

import { execSync } from 'child_process'
import fs from 'fs'
import path from 'path'

const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
}

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`)
}

function checkFile(filePath, description) {
  if (fs.existsSync(filePath)) {
    log(`✓ ${description}`, 'green')
    return true
  } else {
    log(`✗ ${description}`, 'red')
    return false
  }
}

function runCommand(command, description) {
  try {
    log(`Running: ${description}`, 'blue')
    execSync(command, { stdio: 'inherit' })
    log(`✓ ${description} completed successfully`, 'green')
    return true
  } catch (error) {
    log(`✗ ${description} failed`, 'red')
    console.error(error.message)
    return false
  }
}

function checkEnvironmentVariables() {
  log('\n📋 Checking Environment Variables...', 'blue')
  
  const requiredVars = [
    'VITE_SUPABASE_URL',
    'VITE_SUPABASE_ANON_KEY',
    'VITE_OPENROUTER_API_KEY'
  ]
  
  let allPresent = true
  
  requiredVars.forEach(varName => {
    if (process.env[varName]) {
      log(`✓ ${varName} is set`, 'green')
    } else {
      log(`✗ ${varName} is missing`, 'red')
      allPresent = false
    }
  })
  
  return allPresent
}

function checkProjectStructure() {
  log('\n📁 Checking Project Structure...', 'blue')
  
  const criticalFiles = [
    { path: 'package.json', desc: 'Package configuration' },
    { path: 'vite.config.ts', desc: 'Vite configuration' },
    { path: 'netlify.toml', desc: 'Netlify configuration' },
    { path: 'src/main.ts', desc: 'Application entry point' },
    { path: 'src/App.vue', desc: 'Root Vue component' },
    { path: 'src/router/index.ts', desc: 'Vue Router configuration' },
    { path: 'src/composables/useSupabase.ts', desc: 'Supabase composable' },
    { path: 'src/composables/useAI.ts', desc: 'AI composable' },
    { path: 'src/composables/useTavernEngine.ts', desc: 'Tavern engine' },
    { path: 'src/views/Tavern.vue', desc: 'Tavern view component' },
    { path: 'src/types/wfrp-lore.ts', desc: 'WFRP lore types' },
    { path: 'supabase-schema.sql', desc: 'Database schema' },
    { path: 'data/warhammer-pl/compendium', desc: 'WFRP lore data directory' }
  ]
  
  let allPresent = true
  
  criticalFiles.forEach(file => {
    if (!checkFile(file.path, file.desc)) {
      allPresent = false
    }
  })
  
  return allPresent
}

function checkDependencies() {
  log('\n📦 Checking Dependencies...', 'blue')
  
  try {
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'))
    
    const criticalDeps = [
      'vue',
      'vue-router',
      '@supabase/supabase-js',
      'date-fns',
      '@heroicons/vue',
      'tailwindcss'
    ]
    
    let allPresent = true
    
    criticalDeps.forEach(dep => {
      if (packageJson.dependencies[dep] || packageJson.devDependencies[dep]) {
        log(`✓ ${dep} is installed`, 'green')
      } else {
        log(`✗ ${dep} is missing`, 'red')
        allPresent = false
      }
    })
    
    return allPresent
  } catch (error) {
    log('✗ Failed to read package.json', 'red')
    return false
  }
}

function checkLoreData() {
  log('\n📚 Checking WFRP Lore Data...', 'blue')
  
  const loreFiles = [
    'data/warhammer-pl/compendium/wfrp4e-core.careers.json',
    'data/warhammer-pl/compendium/wfrp4e-core.bestiary.json',
    'data/warhammer-pl/compendium/wfrp4e-core.spells.json',
    'data/warhammer-pl/compendium/wfrp4e-core.skills.json',
    'data/warhammer-pl/compendium/wfrp4e-core.talents.json'
  ]
  
  let allPresent = true
  
  loreFiles.forEach(file => {
    if (fs.existsSync(file)) {
      try {
        const data = JSON.parse(fs.readFileSync(file, 'utf8'))
        const entryCount = data.entries ? data.entries.length : 0
        log(`✓ ${path.basename(file)} (${entryCount} entries)`, 'green')
      } catch (error) {
        log(`✗ ${path.basename(file)} - Invalid JSON`, 'red')
        allPresent = false
      }
    } else {
      log(`✗ ${path.basename(file)} - Missing`, 'red')
      allPresent = false
    }
  })
  
  return allPresent
}

function runTests() {
  log('\n🧪 Running Tests...', 'blue')
  
  const testCommands = [
    { cmd: 'npm run lint', desc: 'ESLint checks' },
    { cmd: 'npm run type-check', desc: 'TypeScript type checking' },
    { cmd: 'npm run build', desc: 'Production build' }
  ]
  
  let allPassed = true
  
  testCommands.forEach(test => {
    if (!runCommand(test.cmd, test.desc)) {
      allPassed = false
    }
  })
  
  return allPassed
}

function checkBuildOutput() {
  log('\n🏗️ Checking Build Output...', 'blue')
  
  const buildFiles = [
    { path: 'dist/index.html', desc: 'Main HTML file' },
    { path: 'dist/assets', desc: 'Assets directory' }
  ]
  
  let allPresent = true
  
  buildFiles.forEach(file => {
    if (!checkFile(file.path, file.desc)) {
      allPresent = false
    }
  })
  
  // Check if build output contains expected files
  if (fs.existsSync('dist/assets')) {
    const assets = fs.readdirSync('dist/assets')
    const hasJS = assets.some(file => file.endsWith('.js'))
    const hasCSS = assets.some(file => file.endsWith('.css'))
    
    if (hasJS) {
      log('✓ JavaScript bundles generated', 'green')
    } else {
      log('✗ No JavaScript bundles found', 'red')
      allPresent = false
    }
    
    if (hasCSS) {
      log('✓ CSS bundles generated', 'green')
    } else {
      log('✗ No CSS bundles found', 'red')
      allPresent = false
    }
  }
  
  return allPresent
}

function generateReport(results) {
  log('\n📊 Deployment Readiness Report', 'blue')
  log('=' * 50, 'blue')
  
  const categories = [
    { name: 'Environment Variables', result: results.env },
    { name: 'Project Structure', result: results.structure },
    { name: 'Dependencies', result: results.deps },
    { name: 'WFRP Lore Data', result: results.lore },
    { name: 'Tests', result: results.tests },
    { name: 'Build Output', result: results.build }
  ]
  
  let overallScore = 0
  
  categories.forEach(category => {
    const status = category.result ? '✓ PASS' : '✗ FAIL'
    const color = category.result ? 'green' : 'red'
    log(`${category.name}: ${status}`, color)
    if (category.result) overallScore++
  })
  
  log('\n' + '=' * 50, 'blue')
  
  if (overallScore === categories.length) {
    log('🎉 DEPLOYMENT READY! All checks passed.', 'green')
    log('Your Warhammer Fantasy GM Assistant is ready for production!', 'green')
  } else {
    log(`⚠️  ${overallScore}/${categories.length} checks passed. Please fix the issues above.`, 'yellow')
  }
  
  return overallScore === categories.length
}

// Main execution
async function main() {
  log('🎲 Warhammer Fantasy GM Assistant - Deployment Test', 'blue')
  log('Testing all critical functionality before deployment...\n', 'blue')
  
  const results = {
    env: checkEnvironmentVariables(),
    structure: checkProjectStructure(),
    deps: checkDependencies(),
    lore: checkLoreData(),
    tests: runTests(),
    build: checkBuildOutput()
  }
  
  const isReady = generateReport(results)
  
  process.exit(isReady ? 0 : 1)
}

main().catch(error => {
  log(`Fatal error: ${error.message}`, 'red')
  process.exit(1)
})
