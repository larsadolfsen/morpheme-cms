import { cookieItems } from '@morphemecms/cms/site/content';
import { blockTexts } from '@morphemecms/cms/site/site';
import { rowsOf } from '@morphemecms/cms/src/standard/cookies/view';

export async function GET() {
  return Response.json(rowsOf(await cookieItems()).map((cookie) => ({ ...cookie, categoryName: blockTexts.cookies[cookie.category] })));
}
