# Morpheme CMS Development Utilities

## Overview

This skill provides development utilities for managing Cloudflare Workers previews in the Morpheme CMS project.

## Features

- **Automatic Preview Opening**: Previews open automatically when workers are created
- **Preview Management**: List, filter, and manage worker previews
- **Browser Integration**: Open previews directly from your development environment
- **Test Suite**: Comprehensive test coverage for all utilities

## Usage

### Basic Preview Operations

```typescript
// Get all preview URLs
const previews = await getPreviewUrls();

// Open a specific preview
await openPreviewUrl("https://morpheme-demo.larsadolfsen.workers.dev/");

// Automatic opening when workers are created
await autoOpenPreview("morpheme-cms");
```

### Advanced Usage

See `examples/preview-management.ts` for advanced usage patterns.

## Configuration

The skill automatically:
- Uses the morpheme-demo worker URL
- Opens previews in your default browser
- Filters workers by name pattern
- Handles errors gracefully

## Testing

Run tests with:
```bash
npm test
# or
node run-tests.ts
```

## Implementation Details

See `IMPLEMENTATION_SUMMARY.md` for detailed implementation information.

## Requirements

- Cloudflare Developer Platform connector
- Browser plugin
- Node.js 18+
- TypeScript 5+

## License

MIT