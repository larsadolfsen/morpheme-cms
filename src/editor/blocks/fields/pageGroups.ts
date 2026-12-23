import type { Field } from '../../../schema';
import type { FieldContext } from './context';
import { t } from '../../../i18n';

export function pageGroups(field: Field, context: FieldContext, options = context.relations[field.to!]) {
  const fixed = field.fixed ? context.relations.fixed.filter((f) => !options.some((o) => o.value === f.value)) : [];
  return fixed.length
    ? [
        { title: t.forms.fixedPages, options: fixed },
        { title: t.forms.pages, options },
      ]
    : [{ title: t.forms.pages, options }];
}
