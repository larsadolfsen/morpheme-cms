import type { Part } from '../../../schema';
import { t } from '../../../i18n';
import { icons, backFrom } from '../../data/settings/site';
import { kindLists } from '../../../BlockParts';
import { Parts } from './parts';

export function PartsHome() {
  const parts: Part[] = [
    { id: 'editor', label: t.parts.screens.editor, icon: icons.parts },
    { id: 'ui', label: t.parts.screens.components, icon: icons.appearance },
    { id: 'blocks', label: t.parts.screens.blocks, icon: icons.blocks },
    ...kindLists().map((c) => ({ id: `list/${c.id}`, label: c.label, icon: icons[c.id] ?? icons.lists })),
  ];
  return <Parts title={t.common.parts.editorParts} route="developer/parts" parts={parts} back={backFrom('components')} />;
}
