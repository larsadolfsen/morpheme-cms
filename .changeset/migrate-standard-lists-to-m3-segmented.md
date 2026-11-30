---
'@morphemecms/cms': patch
---

Migrate standard lists in editor screens to M3 Expressive Segmented Lists

Replaced `plainListClass` with `listClass` throughout the codebase to use segmented lists as per M3 Expressive specifications. Updated the following files:

- src/AccountRow.tsx
- src/AddWidget.tsx
- src/AppConnection.tsx
- src/AppList.tsx
- src/Assistants.tsx
- src/BlockSettings.tsx
- src/CmsPage.tsx
- src/FirstRun.tsx
- src/Library.tsx
- src/PagePicker.tsx
- src/ShortcutsSheet.tsx
- src/StoreConnectedRow.tsx
- src/ThemeStore.tsx
- src/UpdatesNotice.tsx
- src/widgets/continue.tsx
- src/widgets/unfinished.tsx
- src/Parts.tsx
- src/BlockDialog.tsx

All lists now render with proper segmented list styling including:
- Surface containers for each item
- Subtle vertical gaps between items
- Shape morphing with large outer corners and small inner corners
- Proper padding and spacing
- Support for M3 state layers (hover, focus, pressed, selected)
