import type { StepsView } from '@morphemecms/cms/src/standard/steps/view';
import { useInText } from '@morphemecms/cms/src/standard/view';
import Steps, { Step } from '@theme/ui/Steps';

export default function StepsBlock({ view, headingId }: { view: StepsView; headingId?: string }) {
  return (
    <Steps className={useInText() || 'mo-is-in-text'} aria-labelledby={headingId}>
      {view.items.map((step, i) => (
        <Step key={i} number={i + 1} title={step.title} text={step.text} />
      ))}
    </Steps>
  );
}
