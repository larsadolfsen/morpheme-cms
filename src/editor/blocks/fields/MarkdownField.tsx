import { useRef, useContext } from 'react';
import MarkdownEditor, { type MarkdownHandle } from '../../../MarkdownEditor';
import type { Template } from '../../../schema';
import { Fields } from './context';
import { useBlockDialog, IMAGE } from '../../../BlockDialog';

export function MarkdownField({ value, onChange }: { value: string; onChange: (v: unknown) => void }) {
  const editor = useRef<MarkdownHandle>(null);
  return (
    <MarkdownEditor
      ref={editor}
      short
      value={value}
      onChange={() => {
        const markdown = editor.current?.markdown();
        if (markdown != null) onChange(markdown.trimEnd());
      }}
    />
  );
}

export function MarkdownWithBlocks({ value, template, onChange }: { value: string; template: Template; onChange: (v: unknown) => void }) {
  const editor = useRef<MarkdownHandle>(null);
  const context = useContext(Fields)!;
  const [blocks, dialog] = useBlockDialog(
    undefined,
    {
      lists: context.lists,
      testimonials: context.testimonials,
      relations: context.relations,
      site: context.site,
      path: context.page,
      libraryAlt: context.libraryAlt,
    },
    template,
    { crop: false },
  );
  const images = !template.blocks || template.blocks.includes(IMAGE);
  return (
    <>
      <MarkdownEditor
        ref={editor}
        short
        value={value}
        blocks={blocks}
        addImage={images ? context.pickImage : undefined}
        libraryAlt={context.libraryAlt}
        onChange={() => {
          const markdown = editor.current?.markdown();
          if (markdown != null) onChange(markdown.trimEnd());
        }}
      />
      {dialog}
    </>
  );
}
