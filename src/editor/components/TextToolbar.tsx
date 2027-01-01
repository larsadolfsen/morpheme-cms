import { useLayoutEffect, useRef, type MouseEvent } from 'react';
import { t } from '../../i18n';
import { SiteIconButton, SiteToolbar } from '../../themeUi';
import { useAtLeast } from '../hooks/useAtLeast';
import type { Typed, Typing } from '../page-editor/pageTyping';

export function TextToolbar({ selected, frame, typing }: { selected: Typed['selected']; frame: HTMLIFrameElement; typing: Typing }) {
  const bar = useRef<HTMLDivElement>(null);
  const beside = useAtLeast('medium');
  const shown = !!selected && selected.bottom > 0 && selected.top < frame.clientHeight;
  useLayoutEffect(() => {
    if (!shown || !bar.current) return;
    const { style, offsetWidth, offsetHeight, offsetParent } = bar.current;
    const box = offsetParent!.getBoundingClientRect();
    const page = frame.getBoundingClientRect();
    const scale = page.width / frame.offsetWidth;
    const gap = parseFloat(getComputedStyle(bar.current).marginBlockStart);
    const room = { width: box.width - offsetWidth - 2 * gap, height: box.height - offsetHeight - 2 * gap };
    const middle = page.left - box.left + ((selected.left + selected.right) / 2) * scale;
    const above = selected.top * scale - offsetHeight - 2 * gap;
    const below = selected.bottom * scale;
    style.left = `${Math.max(0, Math.min(beside ? middle - offsetWidth / 2 - gap : room.width / 2, room.width))}px`;
    style.top = `${beside ? (above >= 0 ? above : Math.min(below, room.height)) : room.height}px`;
  });
  if (!shown) return null;
  const has = (mark: string) => selected.marks.includes(mark);
  return (
    <SiteToolbar
      ref={bar}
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
