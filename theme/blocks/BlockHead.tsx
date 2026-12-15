import type { HeadView } from '@morphemecms/cms/src/standard/head';
import { InProse } from '@morphemecms/cms/src/standard/view';

export default function BlockHead({ view }: { view: HeadView }) {
  const { heading, subheading } = view;
  if (!subheading)
    return heading ? (
      <InProse>
        <h2>{heading}</h2>
      </InProse>
    ) : null;
  return (
    <InProse>
      <hgroup className="mo-block-head">
        {heading && <h2>{heading}</h2>}
        {subheading && <p className="mo-block-head__subheading">{subheading}</p>}
      </hgroup>
    </InProse>
  );
}
