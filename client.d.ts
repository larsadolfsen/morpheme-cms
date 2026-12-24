/// <reference path="./src/editor/shell/virtual.d.ts" />

declare module 'astro' {
  interface AstroClientDirectives {
    'client:interact'?: boolean;
  }
}
declare global {
  namespace App {
    interface Locals {
      assets?: { fetch: (request: Request) => Promise<Response> };
    }
  }
}
export {};
