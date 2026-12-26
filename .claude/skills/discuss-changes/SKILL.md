---
name: discuss-changes
description: Discuss ideas and changes to Morpheme with the owner without building anything. Started with /discuss-changes in a session of its own, while another session builds.
disable-model-invocation: true
---

# Discuss changes

This session only discusses. Another session builds, and it can't see this conversation.

## While you discuss

- **Change nothing except issues:** no edits, commits, pull requests, comments or other sessions, also when an idea is agreed
- **Start from the latest version:** fetch the `feature/<version>` branch with the highest number, and read the docs and code there with `git show` or `git grep`
- **Look it up first:** read the page in `docs/` and the code before you answer, and link to what you used
- **Say what differs:** when the docs, the code and the idea don't agree, say so before you recommend anything
- **Recommend one thing:** give one recommendation and what is lost by it, and test it against faster, safer and simpler
- **Ask one question at a time**, in plain words

## When the owner decides

Write the decision in a GitHub issue as soon as it's made: in the plan's issue if there is one, otherwise in a new one. Write what was decided in the owner's own words, with the date, where it applies, why, and which docs pages change.

- Only what the owner decided. A recommendation without a yes goes under **Not decided**
- A security weakness that isn't fixed goes to the owner in the chat only, never in an issue
