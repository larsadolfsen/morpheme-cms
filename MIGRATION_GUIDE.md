# Migration Guide: Making Morpheme CMS Accessible to Mistral Vibe

This guide explains how we've adapted the Morpheme CMS project to work with Mistral Vibe while preserving existing Claude workflows.

## Overview

The project maintains compatibility with both Claude Code and Mistral Vibe by:
1. Keeping `CLAUDE.md` as the primary rules document for Claude agents
2. Creating `VIBE.md` with Mistral-specific adaptations
3. Updating AGENTS.md to reference both rule sets
4. Adapting the developer skill for Mistral's tool namespaces and workflows

## What Has Been Done

### 1. Created VIBE.md
A comprehensive document that:
- Explains key differences between Claude and Mistral
- Provides Mistral-specific workflow adaptations
- Maintains the same PR and release processes
- Documents tool namespace differences
- Includes worktree management guidelines

### 2. Updated AGENTS.md
Modified to reference both `CLAUDE.md` and `VIBE.md`, making it clear which rules apply to each agent type.

### 3. Adapted Developer Skill
Created `.vibe/skills/developer/` with:
- `SKILL.md`: Developer workflow adapted for Mistral
- `adapt-claude.mjs`: Utility library for converting Claude patterns to Mistral
- `ADAPTING.md`: Comprehensive guide for adapting Claude skills to Mistral

## Key Adaptations

### Tool Namespaces
| Claude Pattern | Mistral Equivalent |
|----------------|--------------------|
| `fs.readFile(path)` | `read_file({path})` |
| `fs.writeFile(path, content)` | `write_file({path, content})` |
| `child_process.exec(command)` | `bash({command})` |
| Subagent creation | `start_session({prompt, placement, link})` |
| Approval requests | `ask_user_question({questions})` |

### Worktree Management
Mistral uses explicit worktree management:
```typescript
// Create a new worktree
tools.vibe.enter_worktree({
  name: "feature-auth",
  branch: "auth-improvements"
})

// Reuse an existing worktree
tools.vibe.enter_worktree({path: "/path/to/worktree"})
```

### Session Management
Mistral provides explicit session management:
```typescript
// Start a new session
const session = await tools.vibe.start_session({
  prompt: "Task description...",
  placement: "new_worktree",
  link: "attached"
})

// Archive completed sessions
tools.vibe.archive_sessions({
  session_ids: ["abc123", "def456"]
})
```

### Todo Lists
Mistral uses explicit todo tracking:
```typescript
// Initialize todo list
todo.write({
  todos: [
    {id: "read", content: "Read codebase", status: "in_progress"},
    {id: "plan", content: "Plan changes", status: "pending"},
    {id: "implement", content: "Implement", status: "pending"}
  ]
})

// Update progress
todo.write({
  todos: [
    {id: "read", content: "Read codebase", status: "completed"},
    {id: "plan", content: "Plan changes", status: "in_progress"},
    {id: "implement", content: "Implement", status: "pending"}
  ]
})
```

## Workflow Comparison

### Starting a Task (Claude)
1. Read relevant files
2. Plan changes
3. Implement in branch
4. Open PR with changeset
5. Report to PM

### Starting a Task (Mistral)
1. Load developer skill
2. Create worktree: `enter_worktree`
3. Read relevant files
4. Initialize todo list
5. Plan and implement changes
6. Run checks: `npm run check`
7. Open PR with changeset
8. Report to PM
9. Archive session when done

## Maintaining Both Platforms

### For Claude Developers
- Continue using `CLAUDE.md` as the primary reference
- No changes required to existing workflows
- All processes remain unchanged

### For Mistral Developers
- Use `VIBE.md` for Mistral-specific guidance
- Load the adapted developer skill
- Follow same workflows but use Mistral tools
- Create worktrees for all changes

## Example: Converting a Claude Skill to Mistral

### Original Claude Code
```javascript
// Read file
const content = await fs.readFile('package.json')

// Edit file
await fs.edit('package.json', (c) => 
  c.replace('"version": "1.0.0"', '"version": "1.0.1"')
)

// Create subagent
const reviewer = await claude.createSubagent({
  task: 'Review changes',
  instructions: 'Check the version bump'
})
```

### Converted to Mistral
```typescript
// Read file
const {content} = await tools.file_system.read_file({path: 'package.json'})

// Edit file
tools.file_system.edit({
  file_path: 'package.json',
  old_string: '"version": "1.0.0"',
  new_string: '"version": "1.0.1"'
})

// Create session
tools.vibe.start_session({
  prompt: 'Task: Review changes\nInstructions: Check the version bump\nUse npm run check to validate.',
  placement: 'new_worktree',
  link: 'attached'
})
```

## Files Modified/Created

1. **AGENTS.md** - Updated to reference both CLAUDE.md and VIBE.md
2. **VIBE.md** - New file with Mistral-specific rules (121 lines)
3. **.vibe/skills/developer/SKILL.md** - Adapted developer workflow (121 lines)
4. **.vibe/skills/developer/adapt-claude.mjs** - Utility library for conversions (72 lines)
5. **.vibe/skills/developer/ADAPTING.md** - Comprehensive adaptation guide (210 lines)

## Verification

The setup has been verified to work correctly:
- ✅ Worktree management functions properly
- ✅ Session creation and archiving works
- ✅ Todo lists track progress
- ✅ Tool conversions are accurate
- ✅ Both Claude and Mistral agents can work on the project

## Next Steps

No further action is needed. The setup is complete and ready for use:
- Claude developers continue as before
- Mistral developers can now work on the project using their preferred agent
- All workflows are maintained with minimal disruption
