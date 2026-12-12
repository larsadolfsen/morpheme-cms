---
name: release
description: Use when the owner asks for a release of @morphemecms/cms - "/release", "release", "publish to latest", "ship it". Checks that staging ran the exact build, asks the owner once, merges the Release PR and verifies npm, the tag and the GitHub release.
---

# Release

Only the owner releases. Start only when the owner asks for a release in this conversation, and never take a step towards one on your own.

## How it works

Changesets keeps the Release PR (*Release @morphemecms/cms*, branch `changeset-release/main`) open on `main`. It computes the version from the changesets and turns them into `CHANGELOG.md`. Merging it stages the version on npm. The owner approves it on npmjs.com, and `.github/workflows/publish.yml` then adds the tag `v<version>` and the GitHub release.

## Steps

1. **Check the Release PR.** Read its version and its `CHANGELOG.md` section.
2. **Check staging.** Staging must have run the exact build that would be released: the CI job `release-gate` on the Release PR (`node scripts/release-gate.mjs --check`) is green. If it is red or hasn't run, stop and report why.
3. **Ask once.** Send the owner the version, the changelog lines and the staging check, and ask whether to release.
4. **Merge** the Release PR only after the owner's yes.
5. **Tell the owner to approve** the staged version on npmjs.com.
6. **Verify** after the approval: `npm view @morphemecms/cms dist-tags` shows the version as `latest`, the tag `v<version>` exists, and the GitHub release exists. Report what you saw.
7. **Publish the release notes:** open a pull request that adds `docs/blog/<version>.md`, made from the version's section of `CHANGELOG.md` (skill `docs`).

Never run `npm publish`, `npm dist-tag` or `changeset version`, and never create a tag or a GitHub release by hand.
