---
name: patterns
description: Use before you write or split code - "pattern", "component", "hook", "store", "state", "storage", "registry", "undo", "refactor", "split". The well-known design patterns all Morpheme code uses, instead of a home-made solution.
---

# Patterns

Simple code is code a reader already knows. Before you invent a structure, find it below. If none fits, say so in the pull request and use the plainest code that works. A new pattern needs the owner's yes.

Sources by area stay as in `CLAUDE.md`: Modern Web Guidance for web code (skill `modern-web-guidance`), Material 3 for UI (skill `material-3`), the Google TypeScript Style Guide for names. This page covers how code is structured. Components are atomic: one job each, composed upward, no size cap (skill `decompose` for slices).

## Layers

The editor and the sites are built from one model: tokens, then components (fixed, Material 3), then blocks (built from one or more components), then layouts (Material 3's canonical layouts). Every site page and editor screen is a layout plus blocks, editor tools included. A block is a pattern users recognise as one thing, never a technical split. Nothing backend ever ships to a site: backend-only components and blocks live in their own folder that site code may never import, and blocks load lazily per screen. A backend-only block or component carries a `backend` marker in its own definition, and the marker and the folder must always match: the build fails on a marked block outside the backend folder, including in site code, and on anything in the backend folder without the marker (a build check is to enforce it). Reuse before you create. See [layers](../../../docs/develop/layers.md).

## Pick one

| You need | Pattern | Real example |
| :--- | :--- | :--- |
| A piece of UI | Composition | `theme/ui/Card.tsx` |
| A block that shows data | View model plus presentational view | `src/standard/cards/view.ts`, `theme/blocks/cards/View.tsx` |
| A list of things that can grow | Registry | `src/registry.tsx` |
| Logic a component needs | Hook | `src/useAutosave.ts` |
| Data many components read | Context plus a hook | `src/startData.ts` |
| Rules without a screen | Pure function, test beside it | `src/standard/cards/cut.mjs` |
| A call to the outside | Adapter, injected | `src/dashboardStore.ts`, `lib/storage/connection.mjs` |
| Data from outside | Validate once at the edge | `validDashboard` |
| State with several transitions | Reducer | none yet in the code; this is the pattern to use |
| State shared outside React | Store with `useSyncExternalStore` | `src/menuOpen.ts` |
| Undo and redo | Command: one step per change | `src/liveSheet.mjs` |
| Anything that loads or saves | State machine: a union of states | `AutosaveState` |

## Composition

A component does one job and takes its parts as props or children. A larger piece is made of smaller ones, never of a bigger switch.

```tsx
<Card kind="filled" headline={name} media={<CardMedia ratio={1.5}>{image}</CardMedia>} />
```

Use the `mo-` component before you write a new one (skill `conventions`). Variants are props that become BEM modifiers.

## View model and view

The editor and a site draw the same block, so the data is shaped once, apart from markup. `viewOf(props, data)` is a pure function that returns what to draw, or `null`. The view only draws it.

```ts
export const viewOf = (props: Props, data: BlockData): CardsView | null => (items.length ? { items } : null);
```

```tsx
export default function Cards({ view }: { view: CardsView }) {
  return <LinkCards items={view.items} />;
}
```

## Registry

A new block, app or theme is one folder the registry finds, never a line in a central `switch`. Adding one touches nothing that exists.

```ts
const standard = import.meta.glob<{ default: BlockDefinition }>('./standard/*/index.tsx', { eager: true });
```

## Hook and context

Logic that has state or effects goes in a `useX` hook, and the component keeps only markup. A hook outside its provider fails loudly.

```ts
export function useStartData(): StartData {
  const data = useContext(StartDataContext);
  if (!data) throw new Error('useStartData: no StartDataContext.Provider above this widget');
  return data;
}
```

## Pure function

What can be decided without React or the DOM goes in a `.mjs` file with a `.test.mjs` beside it. It returns a value and changes nothing.

## Adapter

Nothing calls out directly. The CMS reaches storage, media, auth, email, backup and deploy through the gateway's typed contract, and any other outside call through `gateway.api.fetch`. Code takes the call as a parameter, so a test or another host can swap it, and no provider is named in the code (skill `conventions`, "The gateway").

```ts
export async function loadDashboard(ask: typeof fetch = (input, init) => fetch(input, init)) {
  const res = await ask('/api/dashboard', { cache: 'no-store' });
}
```

## Validate at the edge

Check data once, where it enters (a response, a file, a setting). Inside, trust the type. Return the typed value or `null`; never repeat the check deeper in.

```ts
const dashboard = validDashboard(stored);
if (!dashboard) throw new Error('The stored dashboard is not valid');
```

## Reducer

When one state changes in more than two ways, write one `reducer(state, action)` with a union of actions instead of several `useState` setters that must move together.

```ts
type Action = { type: 'add'; id: string } | { type: 'remove'; id: string };
const reducer = (items: string[], action: Action) =>
  action.type === 'add' ? [...items, action.id] : items.filter((id) => id !== action.id);
```

## Store

State that lives outside React (a pane, the current selection) is a small module with `subscribe` and `snapshot`, read with `useSyncExternalStore`. Never copy it into `useState`.

## Command

Undo and redo record each change as one step you can apply and reverse. A change that spans fields is one step with one group, as in `sheetSteps`. Don't build a second history beside the editor's.

## State machine

A thing that loads or saves has a named state, never several booleans.

```ts
export type AutosaveState = 'saving' | 'saved' | 'notSaved';
```

Write the allowed moves in one place, and make the view a function of the state.

## Not here

- Accessibility and WCAG are not part of a change yet. The base theme will get them, and WCAG will later be used to review and rate themes.
- No pattern for its own sake: `CLAUDE.md` forbids an interface, factory or option for a single use. Take the pattern when there are two real uses, or when the table above names the need.
