import type { ChangeEvent, CSSProperties, FormEvent } from 'react';
import { Svg } from '@morphemecms/cms/src/icon';
import { sliderPlace, stopState, updateSlider } from './sliderUpdate';

export type SliderSize = 'xsmall' | 'small' | 'medium' | 'large' | 'xlarge';
export type SliderOrientation = 'horizontal' | 'vertical';

export const sliderClass = (range = false, size: SliderSize = 'xsmall', centered = false, orientation: SliderOrientation = 'horizontal') =>
  [
    'mo-slider',
    range && 'mo-slider__range',
    centered && !range && 'mo-is-centered',
    size !== 'xsmall' && `mo-is-${size}`,
    orientation === 'vertical' && 'mo-is-vertical',
  ]
    .filter(Boolean)
    .join(' ');

export default function Slider({
  label,
  hideLabel,
  min = 0,
  max = 100,
  step = 1,
  value,
  range,
  centered,
  handleLabels,
  stops,
  size = 'xsmall',
  orientation = 'horizontal',
  icon,
  valueLabel,
  disabled,
  name,
  onChange,
  className,
}: {
  label: string;
  hideLabel?: boolean;
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  range?: [number, number];
  centered?: boolean;
  handleLabels?: [string, string];
  stops?: boolean;
  size?: SliderSize;
  orientation?: SliderOrientation;
  icon?: string;
  valueLabel?: boolean | 'always';
  disabled?: boolean;
  name?: string | [string, string];
  onChange?: (value: number, handle: number) => void;
  className?: string;
}) {
  const middle = centered && !range;
  const values = range ?? [value ?? (middle ? (min + max) / 2 : min)];
  const { start, end } = sliderPlace(values, min, max, middle);
  const count = Math.round((max - min) / step);
  const stopValues = stops && count > 0 && count <= 50 ? Array.from({ length: count + 1 }, (_, i) => min + i * step) : [];
  const inset = icon && !range && !middle && ['medium', 'large', 'xlarge'].includes(size) ? icon : undefined;
  const vertical = orientation === 'vertical';
  const place = { '--mo-comp-slider-start': start, '--mo-comp-slider-end': end } as CSSProperties;
  return (
    <div
      className={[sliderClass(Boolean(range), size, middle, orientation), className].filter(Boolean).join(' ')}
      style={place}
      role={range ? 'group' : undefined}
      aria-label={range ? label : undefined}
      data-slider=""
      data-start-on-top={range && start > 0.5 ? '' : undefined}
      data-below-center={middle && values[0] < (min + max) / 2 ? '' : undefined}
      onInput={(e: FormEvent<HTMLDivElement>) => updateSlider(e.currentTarget, e.target)}
    >
      {!hideLabel && (
        <span className="mo-slider__label" aria-hidden="true">
          {label}
        </span>
      )}
      <div className="mo-slider__control">
        <span className="mo-slider__track" aria-hidden="true">
          {(range || middle) && <span className="mo-slider__inactive-track mo-slider__inactive-track-start" />}
          <span className="mo-slider__active-track">
            {inset && <Svg name={inset} size={24} className="mo-slider__icon" />}
            {inset && <Svg name={inset} size={24} className="mo-slider__icon mo-slider__icon-inactive" />}
          </span>
          <span className="mo-slider__inactive-track mo-slider__inactive-track-end" />
          {stopValues.map((v) => {
            const { active, under } = stopState(v, values, min, max, middle);
            return (
              <span
                key={v}
                className="mo-slider__stop"
                style={{ '--mo-comp-slider-stop': (v - min) / (max - min) } as CSSProperties}
                data-slider-stop={v}
                data-active={active ? '' : undefined}
                data-under={under ? '' : undefined}
              />
            );
          })}
        </span>
        {values.map((v, i) => [
          <input
            key={`input-${i}`}
            type="range"
            className="mo-slider__input"
            min={min}
            max={max}
            step={step}
            {...(onChange
              ? { value: v, onChange: (e: ChangeEvent<HTMLInputElement>) => onChange(Number(e.target.value), i) }
              : { defaultValue: v })}
            disabled={disabled}
            name={Array.isArray(name) ? name[i] : name}
            aria-label={range ? (handleLabels?.[i] ?? label) : label}
            aria-orientation={vertical ? 'vertical' : undefined}
            data-slider-input=""
          />,
          valueLabel && (
            <output
              key={`value-${i}`}
              className={valueLabel === 'always' ? 'mo-slider__value mo-is-value-always' : 'mo-slider__value'}
              aria-hidden="true"
              data-slider-value=""
            >
              {v}
            </output>
          ),
        ])}
      </div>
    </div>
  );
}
