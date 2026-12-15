import Buttons from '@theme/blocks/buttons/Buttons';
import HeaderPhoneButton, { type HeaderPhone } from '@theme/components/HeaderPhoneButton';
import type { ButtonView } from '@morphemecms/cms/src/standard/buttons/view';
import { headerCtaClass } from '@theme/components/headerParts';

export type { HeaderPhone };

export default function HeaderCta({ button, phone }: { button?: ButtonView; phone?: HeaderPhone }) {
  if (!button && !phone) return <span data-editor="header-cta" hidden />;
  return (
    <div data-editor="header-cta" className={headerCtaClass}>
      {phone && <HeaderPhoneButton phone={phone} kind="text" page />}
      {button && <Buttons buttons={[button]} />}
    </div>
  );
}
