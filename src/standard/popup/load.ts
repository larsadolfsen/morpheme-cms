import { buttonsOfActions } from '../../../lib/itemList.mjs';
import { loadButtons } from '../../buttonsLoad';
import { imageOf } from '../load';
import type { Load } from '../view';
import type { PopupView } from './view';

export const load: Load<PopupView> = async ({ '@id': id, name, description, image, potentialAction }) => ({
  id,
  headline: name,
  supportingText: description,
  image: image?.contentUrl && { ...imageOf(image.contentUrl), alt: image.description ?? '' },
  buttons: await loadButtons(buttonsOfActions(potentialAction)),
});
