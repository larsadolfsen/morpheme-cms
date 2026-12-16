export const GET = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\nDisallow: /editor/\nDisallow: /oauth/\n\nSitemap: ${new URL('sitemap-index.xml', site)}\n`);
