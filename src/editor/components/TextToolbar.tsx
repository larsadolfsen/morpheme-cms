import Tooltip from '@theme/ui/Tooltip';
import { t } from '../../i18n';
import { SiteIconButton } from '../../themeUi';
import { useAtLeast } from '../hooks/useAtLeast';
import type { Typed, Typing } from '../page-editor/pageTyping';
import { PageToolbar } from './PageToolbar';

export function TextToolbar({ selected, frame, typing }: { selected: Typed['selected']; frame: HTMLIFrameElement; typing: Typing }) {
  const has = (mark: string) => !!selected?.marks.includes(mark);
  const beside = useAtLeast('medium');
  return (
    <PageToolbar place={selected} frame={frame} label={t.text.textTools} docked={!beside}>
      <Tooltip text={t.text.bold}>
        <SiteIconButton icon="format_bold" label={t.text.bold} selected={has('strong')} onClick={() => typing.toggle('strong')} />
      </Tooltip>
      <Tooltip text={t.text.italic}>
        <SiteIconButton icon="format_italic" label={t.text.italic} selected={has('emphasis')} onClick={() => typing.toggle('emphasis')} />
      </Tooltip>
      <Tooltip text={t.text.link}>
        <SiteIconButton icon="link" label={t.text.link} selected={has('link')} onClick={typing.link} />
      </Tooltip>
    </PageToolbar>
  );
}
