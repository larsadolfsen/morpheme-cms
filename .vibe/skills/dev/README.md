# Dev Skill - Morpheme CMS Development Utilities

This skill provides utilities for developing the Morpheme CMS, including managing Cloudflare Worker previews.

## Features

- **Preview URL Management**: Get URLs for all worker previews
- **Pattern Matching**: Filter workers by name patterns
- **Browser Integration**: Open previews directly in browser
- **Worker Metadata**: Access detailed worker information
- **Morpheme Demo**: Special handling for morpheme-demo worker

## Installation

No installation required. The utilities are automatically available when the `dev` skill is loaded.

## Usage Examples

### Basic Usage

```typescript
import {
  getPreviewUrls,
  openPreviewUrl,
  getMorphemeDemoPreview
} from './preview-utils.ts';

// Get all worker preview URLs
const urls = await getPreviewUrls();
console.log(urls);

// Open the morpheme demo preview
await openPreviewUrl(await getMorphemeDemoPreview());
```

### Advanced Usage

```typescript
import {
  getPreviewUrlsByPattern,
  listWorkersWithPreviews,
  getWorkerDetails
} from './preview-utils.ts';

// Get workers matching a pattern
const morphemeWorkers = await getPreviewUrlsByPattern('morpheme');

// List all workers with details
const workers = await listWorkersWithPreviews();

// Get specific worker details
const demoWorker = await getWorkerDetails('morpheme-demo');
```

## Running Tests

To verify the utilities work correctly:

```bash
# Run complete test suite
node run-tests.ts

# Or run quick demo test
node -e "import('./run-tests.ts').then(m => m.runQuickDemoTest())"
```

## Requirements

- Cloudflare Developer Platform connector configured for Morpheme CMS workers
- Browser integration enabled for preview viewing
- Access to Morpheme CMS worker metadata via Cloudflare API

## Troubleshooting

If you encounter issues:
1. Verify Cloudflare API credentials are configured
2. Check that the worker exists in your Cloudflare account
3. Ensure browser integration is properly set up
4. Review any error messages for specific guidance

## See Also

- [SKILL.md](SKILL.md) - Complete skill documentation
- [IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md) - Implementation details
