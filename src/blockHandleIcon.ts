import checkIcon from 'virtual:icon/check';
import copyIcon from 'virtual:icon/content_copy';
import dragIcon from 'virtual:icon/drag_indicator';
import selectAllIcon from 'virtual:icon/select_all';
import swapHorizIcon from 'virtual:icon/swap_horiz';
import { svgHtml } from '../lib/svg.mjs';
import { blockSettingsHereIcon } from './editor/data/settings/meaningIcons';

export const blockHandleIcon = svgHtml(dragIcon, 24);
export const blockMarkIcon = svgHtml(checkIcon, 18);
export const duplicateIcon: string = copyIcon;
export const selectAllBlocksIcon: string = selectAllIcon;
export const blockSettingsIcon: string = blockSettingsHereIcon;
export const changeToIcon: string = swapHorizIcon;
