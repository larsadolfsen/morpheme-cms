import { t } from './i18n';
import InlineItems from './InlineItems';
import type { InlineViewProps } from './inlineViews';
import Steps, { Step } from '@theme/ui/Steps';

export default function InlineSteps({ items, active, focus, onChange }: InlineViewProps) {
  return (
    <InlineItems
      items={items}
      active={active}
      focus={focus}
      fields={['title', 'text']}
      add={t.blocks.steps.addStep}
      onChange={onChange}
      paste
      wrap={(steps) => <Steps className="mo-editor-inline-steps">{steps}</Steps>}
      renderItem={({ index: i, here, next, field }) => (
        <Step
          key={i}
          number={i + 1}
          title={field('title', t.blocks.steps.title, next ? t.blocks.steps.newStep : t.blocks.steps.title)}
          text={field('text', t.blocks.steps.text, t.blocks.steps.text)}
          data-row={i}
          aria-current={here ? 'step' : undefined}
          aria-label={next ? t.blocks.steps.newStep : t.blocks.steps.stepOf(i + 1, items.length)}
          className={['mo-editor-inline-list-row', here && 'mo-editor-inline-list-row-active', next && 'mo-editor-inline-list-row-next']
            .filter(Boolean)
            .join(' ')}
        />
      )}
    />
  );
}
