# Side sheets from an app

Your app opens a side sheet of its own, like a shop's cart

An app can open its own [modal side sheet](../components/side-sheet/modal.md), such as a shop's cart that opens from the right. The sheet is the theme's side sheet, so the app adds no component.

1. In `editor.ts`, register the sheet with a name and the app's block that fills it
2. Add a Button block to the app. The button opens the sheet
3. A writer places the button in the right area of an app bar

## Next to the menu

- **One at a time:** on a compact window only one modal is open at a time. Opening the cart closes the menu, and opening the menu closes the cart
- **The menu's side:** the menu stays the navigation rail, which opens from the side its block's `side` names

## Read more

- [Apps](overview.md), for what an app is and what it can add

## What's missing

None.

## Open questions

None.
