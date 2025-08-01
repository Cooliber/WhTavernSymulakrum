# Warhammer Fantasy GM Assistant - Deployment Guide

## 🚀 Deployment Overview

This guide covers deploying the Warhammer Fantasy GM Assistant to Netlify with full AI capabilities, real-time features, and production-ready configuration.

## 📋 Prerequisites

### Required Services
- **Netlify Account**: For hosting and serverless functions
- **Supabase Account**: For database and real-time features
- **OpenRouter Account**: For AI generation capabilities

### Required Tools
- Node.js 18+ 
- npm or yarn
- Git

## 🔧 Environment Setup

### 1. Supabase Configuration

1. Create a new Supabase project
2. Set up the database schema using the provided SQL files
3. Configure Row Level Security (RLS) policies
4. Get your project URL and anonymous key

### 2. OpenRouter Configuration

1. Sign up for OpenRouter account
2. Add credits to your account
3. Generate an API key
4. Test API access

### 3. Environment Variables

Create the following environment variables in Netlify:

```bash
# Required - Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Required - OpenRouter Configuration  
VITE_OPENROUTER_API_KEY=your-openrouter-api-key

# Optional - Application Configuration
VITE_APP_ENV=production
VITE_APP_VERSION=1.0.0
VITE_BUILD_TIME=auto-generated
```

## 🏗️ Build Configuration

### Package.json Scripts

The project includes several build scripts for different environments:

```bash
# Development build
npm run build

# Production build (with full validation)
npm run build:production

# Staging build
npm run build:staging

# Preview build
npm run build:preview
```

### Netlify Configuration

The `netlify.toml` file includes:

- **Build Settings**: Optimized for Vue.js with Vite
- **Serverless Functions**: API endpoints for NPC, AI, and tavern services
- **Security Headers**: CSP, CORS, and security best practices
- **Performance Optimization**: Caching, compression, and CDN settings
- **Environment-specific Settings**: Production, staging, and preview configurations

## 🚀 Deployment Steps

### 1. Prepare Repository

```bash
# Clone the repository
git clone https://github.com/your-username/warhammer-gm-assistant.git
cd warhammer-gm-assistant

# Install dependencies
npm install

# Run health check
npm run health-check

# Run tests
npm run test:ci

# Build for production
npm run build:production
```

### 2. Deploy to Netlify

#### Option A: Git Integration (Recommended)

1. Push your code to GitHub/GitLab
2. Connect repository to Netlify
3. Configure build settings:
   - **Build command**: `npm run build:production`
   - **Publish directory**: `dist`
   - **Functions directory**: `netlify/functions`
4. Set environment variables in Netlify dashboard
5. Deploy

#### Option B: Manual Deploy

```bash
# Build the project
npm run build:production

# Deploy using Netlify CLI
npx netlify deploy --prod --dir=dist
```

### 3. Post-Deployment Verification

1. **Health Check**: Visit `/api/health` endpoint
2. **Service Status**: Check all external service connections
3. **Feature Testing**: Test AI generation, NPC creation, timeline events
4. **Performance**: Verify loading times and responsiveness
5. **Security**: Confirm CSP headers and HTTPS

## 🔍 Monitoring & Maintenance

### Health Monitoring

The application includes comprehensive health monitoring:

- **Service Health**: API, database, external services
- **Performance Metrics**: Response times, error rates, uptime
- **Feature Status**: AI generation, real-time sync, offline mode
- **Security Status**: CSP compliance, authentication

### Logging & Analytics

- **Error Reporting**: Automatic error tracking and reporting
- **Performance Analytics**: User interaction and performance metrics
- **Usage Statistics**: Feature usage and user engagement

### Backup & Recovery

- **Database Backups**: Automated Supabase backups
- **Configuration Backup**: Environment variables and settings
- **Code Versioning**: Git-based version control

## 🛠️ Troubleshooting

### Common Issues

#### Build Failures
```bash
# Check for TypeScript errors
npm run type-check

# Check for linting issues
npm run lint:check

# Run health check
npm run health-check
```

#### Environment Variable Issues
```bash
# Verify all required variables are set
npm run health-check

# Check Netlify environment variables
netlify env:list
```

#### API Connection Issues
```bash
# Test Supabase connection
curl -H "apikey: YOUR_ANON_KEY" https://your-project.supabase.co/rest/v1/

# Test OpenRouter connection
curl -H "Authorization: Bearer YOUR_API_KEY" https://openrouter.ai/api/v1/models
```

### Performance Optimization

#### Bundle Size Optimization
- Code splitting is enabled by default
- Lazy loading for non-critical components
- Tree shaking for unused code elimination

#### Caching Strategy
- Static assets: 1 year cache
- API responses: No cache
- HTML files: No cache (for updates)

#### CDN Configuration
- Netlify CDN is automatically configured
- Global edge locations for fast delivery
- Automatic image optimization

## 🔒 Security Considerations

### Content Security Policy
The application includes a strict CSP that allows:
- Self-hosted scripts and styles
- Google Fonts
- Supabase and OpenRouter APIs
- Data URLs for images

### API Security
- All API endpoints use proper authentication
- Rate limiting is enabled in production
- Input validation and sanitization
- CORS configuration for allowed origins

### Data Protection
- All sensitive data is encrypted
- Environment variables are secure
- No API keys in client-side code
- Proper session management

## 📊 Performance Benchmarks

### Target Metrics
- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Time to Interactive**: < 3.5s
- **Cumulative Layout Shift**: < 0.1

### Optimization Features
- **Code Splitting**: Automatic route-based splitting
- **Lazy Loading**: Components and images
- **Compression**: Gzip/Brotli compression
- **Caching**: Aggressive caching strategy
- **CDN**: Global content delivery

## 🆘 Support & Maintenance

### Regular Maintenance Tasks
1. **Weekly**: Check health dashboard and error logs
2. **Monthly**: Review performance metrics and optimization opportunities
3. **Quarterly**: Update dependencies and security patches
4. **Annually**: Review and update security policies

### Support Channels
- **Documentation**: This deployment guide and inline documentation
- **Health Dashboard**: Real-time system status and metrics
- **Error Monitoring**: Automatic error detection and reporting
- **Performance Monitoring**: Continuous performance tracking

### Scaling Considerations
- **Serverless Functions**: Automatically scale with demand
- **Database**: Supabase handles scaling automatically
- **CDN**: Global distribution for performance
- **Monitoring**: Real-time metrics for capacity planning

## 🎯 Success Criteria

Your deployment is successful when:

✅ All health checks pass  
✅ All external services are connected  
✅ AI generation is working  
✅ Real-time features are functional  
✅ Performance metrics meet targets  
✅ Security headers are properly configured  
✅ Error monitoring is active  
✅ User authentication is working  

## 📞 Getting Help

If you encounter issues during deployment:

1. **Check Health Dashboard**: Review system status and recommendations
2. **Run Health Check**: Use `npm run health-check` for diagnostics
3. **Review Logs**: Check Netlify function logs and browser console
4. **Verify Configuration**: Ensure all environment variables are correct
5. **Test Services**: Verify Supabase and OpenRouter connectivity

---

**Congratulations!** 🎉 Your Warhammer Fantasy GM Assistant is now deployed and ready to help Game Masters create amazing adventures in the Old World!
