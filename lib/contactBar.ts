export function fromContactBar(data: Record<string, unknown>, contactPath: string): Record<string, unknown> {
  if (data.type !== 'contactbar') return data;
  const { phoneLabel, contactLabel, contactPage, ...rest } = data;
  const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');
  return {
    ...rest,
    type: 'bookingbar',
    buttons: [
      { label: text(phoneLabel), to: 'phone' },
      { label: text(contactLabel), to: 'page', href: text(contactPage) || contactPath },
    ],
  };
}
