import { useSyncExternalStore } from 'react';
import { createFlag } from './openFlag.mjs';

const flag = createFlag();

export const openPalette = () => flag.set(true);
export const closePalette = () => flag.set(false);
export const togglePalette = () => flag.set(!flag.get());

export const usePaletteOpen = () => useSyncExternalStore(flag.subscribe, flag.get, () => false);
