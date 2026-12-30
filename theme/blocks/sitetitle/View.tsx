import { useInText } from '@morphemecms/cms/src/standard/view';
import type { SiteTitleView } from '@morphemecms/cms/src/standard/sitetitle/view';
import { AppBarTitle } from '@theme/ui/AppBar';

export default function SiteTitle({ view: { logo, logoAlt, name, subtitle } }: { view: SiteTitleView }) {
  return (
    <AppBarTitle
      href="/"
      logo={logo ? { src: logo, alt: logoAlt } : undefined}
      headline={name}
      subtitle={subtitle}
      className={useInText()}
    />
  );
}
