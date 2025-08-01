# WFRP Data Import System

This document describes the comprehensive WFRP (Warhammer Fantasy Roleplay) data import system that processes Polish language compendium data and imports it into Supabase for use with the RAG (Retrieval-Augmented Generation) system.

## Overview

The WFRP Data Import System provides:

- **Automated Import**: Processes all WFRP compendium files from `data/warhammer-pl/compendium/`
- **Polish Language Support**: Maintains Polish translations throughout the import process
- **Supabase Integration**: Stores data in properly structured database tables
- **Search Indexing**: Prepares data for RAG usage with full-text search capabilities
- **Progress Tracking**: Real-time import progress monitoring
- **Error Handling**: Comprehensive error reporting and recovery

## Data Sources

The system imports data from the following Polish WFRP compendium files:

### Core Data
- `wfrp4e-core.careers.json` - Profesje (Careers)
- `wfrp4e-core.bestiary.json` - Bestiariusz (Creatures)
- `wfrp4e-core.spells.json` - Zaklęcia (Spells)
- `wfrp4e-core.skills.json` - Umiejętności (Skills)
- `wfrp4e-core.talents.json` - Talenty (Talents)

### Additional Data
- `wfrp4e-core.criticals.json` - Krytyki (Critical Hits)
- `wfrp4e-core.diseases.json` - Choroby (Diseases)
- `wfrp4e-core.injuries.json` - Urazy (Injuries)
- `wfrp4e-core.mutations.json` - Mutacje (Mutations)
- `wfrp4e-core.prayers.json` - Modlitwy (Prayers)
- `wfrp4e-core.psychologies.json` - Psychologie (Psychologies)
- `wfrp4e-core.tables.json` - Tabele (Tables)
- `wfrp4e-core.traits.json` - Cechy (Traits)
- `wfrp4e-core.trappings.json` - Wyposażenie (Trappings)

## Database Schema

The system creates the following Supabase tables:

### Core Tables
- `wfrp_careers` - Career information with skills, talents, and advancement
- `wfrp_creatures` - Bestiary entries with characteristics and abilities
- `wfrp_spells` - Spell data with casting numbers, ranges, and effects
- `wfrp_skills` - Skill definitions with characteristics and specializations
- `wfrp_talents` - Talent descriptions with prerequisites and ranks

### Additional Tables
- `wfrp_criticals` - Critical hit effects and descriptions
- `wfrp_diseases` - Disease symptoms, duration, and effects
- `wfrp_injuries` - Injury locations, severity, and consequences
- `wfrp_mutations` - Physical and mental mutations
- `wfrp_prayers` - Divine prayers with deities and effects
- `wfrp_psychologies` - Psychological traits and behaviors
- `wfrp_tables` - Random tables for game mechanics
- `wfrp_traits` - Creature and character traits
- `wfrp_trappings` - Equipment, weapons, and items

## Usage

### Command Line Import

Use the provided script for automated import:

```bash
# Full import (recommended)
npm run import:wfrp:full

# Core data only
npm run import:wfrp:core

# Dry run (preview what would be imported)
npm run import:wfrp:dry

# Custom options
node scripts/import-wfrp-data.js --full --clear
```

### Available Options

- `--core-only` - Import only core data (careers, creatures, spells, skills, talents)
- `--additional` - Import additional data (criticals, diseases, etc.)
- `--full` - Import everything including search indexing (default)
- `--clear` - Clear existing data before import
- `--dry-run` - Show what would be imported without actually importing

### Programmatic Usage

```typescript
import { WFRPDataImporter } from '@/services/wfrp-data-importer'

const importer = new WFRPDataImporter()

// Full import
const result = await importer.fullImport()

// Core data only
const coreResult = await importer.importAllCoreData()

// Check progress
const progress = importer.getImportProgress()
```

### UI Component

Use the Vue component for interactive import:

```vue
<template>
  <WFRPDataImporter />
</template>

<script setup>
import WFRPDataImporter from '@/components/admin/WFRPDataImporter.vue'
</script>
```

## Data Processing

### Text Cleaning

The system automatically cleans imported text by:

- Removing Foundry VTT compendium references (`@Compendium[...]`)
- Stripping HTML tags
- Converting HTML entities (`&nbsp;`, `&amp;`, etc.)
- Trimming whitespace

### Data Validation

Each imported entry is validated for:

- Required fields (id, name)
- Data type consistency
- Array field validation
- Text length constraints

### Error Handling

The system provides comprehensive error handling:

- Individual entry failures don't stop the entire import
- Detailed error logging with file and entry information
- Progress tracking with error counts
- Graceful degradation for missing or corrupted files

## Search Integration

The imported data is optimized for RAG usage:

### Indexing

- Full-text search indexes on name and description fields
- Category-based indexes for efficient filtering
- JSONB indexes for complex data queries

### Query Optimization

- Prepared for vector similarity search
- Structured for semantic search capabilities
- Optimized for real-time query performance

## Environment Setup

### Required Environment Variables

```bash
# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_KEY=your_service_key  # For import script
```

### Database Setup

1. Run the Supabase schema:
   ```sql
   -- Execute supabase-schema.sql in your Supabase SQL editor
   ```

2. Verify table creation:
   ```sql
   SELECT table_name FROM information_schema.tables 
   WHERE table_schema = 'public' AND table_name LIKE 'wfrp_%';
   ```

## Monitoring and Maintenance

### Import Statistics

The system tracks:
- Total entries imported per category
- Import duration and performance
- Error rates and types
- Database storage usage

### Maintenance Tasks

- Regular data validation checks
- Index optimization
- Cleanup of orphaned entries
- Performance monitoring

## Troubleshooting

### Common Issues

1. **File Not Found**: Ensure compendium files exist in `data/warhammer-pl/compendium/`
2. **Permission Errors**: Check Supabase service key permissions
3. **Memory Issues**: Use batch processing for large datasets
4. **Network Timeouts**: Implement retry logic for network operations

### Debug Mode

Enable detailed logging:

```bash
DEBUG=wfrp:import node scripts/import-wfrp-data.js
```

## Performance Considerations

- **Batch Processing**: Data is inserted in batches of 100 entries
- **Connection Pooling**: Efficient database connection management
- **Memory Management**: Streaming for large files
- **Parallel Processing**: Concurrent import of different data types

## Security

- **Row Level Security**: All tables have RLS policies
- **Service Key**: Required for write operations
- **Data Validation**: Input sanitization and validation
- **Audit Trail**: Import logging and tracking

## Future Enhancements

- **Incremental Updates**: Support for updating only changed data
- **Version Control**: Track data version changes
- **Multi-language Support**: Support for additional language packs
- **Advanced Search**: Vector embeddings for semantic search
- **Real-time Sync**: Live updates from source files

## Support

For issues or questions regarding the WFRP Data Import System:

1. Check the import logs for detailed error information
2. Verify database permissions and connectivity
3. Ensure all required files are present and accessible
4. Review the Supabase dashboard for table status

## License

This system is part of the Warhammer GM Assistant project and follows the same licensing terms. All WFRP content is used under fair use for educational and entertainment purposes.
