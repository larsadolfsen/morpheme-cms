import type { RepoFile } from '../data/save/github';
import type { Field } from '../../schema';
import { chosenTheme } from '../../ThemeStore';
import { sideSettingOf } from '../../SideColumn';
import { themes } from '../data/store/themes';
import { t } from '../../i18n';
import { templateOf, templatesOf, templatesShown } from '../../../lib/page-template.mjs';

export const offeredTemplatesOf = (files: RepoFile[]): string[] =>
  templatesOf(themes.find((x) => x.id === chosenTheme(files)) ?? null) as string[];

export function templateFieldOf(field: Field, files: RepoFile[], value?: unknown): Field | null {
  if (field.offered !== 'templates') return null;
  const offered = offeredTemplatesOf(files);
  const { shown, hidden } = templatesShown(offered, sideSettingOf(files) !== null, value);
  const options = field.options?.filter((o) => shown.includes(o.value));
  return {
    ...field,
    options,
    ...(offered.length === 1 ? { locked: true } : {}),
    ...(hidden ? { edit: { to: 'global/side-column', text: t.forms.chooseSideColumn } } : {}),
  };
}

export const shownTemplate = (field: Field, value: unknown): string =>
  templateOf(
    { template: value },
    (field.options ?? []).map((o) => o.value),
  );
