import { t } from '../../i18n';
import { TAB_ROUTES } from '../../Redirects';
import type { RepoFile } from '../data/save/github';
import { companyParts } from '../data/settings/site';

export type MenuChild = { id: string; label: string; href: string };

export function childrenOf(id: string, files: RepoFile[]): MenuChild[] {
  if (id === 'company') return companyParts.map((p) => ({ id: p.id, label: p.label, href: `#company/${p.id}` }));
  if (id === 'redirects') {
    return [
      { id: 'all', label: t.redirects.all, href: `#${TAB_ROUTES.redirects}` },
      { id: 'not-found', label: t.redirects.missing.title, href: `#${TAB_ROUTES.missing}` },
    ];
  }
  return [];
}
