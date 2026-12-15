import { t } from './i18n';
import InlineSingle from './InlineSingle';
import type { InlineViewProps } from './inlineViews';
import { viewOf } from './standard/notice/view';
import Notice from '@theme/blocks/notice/View';
import { cardClass } from '@theme/ui/Card';

export default function InlineNotice({ props, data, active, focus, onChange }: InlineViewProps) {
  const text = String(props.text ?? '');
  return (
    <InlineSingle
      props={props}
      active={active}
      focus={focus}
      fields={['text']}
      onChange={onChange}
      render={({ here, field }) => {
        const view = viewOf(props, data);
        if (!here && text && view)
          return (
            <div
              role="button"
              tabIndex={0}
              aria-label={new DOMParser().parseFromString(view.html, 'text/html').body.textContent?.trim() || t.blocks.notice.text}
              aria-description={t.blocks.notice.text}
              className="mo-editor-inline-notice"
              onClick={(e) => {
                e.preventDefault();
                onChange({ active: 0, focus: { row: 0, field: 'text' } });
              }}
              onFocus={() => onChange({ active: 0, focus: { row: 0, field: 'text' } })}
            >
              <Notice view={view} />
            </div>
          );
        return (
          <aside
            className={[
              cardClass('filled'),
              'mo-block-notice',
              'mo-editor-inline-notice',
              here ? 'mo-editor-inline-list-row-active' : 'mo-editor-inline-list-row-next',
            ].join(' ')}
          >
            <p>{field('text', t.blocks.notice.text, t.blocks.notice.placeholder)}</p>
          </aside>
        );
      }}
    />
  );
}
