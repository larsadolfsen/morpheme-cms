import type { StepsView, Step } from '@morphemecms/cms/src/standard/steps/view';
import { useInText } from '@morphemecms/cms/src/standard/view';

export default function Steps({ view }: { view: StepsView }) {
  return (
    <>
      <StepList items={view.items} className={useInText() || 'mo-is-in-text'} />
    </>
  );
}

function StepList({ items, className }: { items: Step[]; className?: string }) {
  return (
    <ol className={className ? `mo-block-steps ${className}` : 'mo-block-steps'}>
      {items.map((s, i) => (
        <li key={i} className="mo-block-steps__step">
          <span aria-hidden="true" className="mo-block-steps__step-number">
            {i + 1}
          </span>
          <div className="mo-block-steps__step-body">
            {s.title && <h3 className="mo-block-steps__step-title">{s.title}</h3>}
            {s.text && <p className="mo-block-steps__step-text">{s.text}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
