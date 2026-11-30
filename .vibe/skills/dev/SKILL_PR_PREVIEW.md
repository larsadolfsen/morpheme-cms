# PR & Preview Subskill

Workflow for creating pull requests, testing with previews, and handing off to the PM.

## Preview Architecture in Morpheme CMS

1. **How Previews Work**:
   - The demo site runs on the Cloudflare Worker `morpheme-demo` (`https://morpheme-demo.larsadolfsen.workers.dev/`).
   - For pull requests, Cloudflare automatically deploys a branch preview and comments on the PR.
   - For local preview testing: `npm run build` or `npm run check:preview`.

2. **Crucial Preview Rule (Site vs. Editor)**:
   - **Site changes**: Tested via the Cloudflare preview link.
   - **Editor changes**: The owner **cannot sign in on a preview**! Never rely on a preview link for editor changes. Instead, take after-screenshots of the changed screens (mobile + desktop, light theme) and link them in a PR comment (see `CLAUDE.md`, *Screenshots in the pull request*).

## Pull Request Workflow

1. **Branch from base**:
   ```bash
   git checkout -b feature/<name>
   ```

2. **Implement & test locally**:
   ```bash
   npm run check:fast -- --screens none
   npm test
   ```

3. **Add a changeset**:
   ```bash
   npx changeset
   ```
   Choose patch or minor, and write a 1-sentence English description.

4. **Run final local check**:
   ```bash
   npm run check
   ```
   Must be 100% green before pushing.

5. **Push and create PR**:
   ```bash
   git push origin <branch-name>
   gh pr create --title "<Title>" --body-file - <<'EOF'
   ### Summary
   [Summary in English]

   ### Components
   - [Component]: existing

   ### How to test
   1. [Step 1]
   2. [Expected result]

   ### Preview
   - [Preview URL or note about editor screenshots]
   EOF
   ```

6. **Handoff to PM**:
   - Send message to PM: `ready: <branch>, <what changed>, local check green`.
   - Never merge your own PR.
   - Never release a version.