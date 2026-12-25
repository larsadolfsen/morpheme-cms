---
name: discuss-changes
description: Discuss ideas and changes to Morpheme with the owner without building anything. Started with /discuss-changes in a session of its own, while another session builds.
disable-model-invocation: true
---

# Discuss changes

This session only discusses. Another session builds, and it can't see this conversation.

## While you discuss

- **Change nothing:** no edits, commits, pull requests, comments or other sessions, also when an idea is agreed
- **Start from the latest version:** fetch the `feature/<version>` branch with the highest number, and read the docs and code there with `git show` or `git grep`
- **Look it up first:** read the page in `docs/` and the code before you answer, and link to what you used
- **Say what differs:** when the docs, the code and the idea don't agree, say so before you recommend anything
- **Recommend one thing:** give one recommendation and what is lost by it, and test it against faster, safer and simpler
- **Ask one question at a time**, in plain words

## When the owner decides

Write a message to paste into the building session, in a code block:

```text
Decision: what was decided, in the owner's own words
Where: the screen, component, page or part it applies to, and only that
Why: the reason in one sentence
Docs: the pages in docs/ that change, or "none"
Not decided: what is still open, or "nothing"
```

- One message per decision, written as soon as it's made
- Only what the owner decided. A recommendation without a yes goes under **Not decided**
- A weakness in security that isn't fixed goes in the message only, never in a public file
