import { useState } from 'react';
import Screen from './Screen';
import { SiteCard, SiteChip, SiteToolbar } from './themeUi';
import { ToolbarButton } from './ui';
import { materialIcon } from './icon';
import { t } from './i18n';

const say = t.parts.screens.toolbarSketch;
const back = { href: '#developer/parts', label: t.common.parts.editorParts };
const variants = ['switch', 'two', 'both'] as const;
type Variant = (typeof variants)[number];

const none = () => undefined;

function Tool({ icon, label, selected }: { icon: string; label: string; selected?: boolean }) {
  return <ToolbarButton icon={materialIcon(icon)} label={label} selected={selected} onClick={none} />;
}

function PageTools() {
  return (
    <>
      <Tool icon="add" label={say.add} />
      <Tool icon="undo" label={say.undo} />
      <Tool icon="redo" label={say.redo} />
      <Tool icon="devices" label={say.size} />
      <Tool icon="more_vert" label={say.more} />
    </>
  );
}

function BlockTools() {
  return (
    <>
      <Tool icon="keyboard_arrow_up" label={say.moveBlockUp} />
      <Tool icon="keyboard_arrow_down" label={say.moveBlockDown} />
      <Tool icon="content_copy" label={say.duplicate} />
      <Tool icon="tune" label={say.blockSettings} />
      <Tool icon="more_vert" label={say.more} />
    </>
  );
}

function ItemTools({ onBlock }: { onBlock: () => void }) {
  return (
    <>
      <ToolbarButton icon={materialIcon('arrow_upward')} label={say.selectBlock} onClick={onBlock} />
      <Tool icon="keyboard_arrow_up" label={say.moveItemUp} />
      <Tool icon="keyboard_arrow_down" label={say.moveItemDown} />
      <Tool icon="visibility_off" label={say.hide} />
      <Tool icon="tune" label={say.itemSettings} />
      <Tool icon="more_vert" label={say.more} />
    </>
  );
}

function BothTools() {
  return (
    <>
      <Tool icon="tune" label={say.blockSettings} />
      <Tool icon="content_copy" label={say.duplicate} />
      <span className="mo-editor-sketch-divider" aria-hidden="true" />
      <Tool icon="keyboard_arrow_up" label={say.moveItemUp} />
      <Tool icon="keyboard_arrow_down" label={say.moveItemDown} />
      <Tool icon="tune" label={say.itemSettings} />
      <Tool icon="more_vert" label={say.more} />
    </>
  );
}

export default function ToolbarSketch() {
  const [variant, setVariant] = useState<Variant>('switch');
  const [block, setBlock] = useState(false);
  const [item, setItem] = useState<number | null>(null);
  const selectBlock = () => {
    setBlock(true);
    setItem(null);
  };
  const clear = () => {
    setBlock(false);
    setItem(null);
  };
  const floating = (() => {
    if (!block && item === null) return null;
    if (variant === 'both') return <BothTools />;
    if (variant === 'switch' && item !== null) return <ItemTools onBlock={selectBlock} />;
    return <BlockTools />;
  })();
  return (
    <Screen title={say.title} back={back}>
      <div className="mo-editor-sketch">
        <p>{say.intro}</p>
        <div className="mo-editor-sketch-variants" role="group" aria-label={say.variants}>
          {variants.map((v) => (
            <SiteChip
              key={v}
              kind="filter"
              selected={variant === v}
              label={say.variant[v]}
              onClick={() => {
                setVariant(v);
                clear();
              }}
            />
          ))}
        </div>
        <p>{say.variantHint[variant]}</p>
        <div className="mo-editor-sketch-page" onClick={clear}>
          <h2 className="mo-type-headline-small">{say.heading}</h2>
          <p>{say.paragraph}</p>
          <div
            role="group"
            aria-label={say.blockName}
            onClick={(e) => {
              e.stopPropagation();
              selectBlock();
            }}
          >
            <SiteCard kind="outlined" selected={block && item === null}>
              <ul className="mo-editor-sketch-items">
                {say.items.map((name, i) => (
                  <li key={name}>
                    <div
                      role="group"
                      aria-label={name}
                      onClick={(e) => {
                        e.stopPropagation();
                        setItem(block ? i : null);
                        setBlock(true);
                      }}
                    >
                      <SiteCard kind="filled" selected={item === i} headline={name} supporting={say.itemText} />
                    </div>
                    {variant === 'two' && item === i && (
                      <div className="mo-editor-sketch-row" role="toolbar" aria-label={say.itemTools}>
                        <Tool icon="keyboard_arrow_up" label={say.moveItemUp} />
                        <Tool icon="keyboard_arrow_down" label={say.moveItemDown} />
                        <Tool icon="visibility_off" label={say.hide} />
                        <Tool icon="tune" label={say.itemSettings} />
                        <Tool icon="delete" label={say.remove} />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </SiteCard>
          </div>
          <p>{say.paragraph}</p>
        </div>
      </div>
      <div className="mo-editor-sketch-floating">
        {floating && (
          <SiteToolbar label={say.floatingLabel} kind="floating">
            {floating}
          </SiteToolbar>
        )}
      </div>
      <SiteToolbar label={say.dockedLabel} kind="docked" className="mo-editor-sketch-docked">
        <PageTools />
      </SiteToolbar>
    </Screen>
  );
}
