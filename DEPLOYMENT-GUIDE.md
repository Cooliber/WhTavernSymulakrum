# Warhammer Fantasy GM Assistant - Deployment Guide

## Pre-Deployment Checklist

### 1. Environment Variables Setup

#### Required Environment Variables for Netlify:
```bash
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# OpenRouter API Configuration
VITE_OPENROUTER_API_KEY=your-openrouter-api-key

# Application Configuration
VITE_APP_TITLE="Warhammer Fantasy GM Assistant"
VITE_APP_DESCRIPTION="Asystent Mistrza Gry dla Warhammer Fantasy"
```

#### How to Set Environment Variables in Netlify:
1. Go to your Netlify site dashboard
2. Navigate to **Site settings** → **Environment variables**
3. Add each variable with its corresponding value
4. Ensure all variables start with `VITE_` prefix for Vite to include them in the build

### 2. Supabase Database Setup

#### Database Schema Deployment:
1. **Connect to your Supabase project**
2. **Run the complete schema** from `supabase-schema.sql`
3. **Verify all tables are created**:
   - Core tables (users, campaigns, generations, etc.)
   - Tavern tables (tavern_sessions, tavern_npcs, tavern_conversations)
   - WFRP Lore tables (wfrp_careers, wfrp_creatures, wfrp_spells, etc.)

#### Row Level Security (RLS) Verification:
- Ensure all tables have RLS enabled
- Verify policies are correctly applied
- Test authentication flows

#### Data Import (Optional):
- WFRP lore data will be imported automatically on first use
- Alternatively, pre-import using the data importer service

### 3. Build Configuration

#### Package Dependencies:
```bash
# Install all dependencies
npm install

# Verify no security vulnerabilities
npm audit

# Update dependencies if needed
npm update
```

#### Build Test:
```bash
# Test production build locally
npm run build

# Preview production build
npm run preview

# Verify all features work correctly
```

### 4. Feature Testing Checklist

#### Core Functionality:
- [ ] User authentication (sign up, sign in, sign out)
- [ ] Dashboard loads correctly
- [ ] Generator creates content using OpenRouter API
- [ ] Polish language translations display correctly

#### Tavern System:
- [ ] Tavern session creation and management
- [ ] NPC generation and management
- [ ] Autonomous conversations between NPCs
- [ ] Real-time updates via Supabase
- [ ] Polish language in all tavern interactions

#### WFRP Lore Integration:
- [ ] Lore data imports correctly from JSON files
- [ ] Search and filtering works for all data types
- [ ] NPCs use authentic WFRP careers and backgrounds
- [ ] Conversations reference actual lore elements

#### Performance:
- [ ] Initial page load under 3 seconds
- [ ] Smooth real-time updates
- [ ] No memory leaks in long-running sessions
- [ ] Mobile responsiveness

### 5. Deployment Steps

#### Step 1: Prepare Repository
```bash
# Ensure all changes are committed
git add .
git commit -m "Prepare for production deployment"
git push origin main
```

#### Step 2: Netlify Deployment
1. **Connect Repository**:
   - Link your GitHub repository to Netlify
   - Set build command: `npm run build`
   - Set publish directory: `dist`

2. **Configure Environment Variables**:
   - Add all required environment variables
   - Verify they're correctly set

3. **Deploy**:
   - Trigger initial deployment
   - Monitor build logs for any errors

#### Step 3: Post-Deployment Verification
1. **Test Core Features**:
   - Authentication flow
   - Content generation
   - Tavern functionality

2. **Performance Check**:
   - Run Lighthouse audit
   - Verify Core Web Vitals
   - Test on mobile devices

3. **Error Monitoring**:
   - Check browser console for errors
   - Verify all API calls work correctly
   - Test real-time functionality

### 6. Production Configuration

#### Security Headers:
The `netlify.toml` file includes security headers:
- X-Frame-Options: DENY
- X-XSS-Protection: 1; mode=block
- X-Content-Type-Options: nosniff
- Content Security Policy for API access

#### Caching Strategy:
- Static assets cached for 1 year
- Fonts cached for 1 year
- HTML files not cached (for SPA routing)

#### SPA Routing:
- All routes redirect to `/index.html`
- Vue Router handles client-side routing

### 7. Monitoring and Maintenance

#### Performance Monitoring:
- Set up Netlify Analytics
- Monitor Core Web Vitals
- Track user engagement metrics

#### Error Tracking:
- Monitor Supabase logs for database errors
- Check OpenRouter API usage and limits
- Set up alerts for critical failures

#### Regular Maintenance:
- Update dependencies monthly
- Monitor security vulnerabilities
- Backup Supabase data regularly

### 8. Troubleshooting Common Issues

#### Build Failures:
- **Node.js version mismatch**: Ensure Node 18+ is used
- **Missing environment variables**: Verify all VITE_ variables are set
- **Dependency conflicts**: Clear node_modules and reinstall

#### Runtime Errors:
- **Supabase connection issues**: Check URL and API keys
- **OpenRouter API failures**: Verify API key and usage limits
- **Real-time not working**: Check Supabase RLS policies

#### Performance Issues:
- **Slow initial load**: Optimize bundle size, enable compression
- **Memory leaks**: Check for unsubscribed event listeners
- **Database queries**: Optimize with proper indexes

### 9. Scaling Considerations

#### Database Optimization:
- Monitor query performance
- Add indexes for frequently searched fields
- Consider read replicas for heavy usage

#### API Rate Limits:
- Implement request queuing for OpenRouter
- Add retry logic with exponential backoff
- Monitor usage patterns

#### Real-time Connections:
- Monitor Supabase real-time usage
- Implement connection pooling if needed
- Handle connection drops gracefully

### 10. Success Metrics

#### Technical Metrics:
- Page load time < 3 seconds
- Time to Interactive < 5 seconds
- Zero critical accessibility issues
- 95%+ uptime

#### User Experience Metrics:
- Successful authentication rate > 98%
- Content generation success rate > 95%
- Real-time message delivery < 1 second
- User session duration > 10 minutes

## Final Deployment Command

```bash
# Final deployment to Netlify
git add .
git commit -m "Production ready: Complete Warhammer Fantasy GM Assistant"
git push origin main

# Netlify will automatically deploy from the main branch
```

Your Warhammer Fantasy GM Assistant is now ready for production deployment! 🎲⚔️
