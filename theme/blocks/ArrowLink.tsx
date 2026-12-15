import { Svg } from '@morphemecms/cms/src/icon';
import { Link } from '@morphemecms/cms/src/standard/view';

export default function ArrowLink({ href, label, className }: { href: string; label: string; className?: string }) {
  return (
    <Link href={href} className={className ? `mo-block-arrow-link ${className}` : 'mo-block-arrow-link'}>
      {label}
      <Svg name="arrow_forward" size={18} />
    </Link>
  );
}
