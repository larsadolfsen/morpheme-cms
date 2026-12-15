import { kindOf } from '../../../lib/accessibility.mjs';
import { activeTheme, isMaterialTheme } from '../../theme-statement.mjs';
import { problems } from './context.mjs';

/** Prints `message` as a theme value or a colour, or adds it to the problems when it is our code's. @param {string} criterion @param {string} part @param {string} message */
export function shortfall(criterion, part, message) {
  const kind = kindOf({ criterion }, activeTheme());
  if (kind === 'theme') console.log(`theme value ${criterion} (${part}), measured, not failed: ${message}`);
  else if (kind === 'colour') {
    if (isMaterialTheme()) console.log(`colour ${criterion} (${part}), the colour editor's, not failed: ${message}`);
  } else problems.push(message);
}
