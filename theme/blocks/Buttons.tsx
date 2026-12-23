import Button from '@theme/ui/Button';
import type { ButtonView } from '@morphemecms/cms/src/standard/buttons/view';

export default function Buttons({ buttons, className, onClick }: { buttons: ButtonView[]; className?: string; onClick?: () => void }) {
  return (
    <>
      {buttons.map((b, i) => (
        <Button
          key={i}
          href={b.href}
          kind={b.kind}
          icon={b.icon !== 'arrow_forward' ? b.icon : undefined}
          trailingIcon={b.icon === 'arrow_forward' ? 'arrow_forward' : undefined}
          data-open={b.open}
          className={className}
          aria-label={b.label}
          onClick={onClick}
        >
          {b.text}
        </Button>
      ))}
    </>
  );
}
