import dragIcon from '@material-symbols/svg-400/outlined/drag_indicator.svg?raw';

export const blockHandleIcon = dragIcon.replace('<svg', '<svg width="24" height="24" fill="currentColor" aria-hidden="true"');

import checkIcon from '@material-symbols/svg-400/outlined/check.svg?raw';
import copyIcon from '@material-symbols/svg-400/outlined/content_copy.svg?raw';
import selectAllIcon from '@material-symbols/svg-400/outlined/select_all.svg?raw';

const sized = (svg: string, size: number) =>
  svg.replace('<svg', `<svg width="${size}" height="${size}" fill="currentColor" aria-hidden="true"`);
export const blockMarkIcon = sized(checkIcon, 18);
export const duplicateIcon = sized(copyIcon, 20);
export const selectAllBlocksIcon = sized(selectAllIcon, 20);

import { blockSettingsHereIcon } from './editor/data/settings/meaningIcons';
export const blockSettingsIcon = sized(blockSettingsHereIcon, 24);

import swapHorizIcon from '@material-symbols/svg-400/outlined/swap_horiz.svg?raw';
export const changeToIcon = sized(swapHorizIcon, 20);
