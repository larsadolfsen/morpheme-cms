import { useContext, useMemo, useRef } from 'react';
import type { Field } from './schema';
import { sectionBlocks } from './blocks';
import { useBlockDialog } from './BlockDialog';
import MarkdownEditor, { type MarkdownHandle } from './MarkdownEditor';
import { FormField } from './editor/components/FormField';
import { Fields } from './editor/blocks/fields/context';
import { introOf, leadsOfField, looksOf, sectionsFromParts, sectionsToMarkdown } from './sections.mjs';
import { headingLooks, sectionLooks } from '@site/editor';

type Props = {
  field: Field;
  value: Record<string, unknown>[];
  intro?: string;
  page?: { file: string; values: Record<string, unknown> };
  off?: string[];
  onChange: (value: unknown, intro?: string) => void;
};

export default function SectionsField({ field, value, intro, page, off = [], onChange }: Props) {
  const leads = useMemo(() => leadsOfField(field), [field]);
  const list = useMemo(() => sectionBlocks(field.blocks!, leads), [field, leads]);
  const context = useContext(Fields)!;
  const insertable = useMemo(
    () =>
      off.length
        ? { ...field.template, blocks: (field.template?.blocks ?? list.map((b) => b.type)).filter((type) => !off.includes(type)) }
        : field.template,
    [field, list, off],
  );
  const [ask, dialog] = useBlockDialog(list, { ...context, page }, insertable);
  const editor = useRef<MarkdownHandle>(null);
  const markdown = useMemo(() => sectionsToMarkdown(value, leads, field.intro ? intro : undefined), []);
  return (
    <FormField label={field.label}>
      <MarkdownEditor
        ref={editor}
        value={markdown}
        blocks={ask}
        addImage={context.pickImage}
        libraryAlt={context.libraryAlt}
        looks={(items) => looksOf(items, { file: page?.file, leads, sectionLooks, headingLooks })}
        sections
        onChange={() => {
          const parts = editor.current?.parts();
          if (!parts) return;
          if (!field.intro) return onChange(sectionsFromParts(parts, leads));
          const [text, rest] = introOf(parts);
          onChange(sectionsFromParts(rest, leads), text);
        }}
      />
      {dialog}
    </FormField>
  );
}
