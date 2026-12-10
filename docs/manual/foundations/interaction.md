# Interaction

How a part responds to a pointer, a finger and a keyboard: states, gestures, inputs and selection, as Material 3 prints them and the CMS applies them.

## Overview

Material 3 has six states for a component: enabled, disabled, hover, focused, pressed and dragged. A state shows as a state layer, a semi-transparent overlay in the content's colour. [M3: foundations/interaction/states/overview]

## Specs

**State layers** [M3: states/state-layers, states/applying-states]

| State | Opacity token | Value |
| :--- | :--- | :--- |
| Hover | `--mo-sys-state-hover-state-layer-opacity` | 0.08 |
| Focus | `--mo-sys-state-focus-state-layer-opacity` | 0.10 |
| Pressed | `--mo-sys-state-pressed-state-layer-opacity` | 0.10 |
| Dragged | `--mo-sys-state-dragged-state-layer-opacity` | 0.16 |
| Disabled | `--mo-sys-state-disabled-state-layer-opacity` | 0.38 (of the content, as the component's disabled tokens print) |

- The state layer is 40 dp, and the touch target is 48 dp. Colours and opacities live in the component's tokens, never in a rule (see [design-tokens](design-tokens.md)).
- Disabled is not inherited by app bars, badges, dialogs, FABs, menus, navigation, sheets, tabs and tooltips. Hover is not inherited by app bars, badges, dialogs, menus, navigation, sheets and tabs. [M3: states/applying-states]

**Gestures** [M3: foundations/interaction/gestures]: tap, double tap, long press, scroll and pan, swipe, drag, pick up and move, pinch, compound gestures, and predictive back for the bottom sheet, navigation bar, navigation rail, search bar and side sheet.

**Inputs** [M3: foundations/interaction/inputs]: a secondary click opens a context menu; hover can show a tooltip; the cursor is a pointer over a link, a resize arrow on a resizer and an I-beam on text; `Tab` moves focus in a logical order with a visible focus ring; `Escape` dismisses a modal, removes focus indicators and clears the text cursor but not typed text; `Enter` and `Space` press a button; a wheel or trackpad scrolls sideways where content does.

**Selection** [M3: foundations/interaction/selection]: a selected item shows a check mark, a checkbox or a surface colour. A selected destination in a navigation bar, drawer, rail or tab shows an active indicator. On touch, a long press enters selection mode. With a mouse, checkboxes show at all times when selection is the main activity, and on hover when it is secondary. Long press and drag is not used for batch selection where it already means pick up and move.

## Guidelines

1. **States are tokens.** A state only switches the component's current-value tokens; one rule paints the state layer. Hover, focus and pressed never apply to a disabled part. [Plan `2026-12-04-token-pattern`, rule 5; M3: applying-states ("Disabled components can't be focused, dragged, or pressed")]
2. **Hover is M3's 8 %.** A 5 % or 6 % hover is a bug. [`docs/material-deviations.md`, *Not deviations*]
3. **Targets are 48 dp for a mouse too.** A part lower than `--mo-sys-target-size` gets an invisible area down from its middle. In a group the area stops half way to the next part, so a tap never lands on the wrong control. A list row is never lower than the target. [M3: density, icon-buttons/specs; `docs/material-deviations.md` DN3, DN4; Architect, 3 Dec 2026]
4. **A right click opens the browser's own menu** everywhere in the editor. The editor draws no context menu. [Owner, 13 Nov 2026: "So we keep the no right click menu"; `docs/material-deviations.md` P2, kept 21 Nov 2026]
5. **A block moves with its drag handle at once,** with no long press, in the page editor. A keyboard or screen reader user moves a block with Move up and Move down. [Owner, 14 Nov 2026; `docs/material-deviations.md` BH1; moved to 0.23 on 27 Nov 2026]
6. **Selecting several blocks** works with a long press on the handle, `Space` on a focused card, or *Select* in its menu; a tap or click adds or removes a block; `Escape` or the cross ends selection. [Owner, 14 Nov 2026; `docs/material-deviations.md` SEL1]
7. **Motion respects the visitor.** Transitions use the scheme's springs and are off for reduced motion. Hover, focus and press show feedback on every action. [MWG `motion`, `natural-interactions`; see [customization](customization.md)]
8. **Native first.** Dialogs, popovers and details use the browser's own elements, so focus, `Escape` and the top layer work without code. [MWG `html`, `natural-interactions`]

## Accessibility

No WCAG rule until the base theme. See [accessibility](accessibility.md).

Checked: 9 Dec 2026 · M3: https://m3.material.io/foundations/interaction/states/overview, /states/state-layers, /states/applying-states, /gestures, /inputs, /selection · MWG: `natural-interactions`, `motion`, `html` · Every site: every site and theme gets the same states and target sizes; a theme changes state-layer values only.
