import { themeCoverage } from './editor/data/lists/coverage';
import { t } from './i18n';

export function CoverageSummary() {
  if (!themeCoverage) return null;
  const parts = Object.values(themeCoverage.parts);
  const own = parts.filter((p) => p.status === 'own').length;
  return <p className="mo-editor-caption">{t.parts.screens.coverage.summary(themeCoverage.theme, own, parts.length)}</p>;
}
