/**
 * Gives copied page files IDs of their own, and asks a person which page is the original where the commits can't tell.
 *
 * @param {{ repair: (answer?: { original: string, choices: string[] }) => Promise<string[][]>, choose: (pages: string[]) => Promise<string | undefined>, isStopped: () => boolean }} editor
 * repair: gives the pages to choose the original between; choose: the page a person named, nothing when they cancelled
 */
export async function settleCopies({ repair, choose, isStopped }) {
  const asked = new Set();
  let unclear = await repair();
  const next = () => unclear.find((pages) => !asked.has(pages.join('\n')));
  for (let pages = next(); pages && !isStopped(); pages = next()) {
    asked.add(pages.join('\n'));
    const original = await choose(pages);
    if (original) unclear = await repair({ original, choices: pages });
  }
}
