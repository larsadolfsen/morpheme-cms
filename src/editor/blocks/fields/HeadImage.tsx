import type { Props } from './Props';
import { useMarked } from './FieldInput';
import { useContext } from 'react';
import { Fields } from './context';
import { isSafeImage, drawnAddress } from '../../../../lib/section-marker.mjs';
import { shownAt } from '../../../images';
import { t } from '../../../i18n';
import Button from '@theme/ui/Button';

export function HeadImage(props: Props) {
  const { box, onChange } = useMarked<HTMLDivElement>(props);
  const context = useContext(Fields)!;
  const { field } = props;
  const text = props.value == null ? '' : String(props.value);
  const drawn = text && isSafeImage(text) ? drawnAddress(shownAt(text), location.origin) : null;
  const pick = async () => {
    const src = await context.pickImage?.();
    if (src) onChange(src);
  };
  return (
    <div ref={box} className="mo-editor-theme-picture-box">
      <button
        type="button"
        onClick={pick}
        {...(text ? { 'aria-hidden': true, tabIndex: -1 } : { 'aria-label': t.forms.pickImage })}
        className="mo-editor-theme-picture"
      >
        {drawn ? (
          <img src={drawn} alt="" className="mo-cover" />
        ) : (
          <span className="mo-editor-theme-picture-empty">{t.forms.pickImage}</span>
        )}
      </button>
      {text && (
        <div className="mo-editor-theme-picture-actions">
          <Button kind="tonal" onClick={pick}>
            {t.forms.changeImage}
          </Button>
          {!field.required && (
            <Button kind="tonal" onClick={() => onChange('')}>
              {t.common.remove}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
