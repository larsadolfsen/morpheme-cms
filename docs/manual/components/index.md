# Components

Every UI component of the theme Material: what each one is, how it is built and the rules for building it.

Developers never invent a component; they use the theme's, through `src/ui.tsx` [skill `developer`, *The hard rule: no own components*]. M3 has no component page for the avatar, the image frame, the lightbox, the setting row and the skeleton loader; those pages say so.

## Pages

| Page | What it holds |
| :--- | :--- |
| [app-bars.md](app-bars.md) | The bar at the top of a screen with the title, a leading button and one or two actions; the search, small, medium and large kinds. |
| [avatar.md](avatar.md) | The round 40 dp mark with a letter or a small image that leads a list item. |
| [badges.md](badges.md) | A small dot or a large badge with a number on another part. |
| [bottom-sheets.md](bottom-sheets.md) | Secondary content that slides up from the bottom of the screen; standard or modal, and the editor's `ActionSheet`. |
| [button-groups.md](button-groups.md) | Buttons that relate to each other, standard or connected; the connected kind replaces the segmented button. |
| [buttons.md](buttons.md) | The button that runs one action: default and toggle, five sizes, two shapes, and how to pick one by emphasis. |
| [cards.md](cards.md) | The card for one subject in three variants: elevated, filled and outlined. |
| [carousel.md](carousel.md) | A scrollable row of items that emphasise visuals, as M3 prints it. |
| [checkbox.md](checkbox.md) | The checkbox that selects one or more items from a list or turns an item on or off. |
| [chips.md](chips.md) | A short option in a set that filters content, shows or removes an entry, offers a suggestion or starts a related action. |
| [date-pickers.md](date-pickers.md) | A text field to type a date in, with a calendar button that opens the picker. |
| [dialogs.md](dialogs.md) | The modal window that gives critical information or asks for a decision; basic and full-screen. |
| [divider.md](divider.md) | The thin line that groups content, in M3's three widths and a vertical form. |
| [extended-fab.md](extended-fab.md) | The label-and-icon button for the most important action of a screen. |
| [fab-menu.md](fab-menu.md) | A menu of two to six related actions that opens from a FAB. |
| [floating-action-button.md](floating-action-button.md) | The icon-only button for the most important action of a screen, in three sizes and six colour styles. |
| [icon-buttons.md](icon-buttons.md) | The button that runs one action with only an icon; default and toggle, four colour styles, five sizes. |
| [image-frame.md](image-frame.md) | The span every image sits in: it reserves the box, shows the skeleton and fades the image in; also the image tile. |
| [lightbox.md](lightbox.md) | An image or a video shown bigger over the page, with next and previous, a caption, a count and zoom. |
| [lists.md](lists.md) | The vertical index of rows with text and images, in standard and segmented styles. |
| [loading-indicator.md](loading-indicator.md) | The turning and morphing shape that shows a short wait. |
| [menus.md](menus.md) | The list of choices or actions on a temporary surface, opened by a button or a text field. |
| [navigation-bar.md](navigation-bar.md) | Three to five main destinations side by side at the bottom of a compact or medium screen. |
| [navigation-drawer.md](navigation-drawer.md) | The main destinations in a panel at the start edge, standard or modal. |
| [navigation-rail.md](navigation-rail.md) | The main destinations down the leading edge of a medium or larger screen, collapsed or expanded. |
| [progress-indicators.md](progress-indicators.md) | The linear and the circular indicator for a process that takes a while; flat or wavy. |
| [radio-button.md](radio-button.md) | The button that picks one option from a short list. |
| [scroll-fields.md](scroll-fields.md) | A number or a short text picked from a list that scrolls past a fixed centre. |
| [search.md](search.md) | A search bar that opens a search view with suggestions and results. |
| [setting-row.md](setting-row.md) | One line of a settings screen: the name, a line that says what it does, and the control at the right. |
| [side-sheets.md](side-sheets.md) | Secondary content beside the page, such as settings or details; standard or modal. |
| [skeleton-loader.md](skeleton-loader.md) | The placeholder that hints at where content will appear while it loads. |
| [sliders.md](sliders.md) | A value, or two values, chosen along a track; the value takes effect while the handle moves. |
| [snackbar.md](snackbar.md) | A short message at the bottom of the screen about a process, with at most one action. |
| [split-button.md](split-button.md) | A main action joined to a button that opens a menu of related actions. |
| [switch.md](switch.md) | The control that turns one setting on or off at once. |
| [tabs.md](tabs.md) | Related content or views on one level, so a person moves between them without leaving the screen. |
| [text-fields.md](text-fields.md) | The field a person types text in, and the editor's parts built on it. |
| [time-pickers.md](time-pickers.md) | A text field to type a time in, with a clock button that opens the picker in a dialog or inline. |
| [toolbars.md](toolbars.md) | A row of actions, docked across the window or floating over the content. |
| [tooltips.md](tooltips.md) | A short name or explanation of an element on hover and focus; plain or rich. |

## Rules for every page of this section

- A component page has the sections *Overview*, *Specs*, *Guidelines* and *Accessibility*, in this order.
- A page ends with a `Checked:` line that gives the date, the M3 pages read, the Modern Web Guidance guides read and what every site gets.

Checked: 10 Dec 2026 · M3: none (the page decides no look) · MWG: none · Every site: gets the same components; a theme changes their look and an app adds blocks of its own.
