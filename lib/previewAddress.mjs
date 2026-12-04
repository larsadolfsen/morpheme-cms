// The address of the new versions of pages: /new/<the current page's address>, overview /new/.
// Exposes PREVIEW and inPreview. Pure: no site config, so lib/ and the build can import it.

export const PREVIEW = '/new/';

/** Whether the address is a new version of a page; the overview itself is none. @param {string} address */
export const inPreview = (address) => address.startsWith(PREVIEW) && address !== PREVIEW;
