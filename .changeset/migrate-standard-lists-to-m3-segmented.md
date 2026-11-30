---
'@morphemecms/cms': patch
---

Migrate standard lists in editor screens to M3 Expressive Segmented Lists

Replace plainListClass with listClass throughout the codebase to use segmented lists instead of standard flat lists. This aligns with Material Design 3 Expressive guidelines.

## Files Changed

- src/AccountRow.tsx
- src/AddWidget.tsx
- src/AppConnection.tsx
- src/AppList.tsx
- src/Assistants.tsx
- src/BlockDialog.tsx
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

## Changes Made

1. Updated imports to use `listClass` instead of `plainListClass`
2. Fixed duplicate import in BlockSettings.tsx
3. Fixed JSX syntax error in PagePicker.tsx
4. Replaced raw `<ul>` tags with proper list rendering using `listClass`
5. All changes maintain existing functionality while upgrading to M3 segmented lists