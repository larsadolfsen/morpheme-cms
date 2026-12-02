# Architect handover, 2 Dec 2026

From the Architect session `session_01GGzusPG1GobA9HreDK1cit` to the next one (owner, 2 Dec 2026: "Handover to new architect", "Yes").
Load the skill `architect` first and read `CLAUDE.md`.

## Rules the owner set today (they come first)

1. **Confirm before acting.** Before acting on anything the owner says (an edit, a plan, a message to a session, an investigation), reply
   with your understanding of the owner's words and act only after the owner confirms. Your own decisions in your role need no such
   question (owner: "1 why do you ask me").
2. **Material 3 plus the owner's named exceptions, nothing else.** A spec sent to a PM is M3 as printed, quoted with the page, plus the
   owner's exceptions in the owner's words. Never widen, narrow or "make it work" on your own. (Why: the owner agreed only that the
   carousel's previous item's 8 px strip is not visible at rest; it reached the dev as a 16 px clip on both sides, #1363, which painted
   white strips over images.)
3. **Never ask what M3 answers** ("What do we comply with?" Material 3). Decide it by M3 and tell the owner.
4. **A bug report:** if you can't tell what the bug is, ask before you look at anything ("You don't know what the bugs are").
5. **PMs bring their doubts to the Architect**, who decides within the plans and the owner's rules (owner: "I told it should ask you if
   I'm doubt").
6. **No backwards compatibility** for old themes or apps ("We don't care about backwards compatibility").

## Sessions

- **PM 0.19.8:** `session_01GGzusQunuiP5n34T6nefPo` (the owner's current one; earlier 0.19.8 PMs are archived).
- **PM 0.19.10:** `session_01GGzusQ7hF1Bvy2i1SKwTwC`.
- **Skills session (Opus):** `session_01GGzusN9u9XMChn9Tz9DNiY` tightens the `architect` and `pm` skills, adds rule 1 above to both, and
  shows the owner its draft before pushing. It reports to the owner.

## The branch

`ccr-1ecf7665-jkfdg0`, head after this file is added. It is docs only. Its `.claude/skills/cto/` is stale; ignore it. PM 0.19.8 has a docs
session open two pull requests from it, taking whole files (each target's version equals this branch's base, so nothing of anyone else's
is overwritten):

- **Into `main`:** the roadmap, the 0.19.10 plan, the gap register, the 0.19.9 batch plan, and this handover.
- **Into `feature/0.19.8`:** `plans/2026-12-01-carousel-lightbox-m3-gaps.md`, `plans/2026-12-01-carousel-show-all-page.md`,
  `plans/2026-12-01-page-transitions.md`, `plans/2026-12-02-carousel-rest-and-image-fill.md`.
- `.claude/skills/architect/SKILL.md` is left out; the skills session brings it.

#1366 (gap register into `main`) is merged.

## Where the versions stand

- **0.19.8** (PM 0.19.8): the carousel finished (Show all page opens and closes at once, no transitions), the Cards Display setting, the
  carousel's QA findings, its next and previous buttons and whole text on Show all, and the carousel rest plan
  (`plans/2026-12-02-carousel-rest-and-image-fill.md`, approved by the owner, sent to PM 0.19.8): images fill their items, every layout
  rests with a whole item at the left, the previous item's 8 px strip hidden at rest, nothing else clipped. It replaces #1363's clip, as
  the leaving slide-out the owner placed in 0.19.8. New tokens and classes follow 0.19.10's scheme (0.19.10 plan, decided item 5).
- **0.19.9** (goal approved): thirteen batches of one area each, `plans/2026-12-02-0-19-9.md`. Each batch has its own new PM (Sonnet,
  effort high), which the Architect starts when the owner has approved the batch before it on staging. The first starts after the owner
  has released 0.19.8.
- **0.19.10:** conversion only (names), after 0.19.9.
- **0.19.11:** Venus, the store apps and Sara's app take the new names; `fix/checks-non-material-themes`, `morpheme-apps` #49, Sara's #22.
- 0.19.12 is gone: its Material 3 values are 0.19.9's batches 1 to 3.

## Open

- The carousel rest plan is with PM 0.19.8 for the carousel dev; any M3 conflict the dev finds comes to the Architect through the PM.
- The two docs pull requests above.
- The skills session's draft, which goes to the owner.
- The next Material 3 review, after 0.19.8 and 0.19.9 (owner, 1 Dec 2026: "Let's focus on 0.19.8 and 0.19.9 and then make another
  review"). The register is `specs/2026-12-01-m3-gap-register.md`.
