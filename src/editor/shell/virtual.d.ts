declare module 'virtual:material-symbols' {
  const files: Record<string, string>;
  export default files;
}

declare module 'virtual:material-symbols-ssr' {
  const files: Record<string, string>;
  export default files;
}

declare module 'virtual:app-folders' {
  const folders: Record<string, { files: string[]; csp?: Partial<Record<string, string[]>> }>;
  export default folders;
}

declare module 'virtual:old-page-colors' {
  const loaders: Record<string, () => Promise<{ default: unknown }>>;
  export default loaders;
}

declare module 'virtual:icon/*' {
  const svg: string;
  export default svg;
}
declare module 'virtual:theme-icons' {
  export const themeIcons: Record<string, string>;
  export const iconReplacements: Record<string, string>;
}

declare module 'virtual:theme-coverage' {
  const coverage: {
    theme: string;
    parts: Record<string, { group: 'ui' | 'frame'; status: 'own' | 'partly' | 'material'; pieces: number; missing: string[] }>;
  } | null;
  export default coverage;
}

declare module '@app/self' {
  const self: { readonly id: string };
  export default self;
}

declare module 'virtual:site-facts' {
  const facts: { dirs: string[]; pageAddresses: string[]; contactText: string };
  export default facts;
}
