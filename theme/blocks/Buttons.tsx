import Button from '@theme/ui/Button';
import type { ButtonView } from '@morphemecms/cms/src/buttons';

export default function Buttons({ buttons, className }: { buttons: ButtonView[]; className?: string }) {
  return (
    <>
      {buttons.map((b, i) => (
        <Button
          key={i}
          href={b.href}
          copyText={b.copyText}
          kind={b.kind}
          icon={b.icon !== 'arrow_forward' ? b.icon : undefined}
          trailingIcon={b.icon === 'arrow_forward' ? 'arrow_forward' : undefined}
          data-open={b.open}
          command={b.opens && 'show-modal'}
          commandfor={b.opens}
          className={className}
          aria-label={b.label}
        >
          {b.text}
        </Button>
      ))}
    </>
  );
}
