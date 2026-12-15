import ListButton from '@theme/blocks/ListButton';
import MoreRows from '@theme/blocks/MoreRows';
import Rows from '@theme/blocks/list/Rows';
import { cutAt, type ListView } from '@morphemecms/cms/src/standard/list/view';
import { useInText } from '@morphemecms/cms/src/standard/view';

export default function ListBlock({ view }: { view: ListView }) {
  const inText = useInText() || undefined;
  const cut = cutAt(view.max, view.items.length);
  return (
    <>
      <MoreRows cut={cut} label={view.showMore} className={inText} after={<ListButton button={view.button} className={inText} />}>
        <Rows items={view.items} segmented={view.design === 'segmented'} className={inText} cut={cut} oneColumn={view.oneColumn} />
      </MoreRows>
    </>
  );
}
