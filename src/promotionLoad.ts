import { buttonsOfActions } from '../lib/itemList.mjs';
import type { ButtonView } from './buttons';
import { loadButtons } from './buttonsLoad';
import { resolveAlt } from './imageAlt.mjs';
import { imageOf } from './standard/load';
import type { Image, Load } from './standard/view';

export type MessageView = { id: string; headline: string; supportingText?: string; image?: Image; buttons: ButtonView[] };

/** What a promotion with a headline, a text, an image and buttons shows. */
export const loadMessage: Load<MessageView> = async ({ '@id': id, name, description, image, potentialAction }) => ({
  id,
  headline: name,
  supportingText: description,
  image: image?.contentUrl && {
    ...imageOf(image.contentUrl),
    alt: resolveAlt({ alt: image.description, decorative: image.decorative }).alt,
  },
  buttons: await loadButtons(buttonsOfActions(potentialAction)),
});
