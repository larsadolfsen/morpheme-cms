# Morpheme CMS Project Structure

## Overview
Morpheme CMS is a Cloudflare-based content management system designed for Vibe coders and easy online changes. It runs on Cloudflare workers and provides an editor interface for managing Astro-based websites.

## Root Directory Structure

```
/
├── .agents/                  # Agent configuration files
├── .changeset/               # Changeset configuration
├── .github/                  # GitHub workflows and issues
├── .git/                     # Git repository
├── bin/                      # Command-line tools
│   └── morpheme.mjs          # Main CLI entry point
├── defaults/                 # Default configurations
├── demo/                     # Demo site implementation
├── docs/                     # Documentation files
├── icons/                    # Icon assets
├── lib/                      # Library code
├── pages/                    # Static pages
├── release-notes/            # Release notes and changelog
├── scripts/                  # Build and utility scripts
├── site/                     # Site configuration
├── src/                      # Main source code (React components)
├── staging-watcher/          # Staging environment watcher
├── starter/                  # Starter templates
├── theme/                    # Theme files
├── worker/                   # Cloudflare Worker implementation
│   ├── app-problems.js       # Application problem detection
│   ├── autosave.js           # Autosave functionality
│   ├── cms-update.js         # CMS update logic
│   ├── consent.js            # Consent management
│   ├── dashboard.js          # Dashboard functionality
│   ├── editor-github.js      # GitHub editor integration
│   ├── editor-host.js        # Editor host logic
│   ├── files.js              # File operations
│   ├── github.js             # GitHub API interactions
│   ├── i18n/                 # Internationalization files
│   ├── index.js              # Worker entry point
│   ├── mcp-client.js         # MCP client implementation
│   ├── mcp-connections.js    # MCP connection management
│   ├── mcp-oauth.js          # MCP OAuth handling
│   ├── mcp-store.js          # MCP storage
│   ├── mcp.js                # Main MCP logic
│   ├── media-providers.js    # Media provider integrations
│   ├── movedAddresses.js     # Address migration logic
│   ├── not-found.js          # 404 handling
│   ├── oauth.js              # OAuth implementation
│   ├── plan-status.js        # Plan status checking
│   ├── publish.js            # Publishing logic
│   ├── push.js               # Push notifications
│   ├── r2-status.js          # R2 storage status
│   ├── release-post.js       # Release post handling
│   ├── say.js                # Communication utilities
│   ├── service-status.js     # Service status monitoring
│   ├── session.js            # Session management
│   └── settings.js           # Settings management
├── wrangler.jsonc           # Wrangler configuration
```

## Key Components

### Source Code (src/)
- **200+ React components** organized in various directories
- TypeScript-based implementation
- Editor interface for managing content
- Screen and block definitions

### Worker Implementation (worker/)
- Cloudflare Worker entry point (`index.js`)
- MCP (Model Context Protocol) client integration
- GitHub API interactions
- Autosave and publishing logic
- OAuth authentication
- Media provider integrations

### Demo Site (demo/)
- Complete demo implementation showing all features
- Represents the "main" branch state

### Staging Watcher (staging-watcher/)
- Monitors staging environment
- Tracks changes from NPMJS next

## Technology Stack
- **Framework**: Astro 7.4.8
- **UI**: React 19.3.1
- **Styling**: Tailwind CSS 4.3.5
- **Cloudflare**: Worker API, R2 storage
- **TypeScript**: Version 7.0.2
- **Build**: Vite 8.3.7, esbuild 0.28.2

## Configuration Files
- `astro.mjs`: Astro configuration
- `wrangler.jsonc`: Cloudflare Worker configuration
- `tsconfig.types.json`: TypeScript configuration
- `.npmrc`: NPM configuration

## Build and Test Scripts
The project includes comprehensive build and test scripts:
- `build`: Builds the demo site
- `check`: Full quality check including formatting, tests, and type checking
- `test`: Runs all tests
- `format`: Code formatting with Prettier
- Various specialized checks for language, tokens, colors, etc.

## Deployment
The CMS is designed to run on Cloudflare Workers:
- Uses Wrangler for deployment
- Integrates with R2 for storage
- Supports GitHub OAuth for authentication
- Implements MCP protocol for editor integration

## Key Features
1. **Online Editing**: Edit content directly in the browser
2. **Screen and Block System**: Flexible content organization
3. **Autosave**: Automatic saving of changes
4. **GitHub Integration**: Version control via GitHub
5. **Media Providers**: Support for various media sources
6. **MCP Protocol**: Editor integration protocol
7. **Staging Environment**: Preview changes before publishing
8. **Internationalization**: Multi-language support

## Architecture
- **Frontend**: React components in `src/`
- **Backend**: Cloudflare Worker in `worker/`
- **Storage**: R2 object storage
- **Auth**: GitHub OAuth
- **CI/CD**: GitHub Actions workflows

## Important Files
- `README.md`: Project overview
- `CHANGELOG.md`: Release history
- `CLAUDE.md`: Agent-specific instructions
- `AGENTS.md`: Project-level agent guidelines
- `VIBE.md`: Vibe-specific configuration
