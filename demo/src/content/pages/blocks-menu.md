---
title: "Menu"
description: "A menu shown as tabs, with drop-downs, shown live."
path: "/blocks/menu/"
seoTitle: "Menu | Morpheme"
seoDescription: "A menu shown as tabs, with drop-downs, shown live."
---

# Menu

A special block for the header: one of your menus as a row of tabs.

[All blocks](/blocks/)


## Drop-downs from expanded up

The main menu. From a window 840 pixels wide, a page with sub-pages has a button that opens them.

<div data-block="menutabs" data-props="{&quot;@type&quot;:&quot;ItemList&quot;,&quot;componentType&quot;:&quot;MenuTabs&quot;,&quot;source&quot;:{&quot;@id&quot;:&quot;menu&quot;},&quot;entryMode&quot;:&quot;dynamic&quot;,&quot;dropDowns&quot;:false,&quot;breakpoints&quot;:{&quot;expanded&quot;:{&quot;dropDowns&quot;:true}}}"></div>

## A long menu

The mobile menu. When the tabs don't fit, the row scrolls sideways.

<div data-block="menutabs" data-props="{&quot;@type&quot;:&quot;ItemList&quot;,&quot;componentType&quot;:&quot;MenuTabs&quot;,&quot;source&quot;:{&quot;@id&quot;:&quot;mobile-menu&quot;},&quot;entryMode&quot;:&quot;dynamic&quot;,&quot;dropDowns&quot;:false}"></div>

## Sidebar

The main menu in a sidebar. Its button opens it over the page on a narrow window, and beside the page on a wide one. A page with sub-pages opens its own level.

<div data-block="navigationsidebar" data-props="{&quot;@type&quot;:&quot;ItemList&quot;,&quot;componentType&quot;:&quot;NavigationSidebar&quot;,&quot;source&quot;:{&quot;@id&quot;:&quot;menu&quot;},&quot;entryMode&quot;:&quot;dynamic&quot;,&quot;nesting&quot;:&quot;DrillDown&quot;}"></div>

## Sidebar on the right, with sub-pages that fold out

<div data-block="navigationsidebar" data-props="{&quot;@type&quot;:&quot;ItemList&quot;,&quot;componentType&quot;:&quot;NavigationSidebar&quot;,&quot;source&quot;:{&quot;@id&quot;:&quot;menu&quot;},&quot;entryMode&quot;:&quot;dynamic&quot;,&quot;nesting&quot;:&quot;FoldOut&quot;,&quot;side&quot;:&quot;Trailing&quot;}"></div>
