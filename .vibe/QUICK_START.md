# Quick Start Guide for Mistral Vibe

Get started quickly with Mistral on the Morpheme CMS project.

## 1. Load Required Skills
```typescript
skill({name: "developer"})
```

This loads the adapted developer workflow for Mistral.

## 2. Create a Worktree
```typescript
tools.vibe.enter_worktree({
  name: "your-task-name",
  branch: "existing-branch" // optional
})
```

## 3. Initialize Todo List
```typescript
todo.write({
  todos: [
    {id: "read", content: "Read relevant code", status: "in_progress"},
    {id: "plan", content: "Plan implementation", status: "pending"},
    {id: "implement", content: "Implement changes", status: "pending"},
    {id: "test", content: "Run tests", status: "pending"},
    {id: "pr", content: "Open pull request", status: "pending"}
  ]
})
```

## 4. Read Files
```typescript
const {content} = await tools.file_system.read_file({path: "src/file.ts"})
```

## 5. Edit Files
```typescript
tools.file_system.edit({
  file_path: "src/file.ts",
  old_string: "old code",
  new_string: "new code"
})
```

## 6. Run Commands
```typescript
const {stdout} = await tools.file_system.bash({command: "npm run check"})
```

## 7. Create Sub-sessions
```typescript
tools.vibe.start_session({
  prompt: "Task description...",
  placement: "new_worktree",
  link: "attached"
})
```

## 8. Archive When Done
```typescript
tools.vibe.archive_sessions({session_ids: ["session-id"]})
```

## Common Commands

### Check Language
```bash
npm run check:language
```

### Check Editor Colors
```bash
npm run check:editor-colors
```

### Full Check Suite
```bash
npm run check
```

### Build Demo
```bash
npm run build
```

## Reference Documents

- `CLAUDE.md` - Primary rules for Claude agents
- `VIBE.md` - Mistral-specific adaptations
- `.vibe/skills/developer/SKILL.md` - Developer workflow
- `.vibe/skills/developer/ADAPTING.md` - Conversion guide
