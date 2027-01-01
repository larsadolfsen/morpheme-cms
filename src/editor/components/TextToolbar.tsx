import type { MouseEvent } from 'react';
import { t } from '../../i18n';
import { SiteIconButton, SiteToolbar } from '../../themeUi';
import { useAtLeast } from '../hooks/useAtLeast';
import { useBeside } from '../hooks/useBeside';
import type { Typed, Typing } from '../page-editor/pageTyping';

export function TextToolbar({ selected, frame, typing }: { selected: Typed['selected']; frame: HTMLIFrameElement; typing: Typing }) {
  const beside = useAtLeast('medium');
  const { part, shown } = useBeside(selected, frame, 'above', !beside);
  if (!shown || !selected) return null;
  const has = (mark: string) => selected.marks.includes(mark);
  return (
    <SiteToolbar
      ref={part}
      label={t.text.textTools}
      kind="floating"
      style={{ position: 'absolute', margin: 'var(--mo-ref-space-200)' }}
      onMouseDown={(e: MouseEvent) => e.preventDefault()}
    >
      <SiteIconButton icon="format_bold" label={t.text.bold} selected={has('strong')} onClick={() => typing.toggle('strong')} />
      <SiteIconButton icon="format_italic" label={t.text.italic} selected={has('emphasis')} onClick={() => typing.toggle('emphasis')} />
      <SiteIconButton icon="link" label={t.text.link} selected={has('link')} onClick={typing.link} />
    </SiteToolbar>
  );
}
