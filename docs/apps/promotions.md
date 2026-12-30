# Promotions from an app

Your app adds promotions, ready-made blocks that ask visitors to act, like a newsletter sign-up

The `index.tsx` of a newsletter app's sign-up, in `src/apps/newsletter/blocks/signup/`:

```tsx
import { defineBlock } from '@morphemecms/cms/src/blocks';
import { materialIcon } from '@morphemecms/cms/src/icon';

export default defineBlock({
  promotion: true,
  label: 'Newsletter sign-up',
  hint: 'A form that asks for an email address',
  icon: materialIcon('mail'),
  componentType: 'BasicDialog',
  allowedBlocks: ['form', 'text', 'media'],
  requiredBlocks: ['form'],
  fields: [
    { name: 'name', label: 'Headline', type: 'string', required: true },
    { name: 'description', label: 'Text', type: 'text' },
  ],
});
```

An app is never a promotion itself. It provides one or more promotion blocks, next to its other blocks, and each follows the same rules as Morpheme's own. See [Promotions](../data/globals.md#promotions).

## Make a promotion

1. Add a block to your app, with the same files as any other. See [Add the files](../develop/blocks.md#add-the-files)
2. Set `promotion` to `true`, so the block is offered as a new promotion and never in the insert menu
3. Name the component that shows it in `componentType`: `BasicDialog`, `StandardBottomSheet`, or `ModalBottomSheet`
4. List the blocks a person may put inside it in `allowedBlocks`, and the ones it can't be without in `requiredBlocks`. Leave both out to lock it
5. Add a field for each piece of content, with schema.org's names
6. In `View.tsx`, draw what's inside, from [components](../develop/blocks.md#build-from-components)

## What Morpheme does

- **The surface:** Morpheme draws the dialog or the bottom sheet around your view, and opens and closes it. Your block makes no dialog of its own
- **The shared settings:** every promotion has the pages it shows on, its background color, and, when it opens, `openOn` and `openAt`. Don't add fields for them
- **The checks:** a save refuses a block that isn't in `allowedBlocks`

## What your block decides

- **The look and the place:** your block sets how the promotion looks and where it sits, and the person doesn't choose. Take every design value from the theme's [design tokens](../foundations/design-tokens.md)
- **A special look:** make it a block of its own, like a Black Friday sign-up next to the ordinary one
- **A block from another app:** name it in full, like `events/signup`. When you require it, name its app in [`requires`](app-json.md#optional-fields)
- **A script:** what acts in the browser, like an outside booking calendar, is a [component](components.md#components-from-an-app) of your app, never the block

## When the app is turned off

Its promotions stop showing, and leave no empty dialog or sheet. What a person filled in stays, and shows again when the app is back.

## Read more

- [Apps](overview.md), for what an app is and what it can add
- [Promotions](../data/globals.md#promotions), for what a promotion stores and where it shows
- [Promotion blocks](../develop/blocks.md#promotion-blocks), for which blocks go inside one
- [Dialog](../components/dialog/overview.md) and [Bottom sheet](../components/bottom-sheet/overview.md), the components that show a promotion

## What's missing

- How `View.tsx` places the blocks inside the promotion
- How the app's `check-page.md` draws a promotion

## Open questions

None.
