import { ITEM_LIST_BLOCKS, fromItemList, toItemList } from '../../lib/itemList.mjs';
import { readDynamic } from '../../lib/dynamicBlock.mjs';

type BuildModule = typeof import('../../lib/storage/buildGateway.mjs');

let gateway: ReturnType<BuildModule['buildGateway']> | undefined;

/** A block's props with the entries its dynamic `source` reads; the props of a block that isn't dynamic as they are. */
export async function withDynamic(type: string, props: Record<string, any>): Promise<Record<string, any>> {
  if (props.entryMode !== 'dynamic' || !ITEM_LIST_BLOCKS.includes(type)) return props;
  const { buildGateway, typeOfAddress } = await import('../../lib/storage/buildGateway.mjs');
  const reading = import.meta.env.DEV ? buildGateway(process.cwd()) : (gateway ??= buildGateway(process.cwd()));
  const read = await readDynamic(reading, toItemList(type, props), { typeOf: typeOfAddress });
  const { from: _from, howMany: _howMany, ...dynamic } = fromItemList(type, read);
  return dynamic;
}
