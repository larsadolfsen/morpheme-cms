import { Link, useInText } from '@morphemecms/cms/src/standard/view';
import type { SiteTitleView } from '@morphemecms/cms/src/standard/sitetitle/view';

export default function SiteTitle({ view: { logo, logoAlt, name, subtitle } }: { view: SiteTitleView }) {
  const inText = useInText();
  const line = subtitle && <div className="mo-app-bar__subtitle">{subtitle}</div>;
  if (!logo && !name) return line && <div className={['mo-app-bar__headline-group', inText].filter(Boolean).join(' ')}>{line}</div>;
  const title = name && <div className="mo-truncate">{name}</div>;
  const link = (
    <Link href="/" className="mo-app-bar__headline mo-row">
      {logo && <img className="mo-keep" src={logo} alt={logoAlt} width={32} height={32} />}
      {line ? (
        <div className="mo-fill">
          {title}
          {line}
        </div>
      ) : (
        title
      )}
    </Link>
  );
  return inText ? <div className={inText}>{link}</div> : link;
}
