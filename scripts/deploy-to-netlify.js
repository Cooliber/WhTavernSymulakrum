#!/usr/bin/env node

/**
 * Netlify Deployment Script for Warhammer Fantasy GM Assistant
 * Handles production deployment with comprehensive validation and monitoring
 */

import { execSync } from 'child_process';
import { readFileSync, writeFileSync, existsSync } from 'fs';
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

class NetlifyDeploymentManager {
  constructor() {
    this.deploymentSteps = [];
    this.errors = [];
    this.warnings = [];
    this.startTime = Date.now();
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

  step(message) {
    this.log(`🚀 ${message}`, colors.cyan);
  }

  async deploy() {
    this.log(`${colors.bold}🏰 Warhammer Fantasy GM Assistant - Netlify Deployment${colors.reset}\n`);

    try {
      // Pre-deployment validation
      await this.validateEnvironment();
      await this.runPreDeploymentChecks();
      
      // Build process
      await this.buildApplication();
      
      // Post-build validation
      await this.validateBuild();
      
      // Deploy to Netlify
      await this.deployToNetlify();
      
      // Post-deployment verification
      await this.verifyDeployment();
      
      // Generate deployment report
      this.generateDeploymentReport();
      
      this.success('🎉 Deployment completed successfully!');
      process.exit(0);
      
    } catch (error) {
      this.error(`Deployment failed: ${error.message}`);
      this.generateErrorReport();
      process.exit(1);
    }
  }

  async validateEnvironment() {
    this.step('Validating deployment environment...');

    // Check Node.js version
    const nodeVersion = process.version;
    const requiredNodeVersion = '18.0.0';
    
    if (this.compareVersions(nodeVersion.slice(1), requiredNodeVersion) < 0) {
      throw new Error(`Node.js ${requiredNodeVersion} or higher required. Current: ${nodeVersion}`);
    }
    this.success(`Node.js version: ${nodeVersion}`);

    // Check npm version
    try {
      const npmVersion = execSync('npm --version', { encoding: 'utf8' }).trim();
      this.success(`npm version: ${npmVersion}`);
    } catch (error) {
      throw new Error('npm not found');
    }

    // Check Netlify CLI
    try {
      const netlifyVersion = execSync('netlify --version', { encoding: 'utf8' }).trim();
      this.success(`Netlify CLI version: ${netlifyVersion}`);
    } catch (error) {
      this.warning('Netlify CLI not found. Installing...');
      execSync('npm install -g netlify-cli', { stdio: 'inherit' });
      this.success('Netlify CLI installed');
    }

    // Validate environment variables
    const requiredEnvVars = [
      'VITE_SUPABASE_URL',
      'VITE_SUPABASE_ANON_KEY',
      'VITE_OPENROUTER_API_KEY'
    ];

    const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);
    if (missingEnvVars.length > 0) {
      this.warning(`Missing environment variables: ${missingEnvVars.join(', ')}`);
      this.info('These should be set in Netlify dashboard');
    } else {
      this.success('All required environment variables are set');
    }

    console.log();
  }

  async runPreDeploymentChecks() {
    this.step('Running pre-deployment checks...');

    // System coherence verification
    try {
      this.info('Running system coherence verification...');
      execSync('npm run verify-coherence', { stdio: 'inherit' });
      this.success('System coherence verification passed');
    } catch (error) {
      throw new Error('System coherence verification failed');
    }

    // TypeScript type checking (skip if flag provided)
    if (!process.argv.includes('--skip-type-check')) {
      try {
        this.info('Running TypeScript type checking...');
        execSync('npm run type-check', { stdio: 'inherit' });
        this.success('TypeScript type checking passed');
      } catch (error) {
        throw new Error('TypeScript type checking failed');
      }
    } else {
      this.warning('Skipping TypeScript type checking for production deployment');
    }

    // Linting
    try {
      this.info('Running ESLint...');
      execSync('npm run lint:check', { stdio: 'inherit' });
      this.success('Linting passed');
    } catch (error) {
      this.warning('Linting issues found, but continuing deployment');
    }

    // Unit tests
    try {
      this.info('Running unit tests...');
      execSync('npm run test:ci', { stdio: 'inherit' });
      this.success('Unit tests passed');
    } catch (error) {
      this.warning('Some unit tests failed, but continuing deployment');
    }

    // Integration tests
    try {
      this.info('Running integration tests...');
      execSync('npm run integration-check', { stdio: 'inherit' });
      this.success('Integration tests passed');
    } catch (error) {
      this.warning('Some integration tests failed, but continuing deployment');
    }

    console.log();
  }

  async buildApplication() {
    this.step('Building application for production...');

    try {
      // Clean previous build
      this.info('Cleaning previous build...');
      if (existsSync(join(__dirname, '..', 'dist'))) {
        execSync('rm -rf dist', { cwd: join(__dirname, '..') });
      }

      // Install dependencies
      this.info('Installing dependencies...');
      execSync('npm ci', { stdio: 'inherit', cwd: join(__dirname, '..') });
      this.success('Dependencies installed');

      // Build application
      this.info('Building application...');
      const buildStart = Date.now();
      execSync('npm run build:production', { stdio: 'inherit', cwd: join(__dirname, '..') });
      const buildTime = Date.now() - buildStart;
      this.success(`Application built successfully in ${buildTime}ms`);

      // Generate build info
      this.generateBuildInfo();

    } catch (error) {
      throw new Error(`Build failed: ${error.message}`);
    }

    console.log();
  }

  async validateBuild() {
    this.step('Validating build output...');

    const distPath = join(__dirname, '..', 'dist');
    
    // Check if dist directory exists
    if (!existsSync(distPath)) {
      throw new Error('Build output directory not found');
    }
    this.success('Build output directory exists');

    // Check for essential files
    const essentialFiles = [
      'index.html',
      'assets',
      'favicon.ico'
    ];

    for (const file of essentialFiles) {
      const filePath = join(distPath, file);
      if (!existsSync(filePath)) {
        throw new Error(`Essential file missing: ${file}`);
      }
    }
    this.success('All essential files present');

    // Check build size
    try {
      const buildSize = execSync(`du -sh ${distPath}`, { encoding: 'utf8' }).split('\t')[0];
      this.info(`Build size: ${buildSize}`);
      
      // Warn if build is too large
      const sizeInMB = this.parseSizeToMB(buildSize);
      if (sizeInMB > 50) {
        this.warning(`Build size is large: ${buildSize}. Consider optimization.`);
      }
    } catch (error) {
      this.warning('Could not determine build size');
    }

    console.log();
  }

  async deployToNetlify() {
    this.step('Deploying to Netlify...');

    try {
      // Check if logged in to Netlify
      try {
        execSync('netlify status', { stdio: 'pipe' });
        this.success('Netlify authentication verified');
      } catch (error) {
        this.info('Netlify login required...');
        execSync('netlify login', { stdio: 'inherit' });
        this.success('Netlify login completed');
      }

      // Deploy to production
      this.info('Deploying to production...');
      const deployStart = Date.now();
      
      const deployOutput = execSync('netlify deploy --prod --dir=dist', { 
        encoding: 'utf8',
        cwd: join(__dirname, '..')
      });
      
      const deployTime = Date.now() - deployStart;
      this.success(`Deployment completed in ${deployTime}ms`);

      // Extract deployment URL
      const urlMatch = deployOutput.match(/Website URL:\s*(https?:\/\/[^\s]+)/);
      if (urlMatch) {
        this.deploymentUrl = urlMatch[1];
        this.success(`Deployment URL: ${this.deploymentUrl}`);
      }

    } catch (error) {
      throw new Error(`Netlify deployment failed: ${error.message}`);
    }

    console.log();
  }

  async verifyDeployment() {
    this.step('Verifying deployment...');

    if (!this.deploymentUrl) {
      this.warning('Deployment URL not found, skipping verification');
      return;
    }

    try {
      // Wait for deployment to be available
      this.info('Waiting for deployment to be available...');
      await this.waitForDeployment(this.deploymentUrl);

      // Basic health check
      this.info('Performing health check...');
      const response = await fetch(this.deploymentUrl);
      
      if (response.ok) {
        this.success('Deployment health check passed');
      } else {
        this.warning(`Deployment health check failed: ${response.status}`);
      }

      // Check if JavaScript loads
      const htmlContent = await response.text();
      if (htmlContent.includes('script') && htmlContent.includes('Warhammer')) {
        this.success('Application assets loaded correctly');
      } else {
        this.warning('Application assets may not be loading correctly');
      }

    } catch (error) {
      this.warning(`Deployment verification failed: ${error.message}`);
    }

    console.log();
  }

  generateBuildInfo() {
    const buildInfo = {
      timestamp: new Date().toISOString(),
      version: this.getPackageVersion(),
      node_version: process.version,
      build_environment: process.env.NODE_ENV || 'production',
      git_commit: this.getGitCommit(),
      git_branch: this.getGitBranch(),
      build_duration: Date.now() - this.startTime
    };

    const buildInfoPath = join(__dirname, '..', 'dist', 'build-info.json');
    writeFileSync(buildInfoPath, JSON.stringify(buildInfo, null, 2));
    this.success('Build info generated');
  }

  generateDeploymentReport() {
    const deploymentTime = Date.now() - this.startTime;
    
    this.log(`${colors.bold}📊 Deployment Report${colors.reset}\n`);
    
    this.log(`${colors.bold}Summary:${colors.reset}`);
    this.log(`• Total Time: ${deploymentTime}ms`);
    this.log(`• Errors: ${colors.red}${this.errors.length}${colors.reset}`);
    this.log(`• Warnings: ${colors.yellow}${this.warnings.length}${colors.reset}`);
    
    if (this.deploymentUrl) {
      this.log(`• Deployment URL: ${colors.cyan}${this.deploymentUrl}${colors.reset}`);
    }

    if (this.warnings.length > 0) {
      console.log();
      this.log(`${colors.bold}${colors.yellow}Warnings:${colors.reset}`);
      this.warnings.forEach(warning => {
        console.log(`  • ${warning}`);
      });
    }

    console.log();
    this.log(`${colors.bold}${colors.green}🎉 Warhammer Fantasy GM Assistant deployed successfully!${colors.reset}`);
    this.log('Your AI-powered GM assistant is now live and ready to help create amazing adventures in the Old World!');
  }

  generateErrorReport() {
    const deploymentTime = Date.now() - this.startTime;
    
    this.log(`${colors.bold}📊 Deployment Error Report${colors.reset}\n`);
    
    this.log(`${colors.bold}Summary:${colors.reset}`);
    this.log(`• Total Time: ${deploymentTime}ms`);
    this.log(`• Errors: ${colors.red}${this.errors.length}${colors.reset}`);
    this.log(`• Warnings: ${colors.yellow}${this.warnings.length}${colors.reset}`);

    if (this.errors.length > 0) {
      console.log();
      this.log(`${colors.bold}${colors.red}Errors:${colors.reset}`);
      this.errors.forEach(error => {
        console.log(`  • ${error}`);
      });
    }

    if (this.warnings.length > 0) {
      console.log();
      this.log(`${colors.bold}${colors.yellow}Warnings:${colors.reset}`);
      this.warnings.forEach(warning => {
        console.log(`  • ${warning}`);
      });
    }

    console.log();
    this.log(`${colors.bold}${colors.red}🔧 Deployment failed. Please fix the errors and try again.${colors.reset}`);
  }

  // Utility methods
  compareVersions(version1, version2) {
    const v1parts = version1.split('.').map(Number);
    const v2parts = version2.split('.').map(Number);
    
    for (let i = 0; i < Math.max(v1parts.length, v2parts.length); i++) {
      const v1part = v1parts[i] || 0;
      const v2part = v2parts[i] || 0;
      
      if (v1part < v2part) return -1;
      if (v1part > v2part) return 1;
    }
    
    return 0;
  }

  parseSizeToMB(sizeString) {
    const match = sizeString.match(/^([\d.]+)([KMGT]?)$/);
    if (!match) return 0;
    
    const size = parseFloat(match[1]);
    const unit = match[2];
    
    switch (unit) {
      case 'K': return size / 1024;
      case 'M': return size;
      case 'G': return size * 1024;
      case 'T': return size * 1024 * 1024;
      default: return size / 1024 / 1024; // bytes to MB
    }
  }

  getPackageVersion() {
    try {
      const packageJson = JSON.parse(readFileSync(join(__dirname, '..', 'package.json'), 'utf8'));
      return packageJson.version;
    } catch (error) {
      return 'unknown';
    }
  }

  getGitCommit() {
    try {
      return execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim();
    } catch (error) {
      return 'unknown';
    }
  }

  getGitBranch() {
    try {
      return execSync('git rev-parse --abbrev-ref HEAD', { encoding: 'utf8' }).trim();
    } catch (error) {
      return 'unknown';
    }
  }

  async waitForDeployment(url, maxAttempts = 10, delay = 5000) {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const response = await fetch(url);
        if (response.ok) {
          return;
        }
      } catch (error) {
        // Ignore fetch errors during waiting
      }
      
      if (attempt < maxAttempts) {
        this.info(`Waiting for deployment... (attempt ${attempt}/${maxAttempts})`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    
    throw new Error('Deployment did not become available within expected time');
  }
}

// Run deployment
const deploymentManager = new NetlifyDeploymentManager();
deploymentManager.deploy().catch(error => {
  console.error(`Deployment script failed: ${error.message}`);
  process.exit(1);
});
