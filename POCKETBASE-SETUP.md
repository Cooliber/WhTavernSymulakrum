# Warhammer GM Assistant - PocketBase Setup Guide

This guide will help you set up PocketBase as the backend for the Warhammer GM Assistant application and deploy it to Netlify.

## Prerequisites

- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **pnpm** (recommended) or npm - [Install pnpm](https://pnpm.io/installation)
- **Git** - [Download here](https://git-scm.com/)
- **PocketBase** - [Download here](https://pocketbase.io/docs/)
- **Netlify Account** - [Sign up here](https://netlify.com/)
- **OpenRouter Account** - [Sign up here](https://openrouter.ai/)

## 1. PocketBase Setup

### 1.1 Download and Install PocketBase

1. Go to [PocketBase releases](https://github.com/pocketbase/pocketbase/releases)
2. Download the appropriate binary for your operating system
3. Extract the binary to a folder (e.g., `pocketbase/`)
4. Make it executable (Linux/Mac): `chmod +x pocketbase`

### 1.2 Initialize PocketBase

```bash
# Navigate to your PocketBase directory
cd pocketbase/

# Start PocketBase (creates initial admin account)
./pocketbase serve

# On Windows:
# pocketbase.exe serve
```

### 1.3 Access PocketBase Admin

1. Open your browser and go to `http://127.0.0.1:8090/_/`
2. Create an admin account when prompted
3. You'll be redirected to the admin dashboard

### 1.4 Import Database Schema

1. In the PocketBase admin dashboard, go to **Settings** > **Import collections**
2. Upload the `pocketbase-schema.json` file from the project root
3. Click **Review** and then **Import** to create all collections

Alternatively, you can create collections manually:

#### Collections to Create:

1. **users** (Auth collection)
   - `name` (Text, required)
   - `avatar` (File, optional, max 2MB)
   - `preferences` (JSON, required)
   - `subscription` (JSON, required)

2. **campaigns** (Base collection)
   - `user` (Relation to users, required)
   - `name` (Text, required, max 200)
   - `description` (Text, required, max 2000)
   - `settings` (JSON, required)
   - `tags` (JSON, optional)
   - `isActive` (Bool, default true)
   - `isPublic` (Bool, default false)

3. **generations** (Base collection)
   - `campaign` (Relation to campaigns, required)
   - `user` (Relation to users, required)
   - `type` (Select: adventure, npc, item, map, event, location, organization)
   - `title` (Text, required, max 200)
   - `prompt` (Text, required, max 2000)
   - `content` (JSON, required)
   - `metadata` (JSON, required)
   - `tags` (JSON, optional)
   - `isFavorite` (Bool, default false)
   - `isArchived` (Bool, default false)
   - `parentId` (Text, optional)

4. **conversations** (Base collection)
   - `campaign` (Relation to campaigns, required)
   - `user` (Relation to users, required)
   - `npcId` (Text, required)
   - `npcName` (Text, required)
   - `title` (Text, required)
   - `messages` (JSON, required)
   - `context` (JSON, required)
   - `isActive` (Bool, default true)
   - `isArchived` (Bool, default false)

5. **sessions** (Base collection)
   - `campaign` (Relation to campaigns, required)
   - `user` (Relation to users, required)
   - `title` (Text, required)
   - `description` (Text, optional)
   - `date` (Date, required)
   - `duration` (Number, optional)
   - `players` (JSON, optional)
   - `events` (JSON, optional)
   - `generationsUsed` (JSON, optional)
   - `conversationsUsed` (JSON, optional)
   - `notes` (Text, optional, max 5000)
   - `isCompleted` (Bool, default false)

6. **analytics** (Base collection)
   - `user` (Relation to users, optional)
   - `event` (Text, required)
   - `properties` (JSON, optional)
   - `timestamp` (Number, required)
   - `sessionId` (Text, required)

## 2. Frontend Setup

### 2.1 Install Dependencies

```bash
# Clone the repository
git clone <your-repo-url>
cd warhammer-gm-assistant

# Install dependencies
pnpm install
```

### 2.2 Environment Configuration

Create a `.env.local` file in the project root:

```env
# PocketBase Configuration
VITE_POCKETBASE_URL=http://127.0.0.1:8090

# OpenRouter AI API
VITE_OPENROUTER_API_KEY=sk-or-your-openrouter-api-key
```

### 2.3 Start Development Server

```bash
# Start the Vue.js development server
pnpm dev
```

The application will be available at `http://localhost:5173`

## 3. Production Deployment

### 3.1 PocketBase Hosting

For production, you'll need to host PocketBase. Options include:

1. **PocketHost** (Recommended) - [pockethost.io](https://pockethost.io/)
2. **Railway** - [railway.app](https://railway.app/)
3. **Fly.io** - [fly.io](https://fly.io/)
4. **DigitalOcean** - [digitalocean.com](https://digitalocean.com/)
5. **Self-hosted VPS**

#### Using PocketHost (Easiest):

1. Go to [PocketHost](https://pockethost.io/)
2. Create an account and new instance
3. Upload your `pocketbase-schema.json` to import collections
4. Note your instance URL (e.g., `https://your-instance.pockethost.io`)

### 3.2 Netlify Deployment

1. **Connect Repository:**
   - Go to [Netlify](https://netlify.com/)
   - Click "New site from Git"
   - Connect your GitHub repository

2. **Configure Build Settings:**
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Node version: `18`

3. **Set Environment Variables:**
   - Go to Site settings > Environment variables
   - Add:
     - `VITE_POCKETBASE_URL`: Your production PocketBase URL
     - `VITE_OPENROUTER_API_KEY`: Your OpenRouter API key

4. **Deploy:**
   - Click "Deploy site"
   - Your site will be available at a Netlify URL

### 3.3 Custom Domain (Optional)

1. In Netlify dashboard, go to Domain settings
2. Add your custom domain
3. Configure DNS records as instructed
4. Enable HTTPS (automatic with Netlify)

## 4. Testing the Setup

### 4.1 Create Test User

1. Go to your deployed application
2. Click "Sign up" and create a test account
3. Verify email authentication works

### 4.2 Test Core Features

1. **Create Campaign:** Test campaign creation and management
2. **Generate Content:** Test AI content generation with OpenRouter
3. **NPC Chat:** Test real-time NPC conversations
4. **Data Persistence:** Verify data is saved and retrieved correctly

### 4.3 Monitor Performance

1. Check Netlify analytics for site performance
2. Monitor PocketBase logs for any errors
3. Test on different devices and browsers

## 5. Maintenance

### 5.1 Regular Tasks

- **Backup PocketBase data** regularly
- **Update dependencies** monthly
- **Monitor API usage** (OpenRouter costs)
- **Review user feedback** and analytics

### 5.2 Scaling Considerations

- **PocketBase:** Consider upgrading hosting as user base grows
- **Netlify:** Monitor bandwidth usage
- **OpenRouter:** Set up usage alerts and budgets

## 6. Troubleshooting

### Common Issues:

1. **CORS Errors:** Ensure PocketBase URL is correct in environment variables
2. **Authentication Issues:** Check PocketBase auth settings
3. **Build Failures:** Verify all environment variables are set
4. **API Errors:** Check OpenRouter API key and usage limits

### Getting Help:

- **PocketBase:** [Documentation](https://pocketbase.io/docs/) and [Discord](https://discord.gg/pocketbase)
- **Netlify:** [Documentation](https://docs.netlify.com/) and [Support](https://netlify.com/support/)
- **Vue.js:** [Documentation](https://vuejs.org/) and [Discord](https://discord.com/invite/vue)

## 7. Next Steps

After successful setup:

1. **Customize the application** for your specific needs
2. **Add more AI models** or features
3. **Implement user feedback** and improvements
4. **Consider premium features** and monetization
5. **Build a community** around your application

This setup provides a solid foundation for a production-ready WFRP GM Assistant application with modern architecture and scalable infrastructure.
