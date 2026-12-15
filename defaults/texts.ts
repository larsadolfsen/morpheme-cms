import { defaultsDaDK } from './i18n/da-DK';

export const texts: Record<string, Record<string, string>> = {
  'da-DK': defaultsDaDK,
};

export const appTexts = {
  ...import.meta.glob<{ texts: Record<string, Record<string, string>> }>(['/src/apps/*/texts.ts', '/src/apps/*/blocks/*/texts.ts'], {
    eager: true,
  }),
  ...Object.fromEntries(
    Object.entries(
      import.meta.glob<Record<string, Record<string, string>>>('/src/apps/*/texts.json', { eager: true, import: 'default' }),
    ).map(([path, texts]) => [path, { texts }]),
  ),
};
