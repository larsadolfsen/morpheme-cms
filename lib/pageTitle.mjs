/** The title of the page for a screen: `Pages – My site`. @param {string} screen @param {string} site */
export function pageTitle(screen, site) {
  const here = String(screen ?? '').trim();
  const name = String(site ?? '').trim();
  if (!here || here === name) return name;
  if (!name) return here;
  return `${here} – ${name}`;
}
