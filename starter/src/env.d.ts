/// <reference types="astro/client" />
/// <reference types="@morphemecms/cms/client" />

declare module 'cloudflare:workers' {
  export const env: { CONTENT?: unknown };
}
