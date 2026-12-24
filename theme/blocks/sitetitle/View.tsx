import { Link, useInText } from '@morphemecms/cms/src/standard/view';
import type { SiteTitleView } from '@morphemecms/cms/src/standard/sitetitle/view';

export default function SiteTitle({ view: { logo, logoAlt, name, subtitle } }: { view: SiteTitleView }) {
  const inText = useInText();
  const link = (logo || name) && (
    <Link href="/" className={['mo-app-bar__headline mo-row', !subtitle && inText].filter(Boolean).join(' ')}>
      {logo && <img className="mo-keep" src={logo} alt={logoAlt} width={32} height={32} />}
      {name && <span className="mo-truncate">{name}</span>}
    </Link>
  );
  if (!subtitle) return link;
  return (
    <div className={['mo-app-bar__headline-group', inText].filter(Boolean).join(' ')}>
      {link}
      <span className="mo-app-bar__subtitle">{subtitle}</span>
    </div>
  );
}
