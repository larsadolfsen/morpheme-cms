# Naming Conventions for Morpheme CMS

This document outlines the naming conventions used throughout the Morpheme CMS codebase.

## JavaScript/TypeScript Files

### Functions
- Use `camelCase`
- Examples: `createAutosave`, `autosaveClient`, `watchLeaving`

### Variables
- Use `camelCase`
- Examples: `debounceMs`, `idleMs`, `retryMs`

### Constants
- Use `UPPER_CASE_WITH_UNDERSCORES`
- Examples: `DEBOUNCE_MS`, `IDLE_MS`, `RETRY_MS`

### Type Definitions
- Use JSDoc `@typedef` with `PascalCase` for type names
- Example:
  ```javascript
  /** @typedef {'saving' | 'saved' | 'notSaved'} AutosaveState */
  ```

### State Enums
- String literals with `|` separator in type definitions
- Example: `AutosaveState = 'saving' | 'saved' | 'notSaved'`

## CSS/Theme Files

### CSS Classes
- Use `kebab-case` with `mo-` prefix
- Examples:
  - `mo-type-display-large`
  - `mo-comp-button-filled-container-color`
  - `mo-sys-color-primary`

### CSS Variables
- Use `--mo-` prefix followed by kebab-case
- Examples:
  - `--mo-sys-color-primary`
  - `--mo-ref-space-100`
  - `--mo-comp-switch-selected-track-color`

## File Naming

### Source Files
- Use `kebab-case` or `camelCase`
- Examples:
  - `autosave.mjs`
  - `autoTags.mjs`
  - `blockDrag.mjs`

### Test Files
- Append `.test.mjs` to source file names
- Examples:
  - `autosave.test.mjs`
  - `actions.test.mjs`

## Code Style Configuration

The project uses Prettier with the following configuration:
- Single quotes (`singleQuote: true`)
- 140 character line width (`printWidth: 140`)
- Plugins for Astro and Tailwind CSS support

Configuration file: `.prettierrc.json`

## Important Notes

1. The `mo-` prefix is reserved for Morpheme-specific CSS classes and variables
2. Always use consistent naming within files and across the codebase
3. Run `npm run format` to automatically apply Prettier formatting
4. Run `npm run format:check` to verify formatting without making changes