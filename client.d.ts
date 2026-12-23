/// <reference path="./src/editor/shell/virtual.d.ts" />

declare module 'astro' {
  interface AstroClientDirectives {
    'client:interact'?: boolean;
  }
}
export {};
