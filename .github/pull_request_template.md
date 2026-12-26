## What changed

## Why

## How to test

1. 

## Not tested

## Docs rules

<!-- Each rule the change touches, with file:line: followed, broken or not built -->

## Before you changed code

- [ ] Docs page read, and followed or discussed with the owner
- [ ] Modern Web Guidance for code, the live m3.material.io pages in full for UI
- [ ] schema.org names and JSON-LD
- [ ] Existing `mo-` components, classes and tokens reused
- [ ] Every value from a `--mo-` token, at the right tier: component, then system, then reference
- [ ] Editor and sites share the change
- [ ] `ItemList` with `componentType` and Markdown `::block` content
- [ ] One database per site, nothing tied to one host
- [ ] Native platform features preferred

## After the change

- [ ] Own `claude/<topic>` sub-branch of the current version branch, pull request into it on light CI
- [ ] Each docs behavior rule built or fixed has a test that failed first
- [ ] The `reviewer` agent found no broken docs rule
- [ ] Merged into the version branch, with a Preview link for frontend work
