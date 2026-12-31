import FormFrame from './editor/shell/FormFrame';
import { SupportingText } from './ui';
import type { Field, Part } from './schema';
import { problemAt } from './editor/data/save/check';
import { up } from './editor/shell/nav';
import type { usePartForm } from './CompanyForm';

export default function PartFieldPage({
  part,
  field,
  route,
  form,
  back,
}: {
  part: Part;
  field: Field;
  route: string;
  form: ReturnType<typeof usePartForm>;
  back: { href: string; label: string };
}) {
  const { values, setValues, dirty, saving, save, wrongField } = form;
  const { fields } = part as Required<Part>;
  const Page = field.page!;
  const goBack = () => up(`#${route}`);
  return (
    <FormFrame
      title={field.label}
      back={{ ...back, guard: (go) => go() }}
      dirty={dirty}
      saving={saving}
      onSave={() => {
        if (problemAt(fields, values)) goBack();
        return save();
      }}
      wide
    >
      {field.hint && <SupportingText medium>{field.hint}</SupportingText>}
      <Page
        field={field}
        value={String(values[field.name] ?? '')}
        values={values}
        onChange={(v) => {
          if (wrongField.field?.path === field.name) wrongField.field.clear();
          setValues({ ...values, [field.name]: v });
          goBack();
        }}
      />
    </FormFrame>
  );
}
