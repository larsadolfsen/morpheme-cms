/// <reference path="./src/virtual.d.ts" />

declare module 'astro' {
  interface AstroClientDirectives {
    'client:interact'?: boolean;
  }
}
export {};
