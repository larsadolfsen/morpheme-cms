type Script = () => void;

const byType = (found: Record<string, Script>) =>
  Object.fromEntries(Object.entries(found).map(([file, run]) => [file.split('/').at(-2)!, run]));

const byUi = (found: Record<string, Script>) =>
  Object.fromEntries(Object.entries(found).map(([file, run]) => [`ui/${file.split('/').at(-1)!.replace('.script.ts', '')}`, run]));

export const blockScripts: Record<string, Script> = {
  ...byType(import.meta.glob<Script>('@saturn/blocks/*/script.ts', { eager: true, import: 'default' })),
  ...byType(import.meta.glob<Script>('@theme/blocks/*/script.ts', { eager: true, import: 'default' })),
  ...byUi(import.meta.glob<Script>('@saturn/ui/*.script.ts', { eager: true, import: 'default' })),
  ...byUi(import.meta.glob<Script>('@theme/ui/*.script.ts', { eager: true, import: 'default' })),
  ...byType(import.meta.glob<Script>('/src/apps/*/blocks/*/script.ts', { eager: true, import: 'default' })),
  ...Object.fromEntries(
    Object.entries(import.meta.glob<Script>('/src/apps/*/*/script.ts', { eager: true, import: 'default' })).map(([file, run]) => [
      file.split('/').slice(-3, -1).join('/'),
      run,
    ]),
  ),
};
