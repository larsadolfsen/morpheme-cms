import dragIcon from 'virtual:icon/drag_indicator';

export const blockHandleIcon = dragIcon.replace('<svg', '<svg width="24" height="24" fill="currentColor" aria-hidden="true"');

import checkIcon from 'virtual:icon/check';
import copyIcon from 'virtual:icon/content_copy';
import selectAllIcon from 'virtual:icon/select_all';

const sized = (svg: string, size: number) =>
  svg.replace('<svg', `<svg width="${size}" height="${size}" fill="currentColor" aria-hidden="true"`);
export const blockMarkIcon = sized(checkIcon, 18);
export const duplicateIcon = sized(copyIcon, 20);
export const selectAllBlocksIcon = sized(selectAllIcon, 20);

import { blockSettingsHereIcon } from './editor/data/settings/meaningIcons';
export const blockSettingsIcon = sized(blockSettingsHereIcon, 24);

import swapHorizIcon from 'virtual:icon/swap_horiz';
export const changeToIcon = sized(swapHorizIcon, 20);
