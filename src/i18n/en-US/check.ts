export const check = {
  kinds: {
    list: 'must be a list',
    object: 'must be a group of fields',
    number: 'must be a number',
    boolean: 'must be on or off',
    text: 'must be text',
  },
  address: 'Write the URL with letters or digits',
  notANumber: 'Enter a number.',
  onlyDigits: 'Write only digits',
  digits: (n: number) => (n === 1 ? 'Write 1 digit' : `Write ${n} digits`),
  fillIn: (label: string) => `Fill in "${label}."`,
  wrong: (label: string, problem: string) => `${label}: ${problem}.`,
  notAnOption: (label: string, value: string) => `${label}: "${value}" isn’t one of the choices.`,
  inField: (label: string, problem: string) => `${label}: ${problem}`,
  cannotBeHere: (name: string) => `"${name}" can’t be on this page.`,
  atMost: (name: string, max: number) =>
    max === 1 ? `There can only be one "${name}" on the page.` : `There can be at most ${max} "${name}" on the page.`,
  cannotBeInText: (name: string) => `"${name}" can’t be in the text.`,
  atMostInText: (name: string, max: number) =>
    max === 1 ? `There can only be one "${name}" in the text.` : `There can be at most ${max} "${name}" in the text.`,
  atMostItems: (label: string, max: number) => `There can be at most ${max} in "${label}."`,
  mustBeOnPage: (name: string) => `"${name}" must be on the page.`,
  mustBeShown: (name: string) => `"${name}" must be shown on the page.`,
  recordShape: 'A file’s tags need "src" (the file’s URL) and the lists "categories" and "removed".',
  recordOverlap: (tag: string) => `The tag "${tag}" is both selected and removed.`,
  recordDuplicate: (src: string) => `Another file of tags is for ${src}.`,
};
