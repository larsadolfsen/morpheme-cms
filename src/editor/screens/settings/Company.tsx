import type { Part } from '../../../schema';
import type { RepoFile } from '../../data/save/github';
import { Parts } from './parts';
import { appPartsIn } from '../../../AppList';
import { t } from '../../../i18n';
import { icons, companyParts } from '../../data/settings/site';

export function Company({ part, files }: { part?: Part; files: RepoFile[] }) {
  if (part?.parts)
    return (
      <Parts
        title={part.label}
        route={`company/${part.id}`}
        parts={[...part.parts, ...appPartsIn(part, files)]}
        back={{ href: '#company', label: t.common.parts.company }}
      />
    );
  return (
    <Parts
      title={t.common.parts.company}
      route="company"
      parts={[{ id: 'logo', label: t.common.parts.brand, icon: icons.logo }, ...companyParts]}
    />
  );
}
