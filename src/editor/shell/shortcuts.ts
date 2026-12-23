import { ariaKeyShortcuts, formatShortcut, matchesShortcut } from '../../../lib/actionRules.mjs';

export const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

export const shortcutText = (key: string) => formatShortcut(key, isMac());

export const ariaShortcut = (key: string) => ariaKeyShortcuts(key, isMac());

export const pressed = (e: KeyboardEvent, key: string) => matchesShortcut(e, key, isMac());
