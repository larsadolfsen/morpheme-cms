// The link under the last row of "Segmented list" and "FAQ list" (`button`: its text and, when it has one, its page). A
// label with a page is a link, drawn as the theme's arrow link (ArrowLink.tsx), because a page is reached by a link; a label without a page
// is still a text button and goes nowhere. `className`: the spacing of a block in the text.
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
