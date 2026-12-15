export function htmlLang(html) {
  const tag = /<html\b[^>]*>/i.exec(String(html))?.[0] ?? '';
  return (
    /\blang\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i
      .exec(tag)
      ?.slice(1)
      .find((v) => v !== undefined) ?? ''
  );
}

export async function pageLanguage(page) {
  const live = await page.evaluate(() => document.documentElement.lang);
  const served = htmlLang(await (await page.request.get(page.url())).text());
  return {
    lang: served,
    live,
    where: `the <html lang> the server sent for ${page.url()}; the live document.documentElement.lang is "${live}"`,
  };
}
