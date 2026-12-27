# Widgets from an app

Your app adds widgets to the editor's start screen

The app's `editor.ts` lists each widget under `widgets`:

| Field | Holds |
| :--- | :--- |
| `label`, `hint`, `icon` | What the person sees when they add the widget |
| `size` | `small` or `full` (default). A `small` widget takes one cell of the grid, which is square on a phone and twice as wide from a medium window. A `full` widget takes the whole width |
| `settings` | The fields a person sets when they add the widget, like an app's settings |
| `component` | Draws the widget's content |

- **The card is the editor's:** the editor draws the widget's [outlined card](../components/card/outlined.md), so every widget has the same corners, spacing, and colors
- **The content is yours:** the component draws only a title, one fact in a large type size, and the one action that comes next. The action is a [button](../components/button/overview.md), not a text link
- **The site's own data:** that's what a widget shows
- **No advertising:** it never shows ads, sponsored content, or promotion of the app, its publisher, or anyone else
- **Each person chooses:** they decide which widgets their start screen has, and in which order
- **Except when something fails:** when a [task](../gateway/incoming.md#tasks) has failed for 24 hours, the editor names it in a card above everyone's widgets. The card goes away when the task works again, or when someone closes it, which hides it for everyone

## Read more

- [Apps](overview.md), for what an app is and what it can add

## What's missing

None.

## Open questions

None.
