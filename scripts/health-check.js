#!/usr/bin/env node

/**
 * Health Check Script for Warhammer Fantasy GM Assistant
 * Validates deployment configuration and service availability
 */

import { readFileSync } from 'fs';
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
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

class HealthChecker {
  constructor() {
    this.checks = [];
    this.errors = [];
    this.warnings = [];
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

  async runAllChecks() {
    this.log(`${colors.bold}🏥 Warhammer Fantasy GM Assistant - Health Check${colors.reset}\n`);

    // Check package.json
    await this.checkPackageJson();
    
    // Check environment variables
    await this.checkEnvironmentVariables();
    
    // Check Netlify configuration
    await this.checkNetlifyConfig();
    
    // Check build files
    await this.checkBuildFiles();
    
    // Check external services
    await this.checkExternalServices();
    
    // Summary
    this.printSummary();
    
    // Exit with appropriate code
    process.exit(this.errors.length > 0 ? 1 : 0);
  }

  async checkPackageJson() {
    this.info('Checking package.json...');
    
    try {
      const packagePath = join(__dirname, '..', 'package.json');
      const packageJson = JSON.parse(readFileSync(packagePath, 'utf8'));
      
      // Check required fields
      if (packageJson.name) {
        this.success(`Package name: ${packageJson.name}`);
      } else {
        this.error('Package name is missing');
      }
      
      if (packageJson.version) {
        this.success(`Version: ${packageJson.version}`);
      } else {
        this.error('Package version is missing');
      }
      
      // Check required scripts
      const requiredScripts = ['build', 'dev', 'preview'];
      requiredScripts.forEach(script => {
        if (packageJson.scripts && packageJson.scripts[script]) {
          this.success(`Script '${script}' is defined`);
        } else {
          this.error(`Required script '${script}' is missing`);
        }
      });
      
      // Check dependencies
      const requiredDeps = ['vue', '@supabase/supabase-js'];
      requiredDeps.forEach(dep => {
        if (packageJson.dependencies && packageJson.dependencies[dep]) {
          this.success(`Dependency '${dep}' is installed`);
        } else {
          this.error(`Required dependency '${dep}' is missing`);
        }
      });
      
    } catch (error) {
      this.error(`Failed to read package.json: ${error.message}`);
    }
    
    console.log();
  }

  async checkEnvironmentVariables() {
    this.info('Checking environment variables...');
    
    const requiredEnvVars = [
      { name: 'VITE_SUPABASE_URL', description: 'Supabase project URL' },
      { name: 'VITE_SUPABASE_ANON_KEY', description: 'Supabase anonymous key' },
      { name: 'VITE_OPENROUTER_API_KEY', description: 'OpenRouter API key' }
    ];
    
    const optionalEnvVars = [
      { name: 'VITE_APP_ENV', description: 'Application environment' },
      { name: 'VITE_APP_VERSION', description: 'Application version' },
      { name: 'VITE_BUILD_TIME', description: 'Build timestamp' }
    ];
    
    // Check required variables
    requiredEnvVars.forEach(envVar => {
      if (process.env[envVar.name]) {
        this.success(`${envVar.name} is set (${envVar.description})`);
      } else {
        this.error(`${envVar.name} is missing (${envVar.description})`);
      }
    });
    
    // Check optional variables
    optionalEnvVars.forEach(envVar => {
      if (process.env[envVar.name]) {
        this.success(`${envVar.name} is set (${envVar.description})`);
      } else {
        this.warning(`${envVar.name} is not set (${envVar.description})`);
      }
    });
    
    console.log();
  }

  async checkNetlifyConfig() {
    this.info('Checking Netlify configuration...');
    
    try {
      const netlifyConfigPath = join(__dirname, '..', 'netlify.toml');
      const netlifyConfig = readFileSync(netlifyConfigPath, 'utf8');
      
      // Check for required sections
      const requiredSections = [
        '[build]',
        '[[redirects]]',
        '[[headers]]'
      ];
      
      requiredSections.forEach(section => {
        if (netlifyConfig.includes(section)) {
          this.success(`Netlify config contains ${section} section`);
        } else {
          this.error(`Netlify config missing ${section} section`);
        }
      });
      
      // Check for specific configurations
      if (netlifyConfig.includes('publish = "dist"')) {
        this.success('Publish directory is correctly set to "dist"');
      } else {
        this.error('Publish directory is not set to "dist"');
      }
      
      if (netlifyConfig.includes('command = "npm run build"')) {
        this.success('Build command is correctly set');
      } else {
        this.warning('Build command may not be correctly set');
      }
      
      // Check for security headers
      if (netlifyConfig.includes('Content-Security-Policy')) {
        this.success('Content Security Policy is configured');
      } else {
        this.warning('Content Security Policy is not configured');
      }
      
    } catch (error) {
      this.error(`Failed to read netlify.toml: ${error.message}`);
    }
    
    console.log();
  }

  async checkBuildFiles() {
    this.info('Checking build configuration...');
    
    try {
      // Check for Vite config
      const viteConfigPath = join(__dirname, '..', 'vite.config.ts');
      try {
        readFileSync(viteConfigPath, 'utf8');
        this.success('Vite configuration file exists');
      } catch {
        this.error('Vite configuration file is missing');
      }
      
      // Check for TypeScript config
      const tsConfigPath = join(__dirname, '..', 'tsconfig.json');
      try {
        readFileSync(tsConfigPath, 'utf8');
        this.success('TypeScript configuration file exists');
      } catch {
        this.warning('TypeScript configuration file is missing');
      }
      
      // Check for Tailwind config
      const tailwindConfigPath = join(__dirname, '..', 'tailwind.config.js');
      try {
        readFileSync(tailwindConfigPath, 'utf8');
        this.success('Tailwind CSS configuration file exists');
      } catch {
        this.warning('Tailwind CSS configuration file is missing');
      }
      
    } catch (error) {
      this.error(`Failed to check build files: ${error.message}`);
    }
    
    console.log();
  }

  async checkExternalServices() {
    this.info('Checking external service connectivity...');
    
    // Check Supabase
    if (process.env.VITE_SUPABASE_URL) {
      try {
        const response = await fetch(`${process.env.VITE_SUPABASE_URL}/rest/v1/`, {
          method: 'GET',
          headers: {
            'apikey': process.env.VITE_SUPABASE_ANON_KEY || ''
          }
        });
        
        if (response.ok) {
          this.success('Supabase is accessible');
        } else {
          this.error(`Supabase returned status ${response.status}`);
        }
      } catch (error) {
        this.error(`Failed to connect to Supabase: ${error.message}`);
      }
    } else {
      this.warning('Skipping Supabase check - URL not configured');
    }
    
    // Check OpenRouter
    if (process.env.VITE_OPENROUTER_API_KEY) {
      try {
        const response = await fetch('https://openrouter.ai/api/v1/models', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${process.env.VITE_OPENROUTER_API_KEY}`
          }
        });
        
        if (response.ok) {
          this.success('OpenRouter API is accessible');
        } else {
          this.error(`OpenRouter API returned status ${response.status}`);
        }
      } catch (error) {
        this.error(`Failed to connect to OpenRouter API: ${error.message}`);
      }
    } else {
      this.warning('Skipping OpenRouter check - API key not configured');
    }
    
    console.log();
  }

  printSummary() {
    this.log(`${colors.bold}📊 Health Check Summary${colors.reset}\n`);
    
    if (this.errors.length === 0 && this.warnings.length === 0) {
      this.success('All checks passed! 🎉');
      this.info('Your Warhammer Fantasy GM Assistant is ready for deployment.');
    } else {
      if (this.errors.length > 0) {
        this.error(`Found ${this.errors.length} error(s):`);
        this.errors.forEach(error => {
          console.log(`  • ${error}`);
        });
        console.log();
      }
      
      if (this.warnings.length > 0) {
        this.warning(`Found ${this.warnings.length} warning(s):`);
        this.warnings.forEach(warning => {
          console.log(`  • ${warning}`);
        });
        console.log();
      }
      
      if (this.errors.length > 0) {
        this.error('Please fix the errors before deploying.');
      } else {
        this.warning('Consider addressing the warnings for optimal deployment.');
      }
    }
  }
}

// Run health check
const healthChecker = new HealthChecker();
healthChecker.runAllChecks().catch(error => {
  console.error(`Health check failed: ${error.message}`);
  process.exit(1);
});
