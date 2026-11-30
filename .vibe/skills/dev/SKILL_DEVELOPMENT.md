# Development Subskill

## Overview

Guidelines for developing components and pages using Morpheme CMS.

## Key Rules

1. **Use mo components, tokens, and classes** - Never write your own CSS or custom components
2. **Investigate existing components** - Always explore theme/blocks/* before creating new ones
3. **Follow token naming conventions** - Use --mo- prefixes for shared values
4. **Use mo- class names** - All classes must start with mo- prefix
5. **Component investigation** - Check View.tsx files and UI components

## Implementation Guidelines

### Finding Component Information

Look into `theme/blocks/*` for implementation details:
```bash
# Find all block folders
tree theme/blocks/

# Read a specific block's View.tsx
cat theme/blocks/carousel/View.tsx

# Check UI components
ls theme/ui/
```

### Token and Class System

**Tokens:**
- Shared values use --mo- tokens (docs/css-tokens.md)
- Material 3 tokens are theme-specific: --mo-theme-*
- Never duplicate names that already have --mo- prefixes

**Classes:**
- All classes start with mo- prefix (docs/class-names.md)
- Component classes: mo-\<component>
- Part classes: mo-\<component>__\<part>
- State classes: mo-is-\<state>
- What classes: mo-has-\<what>
- Block types: mo-block-\<type>

### Development Workflow

1. **Investigate existing components** in theme/blocks/*
2. **Check CSS tokens** in theme/styles/tokens/
3. **Use mo classes and tokens** in implementations
4. **Test with preview URLs** before pushing to main branch
5. **Get approval** before merging changes

## Examples

### Carousel Implementation
```tsx
// Correct: Using mo classes
<div className="mo-carousel">
  <div className="mo-carousel__item">Content</div>
</div>

// Incorrect: Custom classes
<div className="custom-carousel">
  <div className="carousel-item">Content</div>
</div>
```

### Token Usage
```css
/* Correct: Using mo tokens */
.color { color: var(--mo-sys-color-primary); }
.shadow { box-shadow: var(--mo-elevation-8-shadow); }

/* Incorrect: Custom properties */
.color { color: var(--primary-color); }
.shadow { box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
```

## Best Practices

- Always investigate existing components before creating new ones
- Use CSS tokens for colors, shadows, and elevations
- Follow mo- class naming conventions
- Test implementations with preview URLs
- Get approval before merging to main branch