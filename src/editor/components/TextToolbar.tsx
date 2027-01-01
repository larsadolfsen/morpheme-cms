import { t } from '../../i18n';
import { SiteIconButton } from '../../themeUi';
import type { Typed, Typing } from '../page-editor/pageTyping';
import { PageToolbar } from './PageToolbar';

export function TextToolbar({ selected, frame, typing }: { selected: Typed['selected']; frame: HTMLIFrameElement; typing: Typing }) {
  const has = (mark: string) => !!selected?.marks.includes(mark);
  return (
    <PageToolbar place={selected} frame={frame} label={t.text.textTools}>
      <SiteIconButton icon="format_bold" label={t.text.bold} selected={has('strong')} onClick={() => typing.toggle('strong')} />
      <SiteIconButton icon="format_italic" label={t.text.italic} selected={has('emphasis')} onClick={() => typing.toggle('emphasis')} />
      <SiteIconButton icon="link" label={t.text.link} selected={has('link')} onClick={typing.link} />
    </PageToolbar>
  );
}
