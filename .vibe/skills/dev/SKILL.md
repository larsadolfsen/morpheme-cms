---
name: dev
description: Load this skill when working on development tasks, especially Cloudflare previews and deployments.
---

# Development Skill for Morpheme CMS

This skill provides instructions for developing the Morpheme CMS, including Cloudflare Workers and Pages previews.

## Preview Management

The dev skill includes comprehensive utilities for managing Morpheme CMS previews on Cloudflare Workers. These are available in the `preview-utils.ts` file:

### Core Utilities

```typescript
// Get all preview URLs for workers
const urls = await getPreviewUrls();

// Get preview URLs matching a pattern
const demoPreviews = await getPreviewUrlsByPattern('morpheme-demo');

// List workers with their preview URLs
const workersWithPreviews = await listWorkersWithPreviews();

// Open a preview in browser
await openPreviewUrl('https://worker-name.larsadolfsen.workers.dev/');

// Get the main morpheme demo preview
const demoUrl = await getMorphemeDemoPreview();
```

### Common Preview URLs

- `https://morpheme-demo.larsadolfsen.workers.dev/` - Main Morpheme CMS demo
- `https://morpheme-staging.larsadolfsen.workers.dev/` - Staging environment for Morpheme CMS
- `https://morpheme-appstore.larsadolfsen.workers.dev/` - App store version of Morpheme CMS
- `https://morpheme-website.larsadolfsen.workers.dev/` - Website version of Morpheme CMS

## Common Tasks

### Opening Existing Previews
To open an existing preview in your browser:
```typescript
await tools.browser.open({ url: "https://morpheme-demo.larsadolfsen.workers.dev/" });
```

### Creating New Previews
For Workers, you can create previews by deploying to specific branches:
1. Push code to a feature branch in your Git repository
2. The Worker will automatically deploy with a preview URL
3. Preview URLs follow the pattern: `https://<branch-name>.<project-name>.workers.dev/`

### Managing Workers
To list all Workers:
```typescript
const workers = await tools.connector_cloudflare_developer_platform_c370.workers_list();
```

### Deploying Updates
To deploy updated code to a Worker:
1. Make your changes in the repository
2. Push to the main branch
3. The Worker will automatically update

### Preview Management Commands

#### Create Preview from Branch
```typescript
async function createPreview(branchName: string) {
  // This would typically involve:
  // 1. Checking out the branch
  // 2. Running wrangler preview
  // 3. Extracting the preview URL
  console.log(`Creating preview for branch: ${branchName}`);
}
```

#### Get Preview URL
```typescript
async function getPreviewUrl(branchName: string): Promise<string> {
  // Implementation would query Cloudflare API
  return `https://${branchName}-morpheme-cms.workers.dev/`;
}
```

#### List All Active Previews
```typescript
async function listActivePreviews() {
  const workers = await tools.connector_cloudflare_developer_platform_c370.workers_list();
  return workers.filter(w => w.name.includes('preview'));
}
```

## Troubleshooting
If previews aren't working:
- Check that Git branch names don't contain special characters
- Verify Cloudflare API permissions are granted
- Ensure the Worker route is properly configured

## Support Files
This skill can reference additional configuration files in the same directory when needed.