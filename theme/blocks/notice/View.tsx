import { useInText } from '@morphemecms/cms/src/standard/view';
import type { NoticeView } from '@morphemecms/cms/src/standard/notice/view';
import Card from '@theme/ui/Card';

export default function Notice({ view }: { view: NoticeView }) {
  return (
    <Card
      as="aside"
      kind="filled"
      className={useInText('mo-block-notice')}
      data-until={view.until ?? undefined}
      supporting={<p dangerouslySetInnerHTML={{ __html: view.html }} />}
    />
  );
}
