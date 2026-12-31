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
  allowedFormFields: ['email', 'consent', 'name'],
  requiredFormFields: ['email', 'consent'],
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
3. Name the component that shows it in `componentType`, like `BasicDialog`. [Morpheme's promotions](../data/globals.md#morphemes-promotions) lists them
4. List the blocks a person may put inside it in `allowedBlocks`, and the ones it can't be without in `requiredBlocks`. Leave both out to lock it
5. List the form fields your app can't work without in `requiredFormFields`, like the email address and the consent of a sign-up. When it can use only some fields, list those in `allowedFormFields`, so nobody adds another
6. Add a field for each piece of content, with schema.org's names
7. In `View.tsx`, draw the box and what's inside it, from [components](../develop/blocks.md#build-from-components)

## What Morpheme does

- **The hook:** Morpheme gives your view an empty place to draw in, with the promotion's `@id` as its `id`, and opens and closes it. For a `BasicDialog` or a `ModalBottomSheet`, that place is a `dialog` element over the page, which Morpheme dims. The promotion's `name` names the `dialog`, and its `description` describes it, so give your block both fields and make `name` required
- **The common rules:** every promotion block, Morpheme's and yours, follows the same rules. Morpheme's code for them draws nothing, so don't build them again or add fields for them:
  - **Pages:** it shows by itself only on the pages the person chose
  - **Same place:** when two promotions want the same place, the one chosen for the page wins, then the one chosen by tag, then the one for every page. Between two chosen the same way, the one published last wins. The place follows from `componentType`
  - **The page its button opens:** it isn't there, unless the person turns on `showOnTarget`
  - **Start and end:** before its publish time and after its unpublish time, it isn't in the page a visitor gets, and neither is a button that opens it
  - **Opening:** a `BasicDialog` has `openOn` and `openAt`, where the person chooses whether it opens by itself or from a button. It never opens by itself while the cookie banner or another dialog is open, or again for a visitor who closed it. A `ModalBottomSheet` opens only from a button. Any button on the site can open either one, with `#` and the promotion's `@id` as its `target`, like `#g1h2`. It opens in place, without a reload. When the button is inside another promotion that's open, that one closes first
  - **Closing:** a `BasicDialog` or a `Banner` that a visitor closes on one page is closed on every page of the site. A `StandardBottomSheet` and an action button can't be closed. A `ModalBottomSheet` closes when the visitor is done, and its button opens it again
  - **After closing:** a `BasicDialog` has `reopenLabel`, the text of a button that opens it again. It's off until the person turns it on
  - **Scrolling:** a promotion that stays on the page moves out of sight as the visitor scrolls down, and comes back as they scroll up
- **The checks:** a save refuses a block that isn't in `allowedBlocks`, a form without a field in `requiredFormFields`, and a form with a field that isn't in `allowedFormFields`

## What your block decides

- **The box:** its size, its shape, and everything in it, up to the whole screen. For the standard look, give your box the classes of the [dialog](../components/dialog/code.md) or the [bottom sheet](../components/bottom-sheet/code.md), on a `div` inside Morpheme's `dialog`. See [What the visitor gets](#what-the-visitor-gets)
- **The look and the place:** your block sets how the promotion looks, and its `componentType` where it sits, and the person doesn't choose. Take every design value from the theme's [design tokens](../foundations/design-tokens.md)
- **A special look:** make it a block of its own, like a Black Friday sign-up next to the ordinary one
- **A block from another app:** name it in full, like `events/signup`. When you require it, name its app in [`requires`](app-json.md#optional-fields)
- **A close button:** Morpheme draws none in your box, so you decide whether it has one. Escape always closes a `BasicDialog` or a `ModalBottomSheet`, and a tap outside closes a `ModalBottomSheet`
- **A button that closes it:** a [button](../components/button/overview.md) in your box, like **No thanks**, has `type="button"`, `command="close"`, and `commandfor` with the promotion's `@id`. In a `Banner`, which isn't a `dialog`, the command is `--close`. Morpheme remembers that the visitor closed it, so you need no script
- **When the visitor is done:** a [form](../components/form/overview.md) that's sent tells Morpheme itself. A component of yours that does the job instead, like a booking calendar, sends the event `promotion:done` from its element, with `bubbles` set to `true`. The promotion then doesn't open by itself again, and its `reopenLabel` button goes away. Morpheme sends `promotion:open` to the `dialog` around your box each time it opens, so the component can wait with loading until then
- **A script:** what acts in the browser, like an outside booking calendar, is a [component](components.md#components-from-an-app) of your app, never the block

## What the visitor gets

The sign-up at the top of this page, as HTML. Morpheme makes the `dialog`, and your view makes what's inside it:

```html
<dialog id="g1h2" role="alertdialog" aria-label="10% off your first order" aria-description="Sign up and save on your first order.">
  <div class="mo-dialog">
    <h2 class="mo-dialog__headline">10% off your first order</h2>
    <p class="mo-dialog__supporting-text">Sign up and save on your first order.</p>
    <!-- The form inside the promotion -->
    <div class="mo-dialog__actions">
      <button type="button" class="mo-button mo-button--text" command="close" commandfor="g1h2">No thanks</button>
    </div>
  </div>
</dialog>
```

## When the app is turned off

Its promotions stop showing, and so do the buttons that open them. They leave no empty dialog or sheet. What a person filled in stays, and shows again when the app is back.

## Read more

- [Apps](overview.md), for what an app is and what it can add
- [Promotions](../data/globals.md#promotions), for what a promotion stores and where it shows
- [Promotion blocks](../develop/blocks.md#promotion-blocks), for which blocks go inside one
- [Dialog](../components/dialog/overview.md) and [Bottom sheet](../components/bottom-sheet/overview.md), the components that show a promotion

## What's missing

- How `View.tsx` places the blocks inside the promotion
- How an app's action button chooses its size, and changes to a FAB menu with more actions
- Whether a sent form or `promotion:done` closes the promotion, or it stays and shows a confirmation text
- What the form in a new promotion starts with
- How the app's `check-page.md` draws a promotion

## Open questions

None.
