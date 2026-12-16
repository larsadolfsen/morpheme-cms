import ArrowLink from '@theme/blocks/ArrowLink';
import Button from '@theme/ui/Button';

export default function ListButton({ button, className }: { button?: { label: string; href?: string }; className?: string }) {
  if (!button) return null;
  const link = Boolean(button.href);
  const own = className ? `mo-block-list__button ${className}` : 'mo-block-list__button';
  return (
    <div className={link ? `${own} mo-is-link` : own}>
      {link ? <ArrowLink href={button.href as string} label={button.label} /> : <Button kind="text">{button.label}</Button>}
    </div>
  );
}
