export const PROMOTION_COMPONENTS = [
  'BasicDialog',
  'ModalBottomSheet',
  'Banner',
  'StandardBottomSheet',
  'SmallExtendedFab',
  'MediumExtendedFab',
  'LargeExtendedFab',
  'FabMenu',
];

/** Whether a document is a promotion: a block of its own that no page places. @param {Record<string, any>} document */
export const isPromotion = (document) => document['@type'] === 'WebPageElement' && PROMOTION_COMPONENTS.includes(document.componentType);
