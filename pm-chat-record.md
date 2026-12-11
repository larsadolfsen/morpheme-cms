# PM chat record: feature/docs

This is the record of the owner's messages to the PM session `session_01GGzusR9EJDE7bNUmCqFAea` on 2026-12-10 and 2026-12-11. The messages and times (UTC) come from the session transcript. Each message is verbatim. The line after it says what the PM did or decided in reply.

The session was started on 2026-12-10 at 21:27 by the old Project Lead (PL), not by the owner. Until the owner spoke directly at 04:35 on 2026-12-11, every instruction came from the PL or from other sessions. That includes owner approvals that the PL relayed and the PM never saw from the owner.

## Messages

**2026-12-11 04:35:09**

> [Request interrupted by user]

The owner declined the PM's message to the old PL, which listed three mismatches between the docs and the code. The PM didn't resend it and asked the owner what to do.

**2026-12-11 04:35:18**

> [Request interrupted by user]

The owner declined the PM's two `interrupt_session` calls on the Card dev and the List dev, made after the old PL's "stop all" relay. The PM didn't interrupt them and asked the owner what to do.

**2026-12-11 05:30:56**

> You are only allowed to document features already in morpheme and not to invent you own eg expressive list

The PM passed the rule to both devs and made it part of every brief.

**2026-12-11 05:33:43**

> We will change towards schema instead of the old names.
>
> unset should be called outlined. We follow md3 names om components. Look them up

The PM passed it on: data names move to schema.org, the empty value is called `outlined`, and component names come from Material 3's live tabs.

**2026-12-11 05:34:12**

> Data uses schema
> Css and what the user see uses md3

The PM recorded it as the source rule and passed it on.

**2026-12-11 05:34:34**

> Code uses web guidamce

The PM recorded Google's Modern Web Guidance as the source for code and passed it on.

**2026-12-11 05:35:06**

> Start a Review session reviewing all docs

The PM started the read-only Review session `session_01GGzusNjwkzwnv6mM8qpSLp`, which audits every page against the code, Material 3, schema.org and Modern Web Guidance.

**2026-12-11 05:36:26**

> The documentation should comply with md3 all was sessions you start must check this. There is no PL. You answer only to me

The PM stopped treating any PL as an authority and sent the Review session a Material 3 addendum. From then on, every brief included the live Material 3 check.

**2026-12-11 05:36:52**

> All qa. Sessions you start check if we comply with md3

The PM added the Material 3 check to every QA brief.

**2026-12-11 05:37:15**

> 1 explain

The PM explained question 1, the stored name for the style or layout choice: option 1 `variant`, option 2 keep the code's `design` and `layout`, option 3 `additionalType`. It recommended option 1.

**2026-12-11 05:37:28**

> 2 yes

The PM took option 2, the code's `design` and `layout`, and sent both devs a "go" for one rewrite each. The owner replaced this at 05:38:35.

**2026-12-11 05:38:00**

> 3 no, it is not a md3 list
> Isn't Google schema added to the project

The PM told the List dev to remove the Expressive list page, its `llms.txt` line and every mention of it. It answered that `schema-dts` is in `package.json:192`, but that it found no import of it in `src` or `theme`.

**2026-12-11 05:38:35**

> [Request interrupted by user]
> Let's use variant

The PM switched to `variant` as the stored field. That replaced "2 yes". It sent both devs the change and stopped QA on the old head.

**2026-12-11 05:39:03** (sent while the PM was working)

> Read Claude. Md

The PM re-read `CLAUDE.md`.

**2026-12-11 05:40:29**

> So we use type instead of variant? Is that more correct?

The PM read schema.org live. It found no `type` term (only `@type`) and no term for a style or layout. It recommended `variant`, as Material 3's word for it.

**2026-12-11 05:42:29**

> Should all our item in regard to schema be considered lists?

The PM read schema.org's `ItemList`. It answered that item blocks fit a list, but that Steps, Table and Buttons have types of their own, and asked a question.

**2026-12-11 05:42:42**

> It is a list of data

The PM recorded that every block is an `ItemList`, including Steps, Table, Buttons and the expandable list.

**2026-12-11 05:45:00**

> 1 yes
> 2 we should comply with md3. Do we do this?
> 3 what does item list schema say

The PM recorded the docs as describing the `ItemList` model as the target, released both devs from their hold, and sent them the Material 3 findings. It showed that the code's token names follow Material 3 (`--mo-sys-*`, `--mo-comp-*`), while the docs and the `material-3` skill drop `sys` and `comp`. It listed the properties of `ItemList` and `ListItem` from schema.org.

**2026-12-11 05:47:47**

> We follow md3 token names. Understand

The PM planned a separate PR that renames the docs' tokens to Material 3's names with the `--mo-` prefix.

**2026-12-11 05:48:04**

> We just change the prefix

The PM recorded the rule that only the `md` prefix changes, to `mo`. It noted that the code already does this, and pointed out tokens such as `--mo-comp-card-gap` that are Morpheme's own.

**2026-12-11 05:48:59**

> What is the doc problem. Do we have md components we don't have

The PM summed up the doc problem from the Review session's findings. It asked the Review session to compare Material 3's components index with the code and the docs.

**2026-12-11 05:52:40**

> Okay, I want the docs to match md3. The only components not md3 is price and testimonials. Ignore those. Grid is not a component in md3 but under layouts.
>
> I want the schema data model to be documented
>
> I want all md3. Components, styles and layouts documented including how they should be implemented in morpheme.
>
> If something is wrong or you have a question add a note at the bottom of the documentation

The PM made a plan of about ten more PRs: the data model, tokens, styles, layouts and the 32 missing components. It noted that the components index (read by the Review session at 05:41) also has no Table, Steps or Expandable list.

**2026-12-11 05:53:35**

> What md3 component are missing

The PM listed the 32 of 36 Material 3 components that have no docs page, from the Review session's comparison.

**2026-12-11 05:53:48**

> Save these decision in a doc file

The PM wrote `.claude/skills/docs/decisions.md` and opened PR #1665 into `feature/docs`.

**2026-12-11 05:54:59**

> Write all the docs. Remember that variants eg. Basic and segmented lists may have a unique components because of user behavior, but still be variants

The PM added the variant rule to #1665, told the List dev, and kept to the two-session limit for the remaining tasks.

**2026-12-11 05:55:32**

> I'm the documentation that should have there own page

The PM asked whether this meant variant pages, a decisions page on morpheme.dev, or something else.

**2026-12-11 05:56:20**

> 1+2

The PM confirmed that every variant has its own page, and added `docs/foundations/decisions.md` with its `llms.txt` line to #1665.

**2026-12-11 05:58:27**

> Write a handover

The PM wrote a handover file in its scratchpad. When the new PM (`session_01GGzusNExkR38eDsmuzxubJ`) asked, it sent that session a handover checked against the live state, unsubscribed from #1660, #1661 and #1665, and stopped.

The owner also ran two commands in the session: `/autocompact 1000000` at 05:40:29 and `/model claude-opus-5-5` at 05:50:12.

## Decisions

| Decision | Owner's words |
| :--- | :--- |
| Data names follow schema.org. | "Data uses schema" and "We will change towards schema instead of the old names." |
| CSS and what a person sees follow Material 3. | "Css and what the user see uses md3" |
| Code follows Google's Modern Web Guidance. | "Code uses web guidamce" |
| Components use Material 3's names, looked up live. | "We follow md3 names om components. Look them up" |
| The empty stored value is called `outlined`. | "unset should be called outlined." |
| The style or layout choice is stored in `variant`. This replaced "2 yes". | "Let's use variant" |
| Document nothing that Morpheme or Material 3 doesn't have. | "You are only allowed to document features already in morpheme and not to invent you own eg expressive list" |
| No Expressive list. | "3 no, it is not a md3 list" |
| Every block is a list of data, a schema.org `ItemList`. | "It is a list of data" |
| The docs describe the `ItemList` model as the target. | "1 yes" (at 05:45:00, to the question of target or current state) and "I want the schema data model to be documented" |
| Tokens use Material 3's names with only the prefix changed. | "We follow md3 token names. Understand" and "We just change the prefix" |
| Document every Material 3 component, style and layout, and how Morpheme implements it. | "I want all md3. Components, styles and layouts documented including how they should be implemented in morpheme." and "Write all the docs." |
| No pages for price cards and testimonials. | "The only components not md3 is price and testimonials. Ignore those." |
| A grid is a layout, not a component. | "Grid is not a component in md3 but under layouts." |
| A variant with its own component is still a variant. | "variants eg. Basic and segmented lists may have a unique components because of user behavior, but still be variants" |
| Variants and the decisions have their own pages. | "1+2" |
| Problems and questions go in a note at the bottom of the page. | "If something is wrong or you have a question add a note at the bottom of the documentation" |
| Every session and every QA checks Material 3 compliance. | "The documentation should comply with md3 all was sessions you start must check this." and "All qa. Sessions you start check if we comply with md3" |
| There is no PL, and the PM answers to the owner. | "There is no PL. You answer only to me" |
| A Review session reviews all docs. | "Start a Review session reviewing all docs" |
| The decisions are saved in a file. | "Save these decision in a doc file" |
