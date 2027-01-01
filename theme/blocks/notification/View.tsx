import Buttons from '@theme/blocks/Buttons';
import Banner from '@theme/ui/Banner';
import { siteT } from '@morphemecms/cms/src/i18n';
import type { NotificationView } from '@morphemecms/cms/src/standard/notification/view';

export default function Notification({ view }: { view: NotificationView }) {
  return (
    <Banner
      text={view.text}
      label={siteT.theme.notice}
      closeLabel={siteT.theme.close}
      closes={view.id}
      containerColor={view.containerColor}
    >
      <Buttons buttons={view.buttons} />
    </Banner>
  );
}
