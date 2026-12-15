import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readStatement } from '../lib/accessibility.mjs';

const STANDARD_THEME = 'saturn';

/** The folder of a theme's files and where the messages say its statement is. @param {string} theme */
export function statementPlace(theme) {
  const standard = theme === STANDARD_THEME;
  return {
    folder: standard ? fileURLToPath(new URL('../theme', import.meta.url)) : join(process.cwd(), 'src/themes', theme),
    where: standard ? 'theme/accessibility.json' : `src/themes/${theme}/accessibility.json`,
  };
}

/** The theme's statement (`null` when it has none: not measured), and where the messages say it is. @param {string} theme */
export function statementOf(theme) {
  const { folder, where } = statementPlace(theme);
  return { statement: readStatement(folder), where };
}

export const activeTheme = () => JSON.parse(readFileSync(join(process.cwd(), 'src/data/theme.json'), 'utf8')).theme;
export const activeStatement = () => statementOf(activeTheme());

export const isMaterialTheme = () => activeTheme() === STANDARD_THEME;
