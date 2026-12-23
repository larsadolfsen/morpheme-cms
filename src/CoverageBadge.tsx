import { themeCoverage } from './editor/data/lists/coverage';
import { t } from './i18n';

export type PartCoverage = NonNullable<typeof themeCoverage>['parts'][string];

const { coverage } = t.parts.screens;

export function CoverageBadge({ coverage: part }: { coverage: PartCoverage }) {
  return (
    <span className="mo-editor-block mo-editor-caption">
      {coverage.status[part.status]}
      {part.status === 'partly' && part.missing.length > 0 && (
        <>
          {' · '}
          {coverage.missing} <span>{part.missing.join(', ')}</span>
        </>
      )}
    </span>
  );
}
