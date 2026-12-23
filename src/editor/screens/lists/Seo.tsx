import type { Part } from '../../../schema';
import { t } from '../../../i18n';
import { icons, seoParts, backFrom } from '../../data/settings/site';
import { Parts } from '../settings/parts';

export function Seo() {
  const parts: Part[] = [{ id: 'redirects', label: t.common.parts.redirects, icon: icons.redirects }, ...seoParts];
  return <Parts title={t.common.parts.seo} route="seo" parts={parts} back={backFrom('seo')} />;
}
