import { useState } from 'react';
import Button from '@theme/ui/Button';
import ButtonGroup from '@theme/ui/ButtonGroup';
import type { Env } from './editor/shell/App';
import type { RepoFile } from './editor/data/save/github';
import { ThemeStoreScreen } from './ThemeStoreScreen';
import { RoleStore } from './AppList';
import { SECTIONS, readSection, saveSection, type Section } from './editor/data/store/sectionChoice.mjs';
import { STORE_ROUTE } from './store';
import { t } from './i18n';

export default function StoreSections({ env, files, section: opened }: { env: Env; files: RepoFile[]; section?: Section }) {
  const [chosen, setSection] = useState<Section>(() => readSection());
  const section = opened ?? chosen;
  const header = (
    <div className="mo-editor-list-lead">
      <ButtonGroup
        kind="connected"
        label={t.apps.sectionsLabel}
        selection="required"
        value={[section]}
        onChange={([value]) => {
          if (!value) return;
          const next = value as Section;
          saveSection(undefined, next);
          setSection(next);
          if (opened) location.hash = `#${STORE_ROUTE}/${next}`;
        }}
      >
        {SECTIONS.map((value) => (
          <Button key={value} kind="filled" value={value}>
            {t.apps.sections[value]}
          </Button>
        ))}
      </ButtonGroup>
    </div>
  );
  if (section === 'themes') return <ThemeStoreScreen env={env} header={header} />;
  return <RoleStore key={section} env={env} files={files} role={section === 'connectors' ? 'connector' : 'plugin'} header={header} />;
}
