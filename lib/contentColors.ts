import type { Colors } from './colors.ts';
import { dynamicColors, dynamicProblems, sourceColorsOf, type ColorRoles, type ContentBased } from './dynamic-colors';

export type ContentColors = {
  forPage: (images: string[], onRead?: (image: string) => void) => (image: unknown, choice: unknown) => Promise<Colors | undefined>;
};

export function contentColorsEngine(options: {
  pixels: (image: string) => Promise<Uint8ClampedArray | undefined>;
  roles: ColorRoles;
  readable: (colors: Colors) => boolean;
}): ContentColors {
  const { pixels, roles, readable } = options;
  const sources = new Map<string, Promise<string | undefined>>();
  const made = new Map<string, Colors | undefined>();
  const sourceOf = (image: string) => {
    if (!sources.has(image))
      sources.set(
        image,
        pixels(image).then((bytes) => (bytes ? sourceColorsOf(bytes)[0] : undefined)),
      );
    return sources.get(image)!;
  };

  return {
    forPage(images, onRead) {
      const allowed = new Set(images);
      return async (image, choice) => {
        if (typeof image !== 'string' || !allowed.has(image)) return undefined;
        if (dynamicProblems(choice, 'contentBased').length) return undefined;
        const { variant, contrast } = choice as ContentBased;
        onRead?.(image);
        const key = JSON.stringify([image, variant, contrast]);
        if (!made.has(key)) {
          const source = await sourceOf(image);
          const colors = source ? dynamicColors({ source, variant, contrast }, roles) : undefined;
          made.set(key, colors && readable(colors) ? colors : undefined);
        }
        return made.get(key);
      };
    },
  };
}
