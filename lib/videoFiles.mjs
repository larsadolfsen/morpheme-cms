import fs from 'node:fs';
import path from 'node:path';

const STILLS = 'public/images/_video';

/** The play button's SVG, the Material Symbols file every theme starts from. */
export const readPlayIcon = () =>
  fs.readFileSync(path.resolve('node_modules/@material-symbols/svg-400/outlined/play_arrow-fill.svg'), 'utf8');

/** Whether the site holds a video's still (`name`: the file in `public/images/_video`). A bundle takes `videoFiles.vite.mjs` instead. */
export const hasStill = (name) => fs.existsSync(path.resolve(STILLS, name));

/** What a bundle needs from the site's folder: the play button and the names of the stills.
 * @returns {{ play: string, stills: string[] }} */
export function readVideoData() {
  const folder = path.resolve(STILLS);
  return { play: readPlayIcon(), stills: fs.existsSync(folder) ? fs.readdirSync(folder) : [] };
}
