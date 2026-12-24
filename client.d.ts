/// <reference path="./src/editor/shell/virtual.d.ts" />

declare module 'astro' {
  interface AstroClientDirectives {
    'client:interact'?: boolean;
  }
}
declare global {
  namespace App {
    interface Locals {
      reading?: import('./src/standard/dynamic').Reading;
      assets?: { fetch: (request: Request) => Promise<Response> };
    }
  }
}
export {};
