export const textClasses = (html) =>
  html
    .match(/<div data-editor="text" class="([^"]*)"/)?.[1]
    .replace(/&(amp|gt);/g, (_, entity) => (entity === 'amp' ? '&' : '>'))
    .split(/\s+/) ?? [];

export const WITH_COLUMN = 'mo-has-side';
export const WITHOUT_COLUMN = 'mo-is-single-column';

export function widthProblem(text, side) {
  if (side)
    return text.includes(WITH_COLUMN) && !text.includes(WITHOUT_COLUMN) ? null : `its text should be ${WITH_COLUMN}, not ${WITHOUT_COLUMN}`;
  return text.includes(WITHOUT_COLUMN) && !text.includes(WITH_COLUMN)
    ? null
    : `its text should be ${WITHOUT_COLUMN}, with the text measure for what is not a block`;
}
