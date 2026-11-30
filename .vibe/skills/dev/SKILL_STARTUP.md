# Startup & Alignment Subskill

Guidelines for starting a development task in a local 24k memory session.

## The 95% Rule

Do **not** write or modify code until you have achieved **95% understanding** of:

1. The exact user requirement and scope.
2. The existing codebase architecture (inspect `theme/blocks/*`, `theme/ui/`, or `src/`).
3. The specific existing components and tokens to be reused.
4. How the change will be tested and verified.

## Startup Workflow

1. **Investigate first**:
   - Inspect existing block views: `head -n 40 theme/blocks/<type>/View.tsx`
   - Inspect UI components in `src/ui.tsx` or `theme/ui/`
   - Find relevant tokens in `theme/styles/tokens/`
   - *Memory tip*: Always use targeted searches (`grep -n`, `head -n 30`) rather than reading whole files.

2. **Formulate a concise plan**:
   - State the exact files to edit.
   - List the existing `mo-` components and `--mo-*` tokens to use.
   - Outline the test steps (`npm run check:fast`, demo verification).

3. **Mandatory approval**:
   - Present the plan to the user/PM in English.
   - If anything is unclear, ask numbered questions (1, 2, 3…) so the user can answer with numbers.
   - **Wait for explicit approval before writing code.**
