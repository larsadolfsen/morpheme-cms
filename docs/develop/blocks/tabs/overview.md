# Tabs block

The Tabs block shows pages you pick, a content type, or one of your menus as a row of tabs, with the tab of the page you're on chosen

- Inserted as **Primary tabs** or **Secondary tabs**, in the Buttons group
- Shows pages you pick, a content type, like your newest posts, or a saved menu
- Each tab is a link, and the tab of the page you're on is chosen
- A saved menu can show each page's sub-pages in submenus
- It goes in a page or in an app bar's center area

## What it is

| Part | Value |
| :--- | :--- |
| Kind | Entries. See [Kinds of blocks](../../blocks.md#kinds-of-blocks) |
| Insert menu | **Primary tabs** and **Secondary tabs**, in the Buttons group |
| Components | [Tabs](../../../components/tabs/overview.md), and [Menu](../../../components/menu/overview.md) for submenus |
| `componentType` | `PrimaryTabs` or `SecondaryTabs`. See [the variants](../../../components/tabs/overview.md#variants) |
| Dynamic | Yes, from a content type or a saved menu. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |

The block holds the data and the settings, and the tabs component draws it, so the block changes into any other entries block without losing an entry.

## What it shows

- **Pages you pick:** a static block has its own tabs, each a link to a page, with a label and an icon. Put the same block on each page so the tabs stay in place
- **A content type:** a dynamic block shows one tab for each entry it reads, like your newest posts
- **A saved menu:** a dynamic block shows one tab for each top-level item of the menu, with the item's label, and a link to its page or address when it has one
- **Icons:** on primary tabs, **Show icons** shows each tab's icon above its label, and you can switch it off. The tabs show the icons there are, also when some have none, so you see what you chose. Secondary tabs have no icons
- **Scrolling:** when the tabs don't fit, the row scrolls sideways, and the chosen tab is scrolled into view

## With a saved menu

- **New tab:** an item with `opensInNewTab` has the `open_in_new` icon after its label, on its tab and in a submenu
- **Submenus:** off until you switch on **Show submenus**. With it on, an item with a link and sub-pages has a button beside its tab that opens its submenu, and a level below that opens as a submenu of its own
- **No link, submenus on:** the tab of an item with sub-pages and no page or address opens its submenu
- **No link, submenus off:** an item with no page or address of its own is hidden in this block
- **Per breakpoint:** you choose from which [breakpoint](data.md#breakpoints) up the submenus show, like expanded. Where they're off, an item with no page or address is hidden

## When to use it

1. Use **Tabs** to link a few pages that belong together, like the parts of one guide
2. Use **Tabs** with a saved menu to put a menu in the header, like the pages visitors use most
3. Use a [navigation rail or sidebar](../../../components/navigation-rail/overview.md) for all the pages of a site, at its side
4. Use [Buttons](../buttons/overview.md) to prompt an action rather than to move between sibling pages
5. Use secondary tabs only below primary tabs, to split one page further

## Example

A tabs block, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b7t3",
  "componentType": "PrimaryTabs",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "t1q8",
      "position": 1,
      "name": "Overview",
      "icon": "info",
      "item": {
        "@id": "p8x2k"
      }
    },
    {
      "@type": "ListItem",
      "@id": "t2w5",
      "position": 2,
      "name": "Code",
      "icon": "code",
      "item": {
        "@id": "p3m7d"
      }
    }
  ]
}
```

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and how to make one
- [Tabs](../../../components/tabs/overview.md), for how the component looks and when to use it
- [App bar](../../../components/app-bar/overview.md#blocks), for where the block goes in a header
- [Data model](../../data-model.md), for every field of a block and an entry
- [Layers](../../layers.md), for how a block differs from a component

## What's missing

None.

## Open questions

- Does a dynamic block with panel tabs show each entry's `description` as its panel?
- Can a submenu be a wide menu with a column for each sub-page, like the header's `nesting: Panel`?
- Does **Show icons** also cover a menu's submenus?
