import type { ReactNode } from 'react';
import { FoldSection, FormColumns, type NavigationItem, SectionList, SectionPane, useAtLeast } from './ui';
import { useFormSections } from './formSections';
import { t } from './i18n';

export type SettingsSection = NavigationItem & { content: ReactNode };

export function useSettingsSections(sections: NavigationItem[]) {
  const single = !useAtLeast('medium');
  return useFormSections<string>(
    sections,
    sections.slice(0, 1).map((s) => s.id),
    single,
  );
}

export function SettingsSections({
  title,
  top,
  sections,
  state,
}: {
  title: string;
  top?: ReactNode;
  sections: SettingsSection[];
  state: ReturnType<typeof useSettingsSections>;
}) {
  return (
    <FormColumns
      main={
        <>
          {top}
          {sections.map((s) => (
            <FoldSection key={s.id} {...state.sectionProps(s.id)}>
              {s.content}
            </FoldSection>
          ))}
        </>
      }
      pane={
        <SectionPane title={title}>
          <SectionList title={t.forms.sections.title} items={sections} value={state.section} onChange={state.pick} />
        </SectionPane>
      }
    />
  );
}
