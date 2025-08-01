# Warhammer Fantasy GM Assistant

A comprehensive AI-powered assistant for Warhammer Fantasy Roleplay Game Masters, featuring intelligent NPC generation, dynamic tavern environments, and immersive storytelling tools.

## 🎯 System Coherence & Integration

This application represents a **fully integrated AI ecosystem** where all 9 core systems work together seamlessly:

- **🧙‍♂️ Enhanced NPC Generator** - AI-powered character creation with WFRP-specific traits
- **💭 Advanced Emotional System** - Sophisticated emotional states and contagion mechanics  
- **⏰ Autonomous Timeline Engine** - Dynamic event generation and narrative progression
- **👥 NPC Management System** - Comprehensive character lifecycle management
- **🎭 Timeline System Integration** - Event-driven narratives with conflict escalation
- **🧠 Advanced Emotional State Engine** - Complex emotional processing with memory
- **🏰 Real-time Tavern Environment** - Living, breathing tavern simulation
- **🧪 Testing & Quality Assurance** - Comprehensive testing framework
- **🚀 Production Deployment** - Netlify-ready with monitoring and security

### System Integration Features

✅ **Unified Data Layer** - Consistent data structures across all services  
✅ **Real-time Synchronization** - Cross-system event propagation  
✅ **Performance Optimization** - Resource coordination and caching  
✅ **Error Recovery** - Graceful degradation and fault tolerance  
✅ **GitHub Integration** - Sync with [Cooliber/PasterzWH](https://github.com/Cooliber/PasterzWH)  
✅ **Polish Localization** - Complete translation coverage  
✅ **Production Monitoring** - Health checks and performance metrics

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                 System Integration Manager                   │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │ NPC System  │  │ Emotional   │  │ Timeline    │         │
│  │             │◄─┤ System      │◄─┤ Engine      │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
│         │                 │                 │              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │ Environment │  │ Master AI   │  │ Testing     │         │
│  │ Manager     │◄─┤ Orchestrator│◄─┤ Framework   │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
└─────────────────────────────────────────────────────────────┘
                              │
                    ┌─────────────────┐
                    │ Unified API     │
                    │ Client          │
                    └─────────────────┘
                              │
                    ┌─────────────────┐
                    │ GitHub Sync     │
                    │ Service         │
                    └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- OpenRouter API key
- Netlify account (for deployment)

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/warhammer-gm-assistant.git
cd warhammer-gm-assistant

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your API keys

# Run system coherence verification
npm run verify-coherence

# Start development server
npm run dev
```

### Environment Variables

```bash
# Required - Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Required - OpenRouter Configuration  
VITE_OPENROUTER_API_KEY=your-openrouter-api-key

# Optional - Application Configuration
VITE_APP_ENV=development
VITE_APP_VERSION=1.0.0
```

## 🧪 Testing & Quality Assurance

The application includes comprehensive testing at multiple levels:

```bash
# Run all tests
npm run test

# Run integration tests
npm run test:ci

# Run system coherence verification
npm run verify-coherence

# Run health check
npm run health-check

# Run performance benchmarks
npm run test:coverage
```

### Test Coverage

- **Unit Tests**: Individual component functionality
- **Integration Tests**: Cross-system communication
- **End-to-End Tests**: Complete user workflows
- **Performance Tests**: Load and stress testing
- **Coherence Tests**: System integration validation

## 🌐 Deployment

### Netlify Deployment

```bash
# Build for production
npm run build:production

# Deploy to Netlify
npm run deploy

# Or use Netlify CLI
netlify deploy --prod --dir=dist
```

### Environment Setup

1. **Supabase**: Set up database and authentication
2. **OpenRouter**: Configure AI API access
3. **Netlify**: Set environment variables and deploy
4. **GitHub**: Optional sync with repository

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions.

## 🎮 Features

### Core AI Systems

- **Intelligent NPC Generation**: Create authentic WFRP characters with personalities, backgrounds, and motivations
- **Dynamic Emotional States**: NPCs react emotionally to events and influence each other
- **Autonomous Timeline**: Events unfold naturally based on NPC interactions and environmental factors
- **Living Tavern Environment**: Atmosphere changes based on occupancy, weather, and ongoing events
- **Real-time Coordination**: All systems work together seamlessly in real-time

### User Interface

- **Polish Language**: Complete localization for Polish-speaking Game Masters
- **Intuitive Design**: Clean, WFRP-themed interface
- **Real-time Updates**: Live synchronization across all components
- **Mobile Responsive**: Works on desktop, tablet, and mobile devices
- **Accessibility**: Screen reader compatible and keyboard navigable

### Advanced Features

- **GitHub Integration**: Sync data with repository
- **Performance Monitoring**: Real-time system health tracking
- **Error Recovery**: Graceful handling of failures
- **Offline Support**: Limited functionality without internet
- **Export/Import**: Save and share tavern configurations

## 🔧 Development

### Project Structure

```
src/
├── components/          # Vue.js components
│   ├── npc/            # NPC-related components
│   ├── tavern/         # Tavern management
│   ├── timeline/       # Timeline and events
│   ├── system/         # System monitoring
│   └── ui/             # Reusable UI components
├── services/           # Core business logic
│   ├── system-integration-manager.ts
│   ├── unified-api-client.ts
│   ├── github-sync-service.ts
│   └── comprehensive-integration-test-suite.ts
├── types/              # TypeScript definitions
│   ├── unified-system.ts
│   ├── tavern.ts
│   └── ai-agents.ts
├── i18n/               # Internationalization
│   └── pl.ts           # Polish translations
└── composables/        # Vue.js composables

netlify/
└── functions/          # Serverless functions
    ├── npc-api.mts
    ├── ai-api.mts
    └── tavern-api.mts

scripts/
├── health-check.js
├── verify-system-coherence.js
└── import-wfrp-data.js
```

### Key Services

- **SystemIntegrationManager**: Central coordinator for all AI services
- **UnifiedAPIClient**: Consistent API communication layer
- **GitHubSyncService**: Repository synchronization
- **ComprehensiveIntegrationTestSuite**: End-to-end testing framework

### Development Commands

```bash
# Development
npm run dev                    # Start dev server
npm run build                  # Build for production
npm run preview               # Preview production build

# Testing
npm run test                  # Run unit tests
npm run test:ci               # Run CI tests
npm run verify-coherence      # Verify system integration
npm run integration-check     # Full integration validation

# Code Quality
npm run lint                  # Lint code
npm run format               # Format code
npm run type-check           # TypeScript validation

# Data Management
npm run import:wfrp          # Import WFRP data
npm run import:wfrp:full     # Full data import
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Run system coherence verification (`npm run verify-coherence`)
4. Commit your changes (`git commit -m 'Add amazing feature'`)
5. Push to the branch (`git push origin feature/amazing-feature`)
6. Open a Pull Request

### Development Guidelines

- All new features must include tests
- Maintain system coherence and integration
- Follow Polish localization standards
- Update documentation for new features
- Ensure performance benchmarks pass

## 📊 System Health

Monitor system health and integration status:

```bash
# Check overall system health
npm run health-check

# Verify system coherence
npm run verify-coherence

# Run comprehensive integration tests
npm run integration-check
```

The application includes real-time monitoring dashboards for:
- Service health and performance
- Integration status between systems
- Error rates and recovery metrics
- GitHub synchronization status

## 📚 Documentation

- [Deployment Guide](DEPLOYMENT.md) - Complete deployment instructions
- [API Documentation](docs/api.md) - API reference and examples
- [Architecture Guide](docs/architecture.md) - System design and integration
- [Contributing Guide](CONTRIBUTING.md) - Development guidelines

## 🎯 Roadmap

- [ ] **Enhanced AI Models**: Integration with newer language models
- [ ] **Multi-language Support**: Additional language localizations
- [ ] **Advanced Analytics**: Player behavior and story analysis
- [ ] **Mobile App**: Native mobile application
- [ ] **VTT Integration**: Virtual tabletop platform integration

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Warhammer Fantasy Roleplay** by Games Workshop
- **OpenRouter** for AI API services
- **Supabase** for backend infrastructure
- **Netlify** for deployment platform
- **Vue.js** ecosystem and community

---

**Ready to bring the Old World to life?** 🏰⚔️🎲

Start your adventure with the most advanced AI-powered GM assistant for Warhammer Fantasy Roleplay!
