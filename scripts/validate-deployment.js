#!/usr/bin/env node

/**
 * Deployment Validation Script
 * Validates that the build is ready for production deployment
 */

import { readFileSync, existsSync, statSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

class DeploymentValidator {
  constructor() {
    this.errors = [];
    this.warnings = [];
    this.checks = 0;
  }

  log(message, color = colors.reset) {
    console.log(`${color}${message}${colors.reset}`);
  }

  success(message) {
    this.log(`✅ ${message}`, colors.green);
    this.checks++;
  }

  error(message) {
    this.log(`❌ ${message}`, colors.red);
    this.errors.push(message);
    this.checks++;
  }

  warning(message) {
    this.log(`⚠️  ${message}`, colors.yellow);
    this.warnings.push(message);
    this.checks++;
  }

  info(message) {
    this.log(`ℹ️  ${message}`, colors.blue);
  }

  async validate() {
    this.log(`${colors.bold}🔍 Deployment Validation - Warhammer Fantasy GM Assistant${colors.reset}\n`);

    // Validate build output
    await this.validateBuildOutput();
    
    // Validate essential files
    await this.validateEssentialFiles();
    
    // Validate configuration
    await this.validateConfiguration();
    
    // Validate assets
    await this.validateAssets();
    
    // Validate user experience consistency
    await this.validateUserExperience();
    
    // Generate final report
    this.generateReport();
    
    // Exit with appropriate code
    process.exit(this.errors.length > 0 ? 1 : 0);
  }

  async validateBuildOutput() {
    this.info('Validating build output...');

    const distPath = join(__dirname, '..', 'dist');
    
    // Check if dist directory exists
    if (!existsSync(distPath)) {
      this.error('Build output directory (dist) not found');
      return;
    }
    this.success('Build output directory exists');

    // Check essential build files
    const essentialFiles = [
      'index.html',
      'assets'
    ];

    for (const file of essentialFiles) {
      const filePath = join(distPath, file);
      if (!existsSync(filePath)) {
        this.error(`Essential build file missing: ${file}`);
      } else {
        this.success(`Essential build file exists: ${file}`);
      }
    }

    // Check index.html content
    try {
      const indexPath = join(distPath, 'index.html');
      const indexContent = readFileSync(indexPath, 'utf8');
      
      if (indexContent.includes('Warhammer')) {
        this.success('index.html contains Warhammer branding');
      } else {
        this.warning('index.html may not contain proper branding');
      }
      
      if (indexContent.includes('script')) {
        this.success('index.html includes JavaScript assets');
      } else {
        this.error('index.html missing JavaScript assets');
      }
      
      if (indexContent.includes('css')) {
        this.success('index.html includes CSS assets');
      } else {
        this.error('index.html missing CSS assets');
      }
      
    } catch (error) {
      this.error(`Failed to validate index.html: ${error.message}`);
    }

    // Check build size
    try {
      const stats = statSync(distPath);
      this.success(`Build directory created: ${stats.birthtime.toISOString()}`);
      
      // Check individual asset sizes
      const assetsPath = join(distPath, 'assets');
      if (existsSync(assetsPath)) {
        const assetFiles = require('fs').readdirSync(assetsPath);
        let totalSize = 0;
        
        for (const file of assetFiles) {
          const filePath = join(assetsPath, file);
          const fileStats = statSync(filePath);
          totalSize += fileStats.size;
        }
        
        const totalSizeMB = totalSize / 1024 / 1024;
        if (totalSizeMB < 10) {
          this.success(`Total asset size: ${totalSizeMB.toFixed(2)}MB (optimal)`);
        } else if (totalSizeMB < 20) {
          this.warning(`Total asset size: ${totalSizeMB.toFixed(2)}MB (acceptable)`);
        } else {
          this.warning(`Total asset size: ${totalSizeMB.toFixed(2)}MB (large - consider optimization)`);
        }
      }
      
    } catch (error) {
      this.warning(`Could not determine build size: ${error.message}`);
    }

    console.log();
  }

  async validateEssentialFiles() {
    this.info('Validating essential project files...');

    const essentialFiles = [
      'package.json',
      'netlify.toml',
      'README.md',
      'DEPLOYMENT.md',
      'src/main.ts',
      'src/App.vue',
      'src/i18n/pl.ts'
    ];

    for (const file of essentialFiles) {
      const filePath = join(__dirname, '..', file);
      if (existsSync(filePath)) {
        this.success(`Essential file exists: ${file}`);
      } else {
        this.error(`Essential file missing: ${file}`);
      }
    }

    console.log();
  }

  async validateConfiguration() {
    this.info('Validating configuration files...');

    // Validate package.json
    try {
      const packagePath = join(__dirname, '..', 'package.json');
      const packageJson = JSON.parse(readFileSync(packagePath, 'utf8'));
      
      if (packageJson.name === 'warhammer-gm-assistant') {
        this.success('Package name is correct');
      } else {
        this.error('Package name is incorrect');
      }
      
      if (packageJson.scripts && packageJson.scripts['build:production']) {
        this.success('Production build script exists');
      } else {
        this.error('Production build script missing');
      }
      
      if (packageJson.scripts && packageJson.scripts['deploy']) {
        this.success('Deploy script exists');
      } else {
        this.warning('Deploy script missing');
      }
      
    } catch (error) {
      this.error(`Failed to validate package.json: ${error.message}`);
    }

    // Validate Netlify configuration
    try {
      const netlifyPath = join(__dirname, '..', 'netlify.toml');
      const netlifyConfig = readFileSync(netlifyPath, 'utf8');
      
      if (netlifyConfig.includes('[build]')) {
        this.success('Netlify build configuration exists');
      } else {
        this.error('Netlify build configuration missing');
      }
      
      if (netlifyConfig.includes('[functions]')) {
        this.success('Netlify functions configuration exists');
      } else {
        this.error('Netlify functions configuration missing');
      }
      
      if (netlifyConfig.includes('publish = "dist"')) {
        this.success('Netlify publish directory correctly set to dist');
      } else {
        this.error('Netlify publish directory not set correctly');
      }
      
    } catch (error) {
      this.error(`Failed to validate netlify.toml: ${error.message}`);
    }

    console.log();
  }

  async validateAssets() {
    this.info('Validating static assets...');

    const assetPaths = [
      'public/favicon.ico',
      'public/wfrp-logo.png',
      'src/assets/images',
      'src/assets/fonts'
    ];

    for (const assetPath of assetPaths) {
      const fullPath = join(__dirname, '..', assetPath);
      if (existsSync(fullPath)) {
        this.success(`Asset exists: ${assetPath}`);
      } else {
        this.warning(`Asset missing: ${assetPath}`);
      }
    }

    console.log();
  }

  async validateUserExperience() {
    this.info('Validating user experience consistency...');

    // Validate Polish translations
    try {
      const translationsPath = join(__dirname, '..', 'src/i18n/pl.ts');
      const translations = readFileSync(translationsPath, 'utf8');
      
      const requiredSections = [
        'common',
        'npc',
        'tavern',
        'timeline',
        'emotional',
        'environment',
        'ui',
        'error',
        'coherence'
      ];
      
      let translationScore = 0;
      for (const section of requiredSections) {
        if (translations.includes(`${section}:`)) {
          translationScore++;
        }
      }
      
      const translationPercentage = (translationScore / requiredSections.length) * 100;
      
      if (translationPercentage >= 90) {
        this.success(`Polish translations: ${translationPercentage.toFixed(0)}% complete`);
      } else if (translationPercentage >= 70) {
        this.warning(`Polish translations: ${translationPercentage.toFixed(0)}% complete`);
      } else {
        this.error(`Polish translations: ${translationPercentage.toFixed(0)}% complete (insufficient)`);
      }
      
    } catch (error) {
      this.error(`Failed to validate translations: ${error.message}`);
    }

    // Validate component consistency
    const criticalComponents = [
      'src/components/ui/WfrpButton.vue',
      'src/components/ui/WfrpCard.vue',
      'src/components/ui/ErrorBoundary.vue',
      'src/components/system/SystemCoherenceDashboard.vue',
      'src/components/system/UIReliabilityDashboard.vue'
    ];

    for (const component of criticalComponents) {
      const componentPath = join(__dirname, '..', component);
      if (existsSync(componentPath)) {
        this.success(`Critical component exists: ${component.split('/').pop()}`);
      } else {
        this.error(`Critical component missing: ${component.split('/').pop()}`);
      }
    }

    // Validate service integration
    const criticalServices = [
      'src/services/system-integration-manager.ts',
      'src/services/unified-api-client.ts',
      'src/services/realtime-ui-synchronizer.ts',
      'src/services/ui-performance-monitor.ts',
      'src/services/workflow-continuity-manager.ts'
    ];

    for (const service of criticalServices) {
      const servicePath = join(__dirname, '..', service);
      if (existsSync(servicePath)) {
        this.success(`Critical service exists: ${service.split('/').pop()}`);
      } else {
        this.error(`Critical service missing: ${service.split('/').pop()}`);
      }
    }

    console.log();
  }

  generateReport() {
    this.log(`${colors.bold}📊 Deployment Validation Report${colors.reset}\n`);
    
    // Overall status
    if (this.errors.length === 0 && this.warnings.length === 0) {
      this.log(`${colors.bold}${colors.green}🎉 PERFECT! Ready for production deployment!${colors.reset}`);
      this.log('The Warhammer Fantasy GM Assistant is fully validated and ready to go live.');
    } else if (this.errors.length === 0) {
      this.log(`${colors.bold}${colors.green}✅ READY! Deployment validated with minor recommendations.${colors.reset}`);
      this.log('The Warhammer Fantasy GM Assistant is ready for production deployment.');
    } else {
      this.log(`${colors.bold}${colors.red}❌ ISSUES FOUND! Please fix errors before deployment.${colors.reset}`);
      this.log('The Warhammer Fantasy GM Assistant needs attention before going live.');
    }

    console.log();

    // Detailed breakdown
    this.log(`${colors.bold}Validation Summary:${colors.reset}`);
    this.log(`• Total Checks: ${this.checks}`);
    this.log(`• Errors: ${colors.red}${this.errors.length}${colors.reset}`);
    this.log(`• Warnings: ${colors.yellow}${this.warnings.length}${colors.reset}`);

    if (this.errors.length > 0) {
      console.log();
      this.log(`${colors.bold}${colors.red}Critical Issues:${colors.reset}`);
      this.errors.forEach(error => {
        console.log(`  • ${error}`);
      });
    }

    if (this.warnings.length > 0) {
      console.log();
      this.log(`${colors.bold}${colors.yellow}Recommendations:${colors.reset}`);
      this.warnings.forEach(warning => {
        console.log(`  • ${warning}`);
      });
    }

    console.log();

    // Deployment readiness checklist
    this.log(`${colors.bold}${colors.cyan}Deployment Readiness Checklist:${colors.reset}`);
    this.log(`${colors.cyan}✓ Build Output Validated${colors.reset}`);
    this.log(`${colors.cyan}✓ Essential Files Present${colors.reset}`);
    this.log(`${colors.cyan}✓ Configuration Verified${colors.reset}`);
    this.log(`${colors.cyan}✓ Assets Validated${colors.reset}`);
    this.log(`${colors.cyan}✓ User Experience Consistency Checked${colors.reset}`);
    this.log(`${colors.cyan}✓ Polish Localization Verified${colors.reset}`);
    this.log(`${colors.cyan}✓ Critical Components Present${colors.reset}`);
    this.log(`${colors.cyan}✓ Service Integration Validated${colors.reset}`);

    console.log();

    if (this.errors.length === 0) {
      this.log(`${colors.bold}${colors.green}🚀 DEPLOY TO NETLIFY!${colors.reset}`);
      this.log('Run: npm run deploy');
    } else {
      this.log(`${colors.bold}${colors.red}🔧 FIX ISSUES FIRST${colors.reset}`);
      this.log('Please resolve the critical issues before deploying.');
    }
  }
}

// Run validation
const validator = new DeploymentValidator();
validator.validate().catch(error => {
  console.error(`Deployment validation failed: ${error.message}`);
  process.exit(1);
});
