import type { BlockData, BlockProps, SiteBlock } from '../../../blocks';
import { accepted } from '../../../ask';
import { t } from '../../../i18n';
import { isEmptyRow } from '../../../inlineRows.mjs';
import type { Field } from '../../../schema';
import { isDynamic } from '../../../standard/rows/rows.mjs';
import { EditLink } from './EditLink';
import { FieldList } from './FieldList';
import { preview } from '../../data/blocks/registry';
import { Preview } from '../../components/Preview';

/** The fields of a block, with what it looks like when it can't be seen on the page. A change that hides something a person wrote is
 * asked about first. */
export function BlockForm({
  block,
  fields,
  values,
  data,
  onChange,
}: {
  block: SiteBlock;
  fields: Field[];
  values: BlockProps;
  data: BlockData;
  onChange: (next: BlockProps) => void;
}) {
  const change = async (next: BlockProps) => {
    const turns = !isDynamic(block.fields, values) && isDynamic(block.fields, next);
    const entries = turns && Array.isArray(next.items) ? next.items.filter((i) => !isEmptyRow(i)).length : 0;
    const warnings = [
      ...(entries ? [{ title: t.blocks.dynamicBlock.showDynamic, text: t.blocks.dynamicBlock.keepsEntries(entries) }] : []),
      ...(block.warnings?.(values, next, data) ?? []),
    ];
    if (!warnings.length || (await accepted(warnings))) onChange(next);
  };
  return (
    <>
      {block.edit && (
        <p className="mo-editor-block-dialog-note">
          <EditLink edit={block.edit} />
        </p>
      )}
      {block.preview && <Preview>{preview(block.type, values, data)}</Preview>}
      <FieldList fields={fields} value={values} onChange={(next) => void change(next as BlockProps)} />
    </>
  );
}
