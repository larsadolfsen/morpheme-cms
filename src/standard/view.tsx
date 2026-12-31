import { createContext, useContext, type ComponentType, type ReactNode } from 'react';
import type { BlockData } from '../blocks';
import type { Reading } from './dynamic';
import { shownAt } from '../images';

const Editor = createContext(false);
const Own = createContext(false);

export const InEditor = ({ children }: { children: ReactNode }) => (
  <Editor.Provider value={true}>
    <Own.Provider value={false}>{children}</Own.Provider>
  </Editor.Provider>
);

export const OnSite = ({ children }: { children: ReactNode }) => (
  <Editor.Provider value={false}>
    <Own.Provider value={false}>{children}</Own.Provider>
  </Editor.Provider>
);

export const EditorOwn = ({ children }: { children: ReactNode }) => <Own.Provider value={true}>{children}</Own.Provider>;

export const useOnSite = () => !useContext(Editor);

export function useInText(...classes: (string | false | undefined)[]): string {
  return [useOnSite() && 'mo-is-not-prose mo-is-in-text', ...classes].filter(Boolean).join(' ');
}

export function InProse({ children }: { children: ReactNode }) {
  return useOnSite() ? children : <div className="mo-prose mo-editor-prose-wide">{children}</div>;
}

export const newTabProps = (newTab: boolean) => (newTab ? { target: '_blank', rel: 'noopener' } : {});

export function Link({
  href,
  className,
  children,
  ...rest
}: { href: string; className?: string; children: ReactNode } & Record<string, unknown>) {
  const state = Object.fromEntries(Object.entries(rest).filter(([k]) => k === 'aria-current' || k.startsWith('data-')));
  const own = useContext(Own);
  return useOnSite() || own ? (
    <a href={href} className={className} {...rest}>
      {children}
    </a>
  ) : (
    <span className={className} {...state}>
      {children}
    </span>
  );
}

export type Image = {
  src: string;
  srcset?: string;
  width?: number;
  height?: number;
  alt?: string;
};

export const shownImage = (src: string): Image => ({ src: shownAt(src) });

export type ViewOf<V> = (props: Record<string, any>, data: BlockData) => V | null;

export type LoadContext = {
  texts: Record<string, any>;
  index: number;
  path?: string;
  preview?: boolean;
  html?: string;
  built?: boolean;
  reading?: Reading;
  area?: 'leading' | 'center' | 'trailing';
};

export type Load<V> = (props: Record<string, any>, at: LoadContext) => Promise<V | null>;

export type Contract<V> = {
  load: Load<V>;
  after?: (view: V) => string | undefined;
  across?: boolean;
  beside?: boolean;
};

export const buttonKinds = ['filled', 'tonal', 'elevated', 'outlined', 'text'] as const;
export type ButtonKind = (typeof buttonKinds)[number];

export const blockButtonKinds = ['filled', 'tonal', 'outlined', 'text'] as const;
export type BlockButtonKind = (typeof blockButtonKinds)[number];

export const iconButtonKinds = ['standard', 'filled', 'tonal', 'outlined'] as const;
export type IconButtonKind = (typeof iconButtonKinds)[number];

export type View<V> = ComponentType<{ view: V; headingId?: string }>;
