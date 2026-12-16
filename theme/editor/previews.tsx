import { createContext, useContext, type ReactNode } from 'react';
import type { BlockData, BlockProps, DrawBlock } from '@morphemecms/cms/src/blocks';
import type { SiteData } from '@site/sitedata';

export const cx = (...names: unknown[]) => names.filter(Boolean).join(' ');
export type Props = BlockProps & Record<string, any>;
export type Contact = BlockData['site']['contact'];

export const Texts = createContext<Pick<SiteData, 'labels' | 'blocks'> | null>(null);
export const useTexts = () => useContext(Texts)!;

export const contactOf = (data: BlockData): Contact => data.site.contact;

const withoutTags = (text: string) => {
  let out = text;
  for (let before = ''; before !== out;) {
    before = out;
    out = out.replace(/<[^>]+>/g, '');
  }
  return out;
};

export const plainParagraphs = (markdown: string) =>
  markdown
    .split(/\n\s*\n/)
    .map((p) =>
      withoutTags(
        p
          .replace(/^#+\s*/, '')
          .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
          .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1'),
      )
        .replace(/[*_`>]/g, '')
        .trim(),
    )
    .filter(Boolean);

export const Text = ({ heading, body }: { heading?: string; body: string }) => (
  <div className="mo-prose mo-text-whole">
    {heading && <h2>{heading}</h2>}
    {plainParagraphs(body).map((p, i) => (
      <p key={i}>{p}</p>
    ))}
  </div>
);

export type Preview = (props: Props, data: BlockData, block: DrawBlock) => ReactNode;

export const everyFixedPage: Record<string, Preview> = {
  text: (props) => <Text heading={props.heading} body={String(props.body ?? '')} />,
};

export const fixedPages: Record<string, Record<string, Preview>> = {};
