import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const MATERIAL = 'material-symbols';

export const packName = (id) => (id === MATERIAL ? 'Material Symbols' : id);

const PHOSPHOR_BOX = /viewBox="0 0 256 256"/;

export function glyphProblems(pack, where, tag, d, allowed = () => false) {
  if (PHOSPHOR_BOX.test(tag) && !allowed(d))
    return [
      `${where}: an icon is drawn as a Phosphor glyph (path "${d.slice(0, 24)}…") while ${packName(pack)} is the icon pack in use: route it through the pack (Icon, or the pack's file) or allow it in scripts/screens/support/context.mjs (PHOSPHOR_OK) with the reason`,
    ];
  return [];
}

export function acornProblem(pack, label, found) {
  return found ? `${label}: the search "acorn" found Phosphor's acorn, but ${packName(pack)} is the icon pack in use` : null;
}

export function previewReference(folder, root) {
  for (const file of [join(root, folder, 'devices.svg'), join(root, 'node_modules/@material-symbols/svg-400/outlined/devices.svg')]) {
    try {
      const d = readFileSync(file, 'utf8').match(/<path d="([^"]+)"/)?.[1];
      if (d) return d;
    } catch {}
  }
  return undefined;
}
