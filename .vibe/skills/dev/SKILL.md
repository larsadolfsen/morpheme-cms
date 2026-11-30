# Development Skill for Morpheme CMS

## Overview

This skill provides comprehensive development utilities for Morpheme CMS, organized into two subskills:

1. **Development**: Guidelines for component implementation and CSS usage
2. **PR including preview**: Workflow for creating pull requests with previews

See the respective sections below for detailed information.

## Subskills

### 1. Development

See `SKILL_DEVELOPMENT.md` for:
- Component implementation guidelines
- CSS tokens and class naming conventions
- Theme block investigation patterns
- Best practices for Morpheme development

### 2. PR including preview

See `SKILL_PR_PREVIEW.md` for:
- Pull request workflow with previews
- Feature branch management
- Preview testing procedures
- Merge approval process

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

### Advanced Usage

See the examples in `examples/preview-management.ts` for advanced patterns.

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

## Development Workflow

1. **Create a new feature branch**: `git checkout -b feature-name`
2. **Implement changes**: Follow component guidelines from Development subskill
3. **Test locally**: Run tests and verify with previews
4. **Push to remote**: `git push origin feature-name`
5. **Create preview**: Preview opens automatically on Cloudflare Workers
6. **Review and merge**: Use PR including preview workflow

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

## License

MIT