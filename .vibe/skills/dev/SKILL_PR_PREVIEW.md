# PR including preview Subskill

## Overview

Workflow for creating pull requests with Cloudflare Workers previews in Morpheme CMS.

## Key Features

1. **Automatic Preview Opening**: Previews open automatically when workers are created
2. **Preview Management**: List and manage worker previews
3. **Browser Integration**: Open previews directly from development environment
4. **Comprehensive Testing**: Full test coverage for preview utilities

## Usage Instructions

### Basic Operations

```typescript
// Get all preview URLs
const previews = await getPreviewUrls();

// Open a specific preview
await openPreviewUrl("https://morpheme-demo.larsadolfsen.workers.dev/");

// Automatic opening when workers are created
await autoOpenPreview("morpheme-cms");
```

### Development Workflow

1. **Create a new feature branch**: `git checkout -b feature-name`
2. **Implement changes**: Follow component guidelines from Development subskill
3. **Test locally**: Run tests and verify with previews
4. **Push to remote**: `git push origin feature-name`
5. **Preview opens automatically** on Cloudflare Workers
6. **Review and merge**: Get approval before merging to main branch

## Implementation Details

The skill implements:
- Cloudflare Developer Platform integration
- Browser plugin for URL opening
- Pattern matching for worker filtering
- Comprehensive error handling
- Automatic preview opening

## Testing

Run tests with:
```bash
npm test
# or
node run-tests.ts
```

## Configuration

The skill automatically:
- Uses the morpheme-demo worker URL
- Opens previews in your default browser
- Filters workers by name pattern
- Handles errors gracefully

## Requirements

- Cloudflare Developer Platform connector
- Browser plugin
- Node.js 18+
- TypeScript 5+

## Best Practices

- Work in feature branches
- Test changes before pushing
- Use automatic preview opening
- Review previews before merging
- Clean up old previews regularly

## Troubleshooting

If previews don't open automatically:
1. Check Cloudflare connector is configured
2. Verify browser plugin is installed
3. Ensure worker names match the pattern
4. Check console for errors

## Pull Request Workflow

### Creating a PR with Preview

```bash
# 1. Create feature branch
git checkout -b feature-name

# 2. Implement changes following Development guidelines
npm run dev

# 3. Test locally
npm test

# 4. Push to remote
git push origin feature-name

# 5. Preview opens automatically on Cloudflare Workers
#    URL: https://morpheme-demo.larsadolfsen.workers.dev/

# 6. Create pull request with preview link
gh pr create --web

# 7. Get approval and merge
```

### Preview Management

```typescript
// List all active previews
const activePreviews = await listActivePreviews();

// Open a specific preview
await openPreview("feature-name");

// Close old previews
await closePreview("old-feature");

// Get preview status
const status = await getPreviewStatus("feature-name");
```

## Examples

See the examples in `examples/preview-management.ts` for advanced patterns.

## License

MIT