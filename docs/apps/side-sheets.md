# Side sheets from an app

Your app opens a side sheet of its own, like a shop's cart

An app can open its own [modal side sheet](../components/side-sheet/modal.md), such as a shop's cart that opens from the right. The app's `editor.ts` registers the sheet with a name and the app's block that fills it. The app also adds a Button block that a writer places in the right area of an app bar, and the button opens the sheet. The sheet is the theme's side sheet, so the app adds no component. On a compact window only one modal is open at a time: opening the cart closes the menu, and the other way round. The menu stays the navigation rail, which opens from the side its block's `side` names.

## Read more

- [Apps](overview.md), for what an app is and what it can add

## What's missing

None.

## Open questions

None.
