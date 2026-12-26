---
name: decompose
description: Use before you start a feature, or when a task touches more than one area - "plan", "slice", "split", "feature branch", "version branch", "implementation plan", "issue", "gaps". Says how to break a feature into small slices, one pull request each, into the version branch.
---

# Decompose

A feature is built as small slices, each one pull request. The docs lead and the code follows.

## Steps

1. **Check what exists.** Search the code, `docs/`, `.claude/skills/` and open pull requests for the feature before you propose anything. Read what you find, never your memory of it.
2. **Docs first.** Write or change the morpheme.dev pages for the feature (skill `docs`). They are the spec, and the code follows them. A change to a page the owner has seen needs a discussion with the reason first. Where the docs are silent, follow the source for the area (`CLAUDE.md`, Sources): Modern Web Guidance for code, Material 3 for UI, schema.org for data names. Where the code differs, the code is wrong, not the docs.
3. **Write the plan as an issue.** One plan is one GitHub issue, and nobody builds it before the owner approves it. A yes in chat is enough: write the owner's words and the date in the issue, so other sessions can see it. The gaps between the docs and the code go in it as pieces. See [The plan issue](#the-plan-issue). Never change a docs page to match the code.
4. **Cut slices.** Each slice:
   - ships one behavior that a person can check on the Preview, or one foundation the next slice needs
   - has its own changeset and, for a component, its own test page in the demo
   - leaves the site working: a half-moved feature never reaches `main`
   - names the slice it depends on
5. **Order the slices** so that foundations come first, then one real use of the foundation, then the rest together. Never move part of the content to a new model and leave the rest on the old one.
6. **Branch.** A feature has no branch of its own. Each slice is a sub-branch, `claude/<topic>`, cut from the current version branch (the `feature/<version>` branch with the highest number), and a pull request back into it. Never create a `feature/` branch: only the owner starts a new version branch. Pull requests into `feature/**` run the light CI. When the version is done, one pull request merges the version branch into `main` with a full CI run (`.github/workflows/check.yml`, "LEVELS").
7. **Build one slice at a time.** Write a test for the docs rule and see it fail, fix the code, check it on the Preview, let the `reviewer` agent compare the docs with the code, and merge before the next slice starts.
8. **Report short.** Link the issue, and name the slices, their order, and what needs the owner's decision. Nothing else.

## The plan issue

| Heading | Contents |
| :--- | :--- |
| **Goal** | What works when it's done, in one or two sentences |
| **Docs** | The pages in `docs/` it follows or changes, or "None" |
| **Decisions** | What the owner decided, in the owner's own words, with the date |
| **Pieces** | A checklist with one line for each slice, with its "Try it" line and its tests under it |
| **Not decided** | What the owner still has to answer |
| **Approval** | The owner's yes, in the owner's own words, with the date |

Each piece says what the owner can check, and names its tests:

- **Try it:** one sentence in plain words, with what to do on the Preview and what to see. A piece with nothing to see says "nothing to see"
- **Works:** one test for each docs rule the piece builds or fixes
- **Fails:** one test for each error that could lose content, let the wrong person in, or cost money
- **None:** a piece with nothing to test says "none" and why

```markdown
- [ ] **Updates wait.** An app update that asks for more permissions waits for a yes.
      Try it: update an app that asks for more, and see that it waits for your yes.
      Works: an update that asks for nothing new is applied.
      Fails: without a yes, the old version and its old permissions stay in use.
```

A single problem needs no plan. Its issue says only what's wrong, where, and how to see it. A decision that belongs to no plan gets its own issue. The repository is public, so a security weakness that isn't fixed is never in an issue: tell the owner in the chat.

## Example: the data model

1. Storage foundation: the gateway's storage contract, `morpheme setup` and a development SQLite database. No content moves.
2. `List` on the new model, still in files.
3. All content moves to the database together, and the files are removed.

## Rules

- One slice, one pull request. If a pull request needs two changesets, it is two slices.
- Never start a slice that depends on one that isn't merged into the version branch.
- Changes outside the feature, such as a cleanup you notice, are never part of the slice. A problem that could lose content or break a site gets its own issue, and the rest waits for the final check.
- Force-push needs the owner's yes.
- Before a slice is done, check it against skill `conventions`.
