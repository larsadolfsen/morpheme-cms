export const headerEdge = { start: 'mo-is-start', end: 'mo-is-end' } as const;

export const headerMenuClass = (side: 'start' | 'end') => `mo-header__menu ${headerEdge[side]}`;
