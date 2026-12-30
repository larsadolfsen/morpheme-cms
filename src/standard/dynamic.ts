import { ITEM_LIST_BLOCKS, fromItemList, toItemList } from '../../lib/itemList.mjs';
import { readDynamic } from '../../lib/dynamicBlock.mjs';

type BuildModule = typeof import('../../lib/storage/buildGateway.mjs');
export type Reading = Record<string, (reader: any, query: any) => Promise<any>>;

let gateway: ReturnType<BuildModule['buildGateway']> | undefined;

/** A block's props with the entries its dynamic `source` reads; the props of a block that isn't dynamic, or that shows a menu, as they are. A page drawn on
 * request gives its own `reading`; a built page reads the site's files. */
export async function withDynamic(type: string, props: Record<string, any>, reading?: Reading): Promise<Record<string, any>> {
  const app = type.includes('/');
  if (props.entryMode !== 'dynamic' || (!app && (props.menu || !ITEM_LIST_BLOCKS.includes(type)))) return props;
  const { buildGateway, typeOfAddress } = await import('../../lib/storage/buildGateway.mjs');
  reading ??= import.meta.env.DEV ? buildGateway(process.cwd()) : (gateway ??= buildGateway(process.cwd()));
  const read = await readDynamic(reading, app ? props : toItemList(type, props), { typeOf: typeOfAddress });
  if (app) return read;
  const { from: _from, howMany: _howMany, ...dynamic } = fromItemList(type, read);
  return dynamic;
}
