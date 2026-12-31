import type { ReactNode } from 'react';
import { FoldSection } from './editor/components/FoldSection';
import { FormColumns } from './editor/components/FormColumns';
import type { NavigationItem } from './editor/components/NavigationItem';
import { SectionPane } from './editor/components/SectionPane';
import { SheetList } from './editor/components/SheetList';
import { useAtLeast } from './editor/hooks/useAtLeast';
import { useFormSections } from './formSections';
import { t } from './i18n';
import { ListItem } from '@theme/ui/List';
import Badge from '@theme/ui/Badge';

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
          <nav aria-label={t.forms.sections.title}>
            <SheetList inPane>
              {sections.map(({ id, label, badge }) => (
                <ListItem
                  key={id}
                  headline={label}
                  truncate
                  selected={id === state.section}
                  aria-current={id === state.section ? 'location' : undefined}
                  trailingSupporting={badge ? <Badge count={badge === true ? undefined : badge} /> : undefined}
                  onClick={() => state.pick(id)}
                />
              ))}
            </SheetList>
          </nav>
        </SectionPane>
      }
    />
  );
}
