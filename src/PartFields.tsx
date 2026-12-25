import { useMemo } from 'react';
import type { RepoFile } from './editor/data/save/github';
import Keywords from './Keywords';
import type { Part } from './schema';
import { FieldList } from './editor/blocks/fields/FieldList';
import { FieldRows } from './editor/blocks/fields/FieldRows';
import type { Env } from './editor/shell/App';
import { preview as blockPreview } from './editor/data/blocks/registry';
import { config, siteOf } from '@site/editor';
import { parseBlock } from '../lib/blocks.mjs';
import { FormColumns } from './editor/components/FormColumns';
import { Preview } from './editor/components/Preview';
import { t } from './i18n';
import type { usePartForm } from './CompanyForm';

export const hasPreview = (part: Part) => !!part.preview;

export default function PartFields({
  part,
  files,
  env,
  form,
}: {
  part: Part;
  files: RepoFile[];
  env: Env;
  form: Pick<ReturnType<typeof usePartForm>, 'base' | 'values' | 'setValues'>;
}) {
  const { base, values, setValues } = form;
  const { file: path, at, fields } = part as Required<Part>;

  const shown = useMemo(() => {
    if (!part.preview) return null;
    const { type, props = {}, shared, variants } = part.preview;
    const data = JSON.parse(base.text) as Record<string, any>;
    Object.assign(at ? (data[at] ??= {}) : data, values);
    const edited = [...files.filter((f) => f.path !== path), { path, oid: '', text: JSON.stringify(data) }];
    const line = new RegExp(`<div data-block="${type}"[^\n]*?></div>`);
    const found = files.map((f) => f.path.startsWith(`${config.folders.pages}/`) && f.text.match(line)?.[0]).find(Boolean);
    const own = (!shared && !variants && found && parseBlock(found)?.props) || props;
    const shownWith = { lists: env.lists, testimonials: env.testimonials, relations: env.relations, site: siteOf(edited, env.site) };
    return (variants ?? [{ label: '', props: {} }]).map((v) => ({
      label: v.label,
      block: blockPreview(type, { ...own, ...v.props }, shownWith),
    }));
  }, [values, files]);

  return (
    <>
      {shown ? (
        <FormColumns
          first={<FieldList fields={fields} value={values} onChange={(v) => setValues(v as Record<string, unknown>)} />}
          main={
            <div>
              <p className="mo-editor-subtitle">{t.company.preview}</p>
              <div className="mo-editor-stack-300">
                {shown.map((s) => (
                  <section key={s.label}>
                    {s.label && <h3 className="mo-editor-preview-label">{s.label}</h3>}
                    <Preview>{s.block}</Preview>
                  </section>
                ))}
              </div>
            </div>
          }
        />
      ) : part.rows ? (
        <FieldRows fields={fields} value={values} onChange={setValues} />
      ) : (
        <FieldList fields={fields} value={values} onChange={(v) => setValues(v as Record<string, unknown>)} />
      )}
      {part.below === 'keywords' && <Keywords files={files} />}
    </>
  );
}
