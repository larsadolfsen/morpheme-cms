import Button from '@theme/ui/Button';

export type HeaderPhone = { number: string; href: string; label: string; page?: string };

export default function HeaderPhoneButton({
  phone,
  kind,
  page,
  onClick,
}: {
  phone: HeaderPhone;
  kind: 'text' | 'outlined';
  page?: boolean;
  onClick?: () => void;
}) {
  const to = page && phone.page ? phone.page : undefined;
  return (
    <Button href={to ?? phone.href} kind={kind} icon="call" aria-label={to ? undefined : phone.label} onClick={onClick}>
      {phone.number}
    </Button>
  );
}
