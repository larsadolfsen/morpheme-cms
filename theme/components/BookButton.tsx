import Button, { type ButtonSize } from '@theme/ui/Button';

export default function BookButton({
  href,
  label,
  size,
  className,
}: {
  href: string;
  label: string;
  size?: ButtonSize;
  className?: string;
}) {
  return (
    <Button href={href} size={size} data-open="booking" className={className}>
      {label}
    </Button>
  );
}
