# Menu block

The Menu block shows one of your menus as a row of tabs in the header, with drop-downs you can switch on

- Inserted as **Menu** in the header
- Shows any menu from your list of menus
- A long menu scrolls sideways
- Drop-downs show each page's sub-pages
- It goes in an app bar's center area

## What it is

| Part | Value |
| :--- | :--- |
| Kind | Special: an `ItemList` that reads a menu. It never changes into another block |
| Insert menu | **Menu** |
| Components | [Tabs](../../../components/tabs/overview.md), and [Menu](../../../components/menu/overview.md) for drop-downs |
| `componentType` | `MenuTabs` |
| Dynamic | Always. Its entries are the menu's items |

## How it shows a menu

- **Tabs:** one tab for each top-level item, with the item's label, and a link to its page or address when it has one. The tab of the page you're on is chosen and scrolled into view
- **No link:** the tab of an item with sub-pages and no page or address opens its drop-down, also where drop-downs are off
- **New tab:** an item with `opensInNewTab` has the `open_in_new` icon after its label, on its tab and in a drop-down
- **Scrolling:** when the tabs don't fit, the row scrolls sideways
- **Drop-downs:** off until you switch them on. With `dropDowns`, an item with a link and sub-pages has a button beside its tab that opens a menu of them, and a level below that opens as a submenu
- **Per breakpoint:** you choose from which [breakpoint](data.md#breakpoints) up the drop-downs show, like expanded

## When to use it

1. Use **Menu** to put a menu in the header, like the pages visitors use most
2. Use [Tabs](../tabs/overview.md) to link a few pages you pick in the block itself
3. Use a [navigation rail or sidebar](../../../components/navigation-rail/overview.md) for all the pages of a site, at its side

## Example

A Menu block that shows the main menu, with drop-downs from expanded up, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "m6c2",
  "componentType": "MenuTabs",
  "entryMode": "dynamic",
  "source": { "@id": "k7d2" },
  "dropDowns": false,
  "breakpoints": {
    "expanded": {
      "dropDowns": true
    }
  }
}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and how to make one
- [App bar](../../../components/app-bar/overview.md#blocks), for where the block goes

## What's missing

None.

## Open questions

- Can a drop-down be a wide menu with a column for each sub-page, like the header's `nesting: Panel`?
- Do the tabs and drop-downs show each item's `icon`?
