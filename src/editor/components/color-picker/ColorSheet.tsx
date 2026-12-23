import { t } from '../../../i18n';
import { useState, type KeyboardEvent } from 'react';
import { hsvOf, hexOf, type Hsv, percent, clamp, thumb, swatchEdge } from './color';
import { SheetTitle } from '../SheetTitle';
import { SheetBody } from '../SheetBody';
import { ring } from '../ring';
import { drag } from '../drag';
import { ColorText } from './ColorText';
import { SiteIconButton, SiteButton } from '../../../themeUi';
import { SheetActions } from '../SheetActions';

export function ColorSheet({
  id,
  title,
  value,
  swatches,
  onChange,
  onLock,
  onClose,
}: {
  id: string;
  title: string;
  value: string;
  swatches?: string[];
  onChange: (value: string) => void;
  onLock?: (value: string) => void;
  onClose: () => void;
}) {
  const s = t.common.colorSheet;
  const [hsv, setHsv] = useState(() => hsvOf(value));
  const color = hexOf(hsv);
  const take = (c: string) => {
    const next = hsvOf(c);
    setHsv((old) => ({ ...next, h: next.s && next.v ? next.h : old.h }));
  };
  const keys = (e: KeyboardEvent, move: Partial<Record<string, (c: Hsv) => Hsv>>) => {
    const step = move[e.key];
    if (!step) return;
    e.preventDefault();
    setHsv(step);
  };
  return (
    <>
      <SheetTitle title={title} onClose={onClose} />
      <SheetBody>
        <div
          role="slider"
          tabIndex={0}
          aria-label={s.shade}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(hsv.s * 100)}
          aria-valuetext={s.shadeValue(percent(hsv.s), percent(hsv.v))}
          className={`mo-editor-shade-field ${ring}`}
          style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv.h} 100% 50%))` }}
          {...drag((x, y) => setHsv((c) => ({ ...c, s: x, v: 1 - y })))}
          onKeyDown={(e) =>
            keys(e, {
              ArrowLeft: (c) => ({ ...c, s: clamp(c.s - 0.02) }),
              ArrowRight: (c) => ({ ...c, s: clamp(c.s + 0.02) }),
              ArrowDown: (c) => ({ ...c, v: clamp(c.v - 0.02) }),
              ArrowUp: (c) => ({ ...c, v: clamp(c.v + 0.02) }),
            })
          }
        >
          <span
            className={`${thumb} mo-editor-shade-thumb`}
            style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: color }}
          />
        </div>
        <div
          role="slider"
          tabIndex={0}
          aria-label={s.hue}
          aria-valuemin={0}
          aria-valuemax={360}
          aria-valuenow={Math.round(hsv.h)}
          className={`mo-editor-hue-field ${ring}`}
          style={{ background: 'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)' }}
          {...drag((x) => setHsv((c) => ({ ...c, h: x * 360 })))}
          onKeyDown={(e) =>
            keys(e, {
              ArrowLeft: (c) => ({ ...c, h: Math.max(0, c.h - 4) }),
              ArrowDown: (c) => ({ ...c, h: Math.max(0, c.h - 4) }),
              ArrowRight: (c) => ({ ...c, h: Math.min(360, c.h + 4) }),
              ArrowUp: (c) => ({ ...c, h: Math.min(360, c.h + 4) }),
            })
          }
        >
          <span
            className={`${thumb} mo-editor-hue-thumb`}
            style={{ left: `${(hsv.h / 360) * 100}%`, background: `hsl(${hsv.h} 100% 50%)` }}
          />
        </div>
        <div className="mo-row mo-row-start mo-editor-color-row">
          <div className={`mo-keep mo-editor-color-compare ${swatchEdge}`}>
            <span
              role="img"
              aria-label={s.before}
              title={s.before}
              className="mo-editor-color-compare-half"
              style={{ background: value }}
            />
            <span role="img" aria-label={s.after} title={s.after} className="mo-editor-color-compare-half" style={{ background: color }} />
          </div>
          <ColorText id={`${id}-sheet`} label={s.code} value={color} onChange={take} />
        </div>
        {!!swatches?.length && (
          <div>
            <h3 className="mo-editor-swatches-title">{s.swatches}</h3>
            <div role="group" aria-label={s.swatches} className="mo-grid mo-editor-swatch-grid">
              {swatches.map((c) => (
                <SiteIconButton
                  key={c}
                  icon={<span className={`mo-editor-swatch ${swatchEdge}`} style={{ background: c }} />}
                  label={c}
                  title={c}
                  kind="outlined"
                  shape="square"
                  selected={c === color}
                  onClick={() => take(c)}
                />
              ))}
            </div>
          </div>
        )}
      </SheetBody>
      <SheetActions
        onCancel={onClose}
        onDone={() => {
          if (color !== value) onChange(color);
          onClose();
        }}
        done={s.use}
        start={
          onLock && (
            <SiteButton
              kind="outlined"
              onClick={() => {
                onLock(color);
                onClose();
              }}
            >
              {s.useAndLock}
            </SiteButton>
          )
        }
      />
    </>
  );
}
