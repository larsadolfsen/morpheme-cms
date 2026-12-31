import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { SiteButton } from './themeUi';
import { blockButtonKinds, type ButtonKind } from './standard/view';
import { t } from './i18n';
import { textOf, type Button } from './buttons';
import type { BlockData } from './blocks';

export type ChoiceSampleKind = 'button';

function ButtonSample({ kind, label }: { kind: ButtonKind; label?: string }) {
  const fallback = t.blocks.buttons.sample;
  const own = label?.trim() || '';
  const probe = useRef<HTMLSpanElement>(null);
  const [fits, setFits] = useState(true);
  useLayoutEffect(() => {
    const unseen = probe.current?.firstElementChild;
    const slot = unseen?.closest<HTMLElement>('.mo-choice-group__sample');
    if (!own || !unseen || !slot) return;
    const measure = () => {
      const width = unseen.getBoundingClientRect().width + parseFloat(getComputedStyle(unseen).marginInlineEnd);
      const room = parseFloat(getComputedStyle(slot).maxWidth);
      if (width > 0 && room > 0) setFits(width <= room + 0.5);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(unseen);
    return () => observer.disconnect();
  }, [own]);
  return (
    <>
      {own && (
        <span ref={probe} aria-hidden="true" className="mo-visually-hidden">
          <SiteButton kind={kind} size="xsmall" tabIndex={-1}>
            {own}
          </SiteButton>
        </span>
      )}
      <SiteButton kind={kind} size="xsmall" tabIndex={-1}>
        {own && fits ? own : fallback}
      </SiteButton>
    </>
  );
}

export function sampleTextOf(
  kind: ChoiceSampleKind,
  entry: Record<string, unknown> | undefined,
  data: Pick<BlockData, 'relations'> & { site: object },
) {
  if (kind !== 'button' || !entry) return '';
  try {
    return textOf(entry as Button, data as BlockData).trim();
  } catch {
    return typeof entry.label === 'string' ? entry.label.trim() : '';
  }
}

export function choiceSample(kind: ChoiceSampleKind, value: string, { label }: { label?: string } = {}): ReactNode {
  if (kind === 'button' && (blockButtonKinds as readonly string[]).includes(value))
    return <ButtonSample kind={value as ButtonKind} label={label} />;
  return null;
}
