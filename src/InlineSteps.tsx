import { t } from './i18n';
import InlineItems from './InlineItems';
import type { InlineViewProps } from './inlineViews';

export default function InlineSteps({ items, active, focus, onChange }: InlineViewProps) {
  return (
    <>
      <InlineItems
        items={items}
        active={active}
        focus={focus}
        fields={['title', 'text']}
        add={t.blocks.steps.addStep}
        onChange={onChange}
        paste
        wrap={(steps) => <ol className="mo-block-steps mo-editor-inline-steps">{steps}</ol>}
        renderItem={({ index: i, here, next, field }) => (
          <li
            key={i}
            data-row={i}
            aria-current={here ? 'step' : undefined}
            aria-label={next ? t.blocks.steps.newStep : t.blocks.steps.stepOf(i + 1, items.length)}
            className={[
              'mo-block-steps__step',
              'mo-editor-inline-list-row',
              here && 'mo-editor-inline-list-row-active',
              next && 'mo-editor-inline-list-row-next',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <span aria-hidden="true" className="mo-block-steps__step-number">
              {i + 1}
            </span>
            <div className="mo-block-steps__step-body">
              <h3 className="mo-block-steps__step-title">
                {field('title', t.blocks.steps.title, next ? t.blocks.steps.newStep : t.blocks.steps.title)}
              </h3>
              <p className="mo-block-steps__step-text">{field('text', t.blocks.steps.text, t.blocks.steps.text)}</p>
            </div>
          </li>
        )}
      />
    </>
  );
}
