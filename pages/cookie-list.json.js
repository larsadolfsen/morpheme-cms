import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { cookieItems } from '@morphemecms/cms/site/content';
import { blockTexts } from '@morphemecms/cms/site/site';
import { blockLoads, blockViews } from '@morphemecms/cms/src/standard/views';

export async function GET() {
  const [cookies, view] = await Promise.all([cookieItems(), blockLoads.cookies.load({}, { texts: blockTexts.cookies, index: 0 })]);
  return Response.json({
    cookies: cookies.map(({ name, category }) => [name, category]),
    table: renderToStaticMarkup(createElement(blockViews.cookies, { view })),
  });
}
