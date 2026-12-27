import arrowDownIcon from 'virtual:icon/arrow_downward';
import arrowUpIcon from 'virtual:icon/arrow_upward';
import { blockSettingsHereIcon } from './editor/data/settings/meaningIcons';
import linkIcon from 'virtual:icon/link';
import dynamicIcon from 'virtual:icon/dynamic_feed';
import rowAboveIcon from 'virtual:icon/add_row_above';
import rowBelowIcon from 'virtual:icon/add_row_below';
import columnBeforeIcon from 'virtual:icon/add_column_left';
import columnAfterIcon from 'virtual:icon/add_column_right';
import alignLeftIcon from 'virtual:icon/format_align_left';
import alignCenterIcon from 'virtual:icon/format_align_center';
import alignRightIcon from 'virtual:icon/format_align_right';
import alignAutoIcon from 'virtual:icon/autorenew';
import rowDeleteIcon from 'virtual:icon/playlist_remove';
import columnDeleteIcon from 'virtual:icon/variable_remove';
import deleteIcon from 'virtual:icon/delete';
import replaceImageIcon from 'virtual:icon/replace_image';
import cropIcon from 'virtual:icon/crop';
import typeIcon from 'virtual:icon/category';

export type BarAction = {
  label: string;
  kind:
    | 'above'
    | 'below'
    | 'up'
    | 'down'
    | 'link'
    | 'column-before'
    | 'column-after'
    | 'delete-row'
    | 'delete-column'
    | 'delete'
    | 'align-left'
    | 'align-center'
    | 'align-right'
    | 'align-auto'
    | 'change-image'
    | 'crop'
    | 'alt-text'
    | 'remove'
    | 'change-link'
    | 'type';
  text?: boolean;
  pressed?: boolean;
  disabled?: boolean;
  reason?: string;
  action: () => void;
};

export const barIcons = {
  gear: blockSettingsHereIcon,
  dynamic: dynamicIcon,
  above: rowAboveIcon,
  below: rowBelowIcon,
  up: arrowUpIcon,
  down: arrowDownIcon,
  link: linkIcon,
  'column-before': columnBeforeIcon,
  'column-after': columnAfterIcon,
  'delete-row': rowDeleteIcon,
  'delete-column': columnDeleteIcon,
  delete: deleteIcon,
  'align-left': alignLeftIcon,
  'align-center': alignCenterIcon,
  'align-right': alignRightIcon,
  'align-auto': alignAutoIcon,
  'change-image': replaceImageIcon,
  crop: cropIcon,
  'alt-text': '',
  remove: deleteIcon,
  'change-link': linkIcon,
  type: typeIcon,
};
