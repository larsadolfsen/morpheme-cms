import { useLayoutEffect, useRef } from 'react';
import type { MouseEvent } from 'react';
import { t } from './i18n';
import { InlineAdd } from './InlineItems';
import InlineLiveList from './InlineLiveList';
import type { InlineViewProps } from './inlineViews';
import imageGrid from './standard/imagegrid';
import { viewOf } from './standard/imagegrid/view';
import ImageGrid from '@theme/blocks/imagegrid/View';

type Picked = { image?: string; alt?: string };

const altField = () => {
  const list = imageGrid.fields.find((f) => f.name === 'picked');
  return list && 'fields' in list ? (list.fields ?? []).filter((f) => f.name === 'alt') : [];
};

export default function InlineImageGrid({ props, data, active, focus, onChange, onProps, onEdit, onRow }: InlineViewProps) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    box.current?.querySelectorAll<HTMLElement>('[data-imagegrid-filter]').forEach((filter) => (filter.hidden = false));
  });
  const picked: Picked[] = Array.isArray(props.picked) ? (props.picked as Picked[]) : [];

  async function addImages() {
    const srcs = await data.pickImages?.();
    if (!srcs?.length) return;
    const base: Picked[] = props.show === 'picked' ? picked : (viewOf(props, data)?.images ?? []).map((i) => ({ image: i.src }));
    const have = new Set(base.map((row) => row.image));
    onProps({ show: 'picked', picked: [...base, ...srcs.filter((src) => !have.has(src)).map((image) => ({ image }))] });
  }

  function open(e: MouseEvent) {
    const card = (e.target as Element).closest('a[data-image]');
    if (!card) return;
    e.preventDefault();
    e.stopPropagation();
    onChange({ active: 0 });
    if (props.show !== 'picked' || !onRow) return void onEdit?.();
    const at = Number(card.closest('li')?.getAttribute('data-index'));
    const index = picked.map((row, i) => [row, i] as const).filter(([row]) => row?.image)[at]?.[1];
    if (index === undefined) return void onEdit?.();
    onRow({
      headline: t.blocks.imageGrid.image,
      fields: altField(),
      value: { alt: picked[index].alt ?? '' },
      onChange: (v) =>
        onProps({
          picked: picked.map((row, i) => {
            if (i !== index) return row;
            const { alt: _own, ...rest } = row;
            return v.alt ? { ...rest, alt: String(v.alt) } : rest;
          }),
        }),
    });
  }

  return (
    <div ref={box} onClickCapture={open}>
      <InlineLiveList
        props={props}
        active={active}
        focus={focus}
        onChange={onChange}
        drawn={(p) => {
          const view = viewOf(p, data);
          return view && <ImageGrid view={view} />;
        }}
      />
      {data.pickImages && <InlineAdd label={t.blocks.imageGrid.addImages} onClick={() => void addImages()} />}
    </div>
  );
}
