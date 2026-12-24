export const TEXT_SIZES = ['small', 'large'];

export const sizeClass = (name) => `mo-typescale-body-${name}`;

export const sizeOpen = (name) => `<span class="${sizeClass(name)}">`;
export const SIZE_CLOSE = '</span>';

const OPEN = new RegExp(`^<span class="mo-typescale-body-(${TEXT_SIZES.join('|')})">$`);

export const sizeOpened = (html) => String(html).match(OPEN)?.[1] ?? null;
