import type { ReactNode } from 'react';
import { Fields, WrongField } from './fields';
import type { usePartForm } from './CompanyForm';

export default function PartFormProviders({
  form,
  pageOf,
  children,
}: {
  form: Pick<ReturnType<typeof usePartForm>, 'context' | 'wrongField'>;
  pageOf?: (name: string) => string;
  children: ReactNode;
}) {
  return (
    <Fields.Provider value={{ ...form.context, pageOf }}>
      <WrongField.Provider value={form.wrongField.field}>{children}</WrongField.Provider>
    </Fields.Provider>
  );
}
