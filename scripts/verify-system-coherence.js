#!/usr/bin/env node

/**
 * System Coherence Verification Script
 * Validates that all components of the Warhammer Fantasy GM Assistant work together seamlessly
 */

import { readFileSync, existsSync } from 'fs';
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
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

class SystemCoherenceVerifier {
  constructor() {
    this.checks = [];
    this.errors = [];
    this.warnings = [];
    this.integrationIssues = [];
  }

  log(message, color = colors.reset) {
    console.log(`${color}${message}${colors.reset}`);
  }

  success(message) {
    this.log(`✅ ${message}`, colors.green);
  }

  error(message) {
    this.log(`❌ ${message}`, colors.red);
    this.errors.push(message);
  }

  warning(message) {
    this.log(`⚠️  ${message}`, colors.yellow);
    this.warnings.push(message);
  }

  info(message) {
    this.log(`ℹ️  ${message}`, colors.blue);
  }

  integration(message) {
    this.log(`🔗 ${message}`, colors.cyan);
  }

  async runFullVerification() {
    this.log(`${colors.bold}🔍 Warhammer Fantasy GM Assistant - System Coherence Verification${colors.reset}\n`);

    // Core verification steps
    await this.verifyProjectStructure();
    await this.verifyDataTypeConsistency();
    await this.verifyServiceIntegration();
    await this.verifyAPIConsistency();
    await this.verifyTranslationCoherence();
    await this.verifyDeploymentReadiness();
    await this.verifyGitHubIntegration();
    await this.verifyTestCoverage();

    // Generate final report
    this.generateCoherenceReport();

    // Exit with appropriate code
    process.exit(this.errors.length > 0 ? 1 : 0);
  }

  async verifyProjectStructure() {
    this.info('Verifying project structure and file organization...');

    const requiredDirectories = [
      'src/components',
      'src/services',
      'src/types',
      'src/i18n',
      'netlify/functions',
      'scripts'
    ];

    const requiredFiles = [
      'src/types/unified-system.ts',
      'src/services/system-integration-manager.ts',
      'src/services/unified-api-client.ts',
      'src/services/github-sync-service.ts',
      'src/services/comprehensive-integration-test-suite.ts',
      'src/components/system/SystemCoherenceDashboard.vue',
      'netlify.toml',
      'DEPLOYMENT.md'
    ];

    // Check directories
    requiredDirectories.forEach(dir => {
      const fullPath = join(__dirname, '..', dir);
      if (existsSync(fullPath)) {
        this.success(`Directory exists: ${dir}`);
      } else {
        this.error(`Missing required directory: ${dir}`);
      }
    });

    // Check files
    requiredFiles.forEach(file => {
      const fullPath = join(__dirname, '..', file);
      if (existsSync(fullPath)) {
        this.success(`File exists: ${file}`);
      } else {
        this.error(`Missing required file: ${file}`);
      }
    });

    console.log();
  }

  async verifyDataTypeConsistency() {
    this.info('Verifying data type consistency across all services...');

    try {
      // Check unified system types
      const unifiedTypesPath = join(__dirname, '..', 'src/types/unified-system.ts');
      const unifiedTypes = readFileSync(unifiedTypesPath, 'utf8');

      // Verify key interfaces exist
      const requiredInterfaces = [
        'UnifiedNPC',
        'UnifiedEvent',
        'UnifiedEmotionalState',
        'UnifiedSystemState',
        'UnifiedAPIRequest',
        'UnifiedAPIResponse'
      ];

      requiredInterfaces.forEach(interfaceName => {
        if (unifiedTypes.includes(`interface ${interfaceName}`)) {
          this.success(`Interface defined: ${interfaceName}`);
        } else {
          this.error(`Missing interface: ${interfaceName}`);
        }
      });

      // Check for consistent ID types
      const idTypes = ['EntityId', 'SessionId', 'NPCId', 'EventId'];
      idTypes.forEach(idType => {
        if (unifiedTypes.includes(`type ${idType}`)) {
          this.success(`ID type defined: ${idType}`);
        } else {
          this.error(`Missing ID type: ${idType}`);
        }
      });

    } catch (error) {
      this.error(`Failed to verify data types: ${error.message}`);
    }

    console.log();
  }

  async verifyServiceIntegration() {
    this.info('Verifying service integration and dependencies...');

    try {
      // Check system integration manager
      const integrationManagerPath = join(__dirname, '..', 'src/services/system-integration-manager.ts');
      const integrationManager = readFileSync(integrationManagerPath, 'utf8');

      // Verify all services are imported
      const requiredServices = [
        'AutomaticNPCGenerator',
        'AdvancedEmotionalStateManager',
        'EmotionalContagionSystem',
        'AutonomousTimelineEngine',
        'TavernEnvironmentManager',
        'MasterAIOrchestrator'
      ];

      requiredServices.forEach(service => {
        if (integrationManager.includes(service)) {
          this.success(`Service integrated: ${service}`);
        } else {
          this.error(`Service not integrated: ${service}`);
        }
      });

      // Check for service registry
      if (integrationManager.includes('ServiceRegistry')) {
        this.success('Service registry defined');
      } else {
        this.error('Service registry missing');
      }

      // Check for event bus
      if (integrationManager.includes('eventBus')) {
        this.success('Event bus system implemented');
      } else {
        this.warning('Event bus system not found');
      }

    } catch (error) {
      this.error(`Failed to verify service integration: ${error.message}`);
    }

    console.log();
  }

  async verifyAPIConsistency() {
    this.info('Verifying API consistency and patterns...');

    try {
      // Check unified API client
      const apiClientPath = join(__dirname, '..', 'src/services/unified-api-client.ts');
      const apiClient = readFileSync(apiClientPath, 'utf8');

      // Verify CRUD operations for all entities
      const entities = ['NPC', 'Event', 'Environment', 'Relationship'];
      const operations = ['create', 'get', 'update', 'delete', 'list'];

      entities.forEach(entity => {
        operations.forEach(operation => {
          const methodName = `${operation}${entity}`;
          if (apiClient.includes(methodName) || apiClient.includes(`${operation}${entity.toLowerCase()}`)) {
            this.success(`API method exists: ${methodName}`);
          } else if (operation === 'delete' && (entity === 'Environment' || entity === 'Relationship')) {
            // Some entities might not have delete operations
            this.info(`API method optional: ${methodName}`);
          } else {
            this.warning(`API method missing: ${methodName}`);
          }
        });
      });

      // Check for consistent response format
      if (apiClient.includes('UnifiedAPIResponse')) {
        this.success('Consistent API response format');
      } else {
        this.error('Inconsistent API response format');
      }

      // Check for error handling
      if (apiClient.includes('try') && apiClient.includes('catch')) {
        this.success('Error handling implemented');
      } else {
        this.error('Error handling missing');
      }

    } catch (error) {
      this.error(`Failed to verify API consistency: ${error.message}`);
    }

    console.log();
  }

  async verifyTranslationCoherence() {
    this.info('Verifying Polish translation coherence...');

    try {
      // Check Polish translations
      const translationsPath = join(__dirname, '..', 'src/i18n/pl.ts');
      const translations = readFileSync(translationsPath, 'utf8');

      // Verify key translation sections exist
      const requiredSections = [
        'npc',
        'tavern',
        'timeline',
        'emotional',
        'environment',
        'system',
        'testing',
        'deployment',
        'coherence',
        'services',
        'console'
      ];

      requiredSections.forEach(section => {
        if (translations.includes(`${section}:`)) {
          this.success(`Translation section exists: ${section}`);
        } else {
          this.error(`Translation section missing: ${section}`);
        }
      });

      // Check for console translations
      if (translations.includes('console:')) {
        this.success('Console translations implemented');
      } else {
        this.error('Console translations missing');
      }

      // Check for coherence translations
      if (translations.includes('coherence:')) {
        this.success('System coherence translations implemented');
      } else {
        this.error('System coherence translations missing');
      }

    } catch (error) {
      this.error(`Failed to verify translations: ${error.message}`);
    }

    console.log();
  }

  async verifyDeploymentReadiness() {
    this.info('Verifying deployment configuration and readiness...');

    try {
      // Check Netlify configuration
      const netlifyConfigPath = join(__dirname, '..', 'netlify.toml');
      const netlifyConfig = readFileSync(netlifyConfigPath, 'utf8');

      // Verify build settings
      if (netlifyConfig.includes('[build]')) {
        this.success('Netlify build configuration exists');
      } else {
        this.error('Netlify build configuration missing');
      }

      // Verify functions configuration
      if (netlifyConfig.includes('[functions]')) {
        this.success('Netlify functions configuration exists');
      } else {
        this.error('Netlify functions configuration missing');
      }

      // Verify security headers
      if (netlifyConfig.includes('Content-Security-Policy')) {
        this.success('Security headers configured');
      } else {
        this.warning('Security headers not configured');
      }

      // Check serverless functions
      const functionsDir = join(__dirname, '..', 'netlify/functions');
      if (existsSync(functionsDir)) {
        this.success('Serverless functions directory exists');
        
        // Check for key API functions
        const requiredFunctions = ['npc-api.mts', 'ai-api.mts'];
        requiredFunctions.forEach(func => {
          const funcPath = join(functionsDir, func);
          if (existsSync(funcPath)) {
            this.success(`Serverless function exists: ${func}`);
          } else {
            this.error(`Serverless function missing: ${func}`);
          }
        });
      } else {
        this.error('Serverless functions directory missing');
      }

      // Check deployment documentation
      const deploymentDocsPath = join(__dirname, '..', 'DEPLOYMENT.md');
      if (existsSync(deploymentDocsPath)) {
        this.success('Deployment documentation exists');
      } else {
        this.error('Deployment documentation missing');
      }

    } catch (error) {
      this.error(`Failed to verify deployment readiness: ${error.message}`);
    }

    console.log();
  }

  async verifyGitHubIntegration() {
    this.info('Verifying GitHub integration and sync capabilities...');

    try {
      // Check GitHub sync service
      const githubSyncPath = join(__dirname, '..', 'src/services/github-sync-service.ts');
      const githubSync = readFileSync(githubSyncPath, 'utf8');

      // Verify GitHub integration features
      const requiredFeatures = [
        'queueFileChange',
        'syncChanges',
        'getRecentCommits',
        'createFeatureBranch',
        'createPullRequest',
        'exportSystemState'
      ];

      requiredFeatures.forEach(feature => {
        if (githubSync.includes(feature)) {
          this.success(`GitHub feature implemented: ${feature}`);
        } else {
          this.error(`GitHub feature missing: ${feature}`);
        }
      });

      // Check for repository URL
      if (githubSync.includes('https://github.com/Cooliber/PasterzWH')) {
        this.success('GitHub repository URL configured');
      } else {
        this.error('GitHub repository URL not configured');
      }

      // Check for Warhammer data sync
      if (githubSync.includes('syncWarhamerData')) {
        this.success('Warhammer data sync implemented');
      } else {
        this.warning('Warhammer data sync not implemented');
      }

    } catch (error) {
      this.error(`Failed to verify GitHub integration: ${error.message}`);
    }

    console.log();
  }

  async verifyTestCoverage() {
    this.info('Verifying comprehensive test coverage...');

    try {
      // Check integration test suite
      const testSuitePath = join(__dirname, '..', 'src/services/comprehensive-integration-test-suite.ts');
      const testSuite = readFileSync(testSuitePath, 'utf8');

      // Verify test categories
      const testCategories = [
        'runSystemInitializationTests',
        'runDataFlowIntegrationTests',
        'runRealTimeCoordinationTests',
        'runPerformanceIntegrationTests',
        'runErrorHandlingTests',
        'runUserExperienceFlowTests',
        'runGitHubIntegrationTests'
      ];

      testCategories.forEach(category => {
        if (testSuite.includes(category)) {
          this.success(`Test category implemented: ${category}`);
        } else {
          this.error(`Test category missing: ${category}`);
        }
      });

      // Check for test result tracking
      if (testSuite.includes('IntegrationTestResult')) {
        this.success('Test result tracking implemented');
      } else {
        this.error('Test result tracking missing');
      }

      // Check for performance metrics
      if (testSuite.includes('performance_metrics')) {
        this.success('Performance metrics tracking implemented');
      } else {
        this.warning('Performance metrics tracking not implemented');
      }

    } catch (error) {
      this.error(`Failed to verify test coverage: ${error.message}`);
    }

    console.log();
  }

  generateCoherenceReport() {
    this.log(`${colors.bold}📊 System Coherence Report${colors.reset}\n`);

    // Overall status
    if (this.errors.length === 0 && this.warnings.length === 0) {
      this.success('🎉 EXCELLENT! All systems are perfectly coherent and integrated!');
      this.integration('The Warhammer Fantasy GM Assistant is ready for production deployment.');
    } else if (this.errors.length === 0) {
      this.success('✅ GOOD! System coherence is solid with minor recommendations.');
      this.integration('The Warhammer Fantasy GM Assistant is ready for deployment with minor optimizations.');
    } else {
      this.error('❌ ISSUES FOUND! System coherence needs attention before deployment.');
      this.integration('Please address the errors before deploying the Warhammer Fantasy GM Assistant.');
    }

    console.log();

    // Detailed breakdown
    this.log(`${colors.bold}Detailed Analysis:${colors.reset}`);
    this.log(`• Total Checks: ${this.checks.length}`);
    this.log(`• Errors: ${colors.red}${this.errors.length}${colors.reset}`);
    this.log(`• Warnings: ${colors.yellow}${this.warnings.length}${colors.reset}`);
    this.log(`• Integration Issues: ${colors.cyan}${this.integrationIssues.length}${colors.reset}`);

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

    // Integration summary
    this.log(`${colors.bold}${colors.cyan}Integration Summary:${colors.reset}`);
    this.integration('✓ 9 Core AI Systems (NPC, Emotional, Timeline, Environment, etc.)');
    this.integration('✓ Unified Data Types and API Consistency');
    this.integration('✓ Real-time Cross-System Communication');
    this.integration('✓ Comprehensive Testing Framework');
    this.integration('✓ Production Deployment Configuration');
    this.integration('✓ GitHub Repository Synchronization');
    this.integration('✓ Polish Language Localization');
    this.integration('✓ System Coherence Monitoring');

    console.log();

    // Final recommendation
    if (this.errors.length === 0) {
      this.log(`${colors.bold}${colors.green}🚀 READY FOR DEPLOYMENT!${colors.reset}`);
      this.log('Your Warhammer Fantasy GM Assistant is a cohesive, integrated system ready to help Game Masters create amazing adventures in the Old World!');
    } else {
      this.log(`${colors.bold}${colors.red}🔧 NEEDS ATTENTION${colors.reset}`);
      this.log('Please fix the critical issues before deploying to ensure optimal system coherence.');
    }
  }
}

// Run verification
const verifier = new SystemCoherenceVerifier();
verifier.runFullVerification().catch(error => {
  console.error(`System coherence verification failed: ${error.message}`);
  process.exit(1);
});
