import { Hct, SchemeTonalSpot, argbFromHex, hexFromArgb } from '@material/material-color-utilities';

export function neutralVariant20(source: unknown): string | undefined {
  if (typeof source !== 'string' || !/^#[0-9a-f]{6}$/i.test(source)) return undefined;
  return hexFromArgb(new SchemeTonalSpot(Hct.fromInt(argbFromHex(source)), false, 0, '2025').neutralVariantPalette.tone(20)).toLowerCase();
}

export const PRIMARY_TONES = [10, 30, 80, 90] as const;
export function primaryTones(source: unknown): Record<number, string> | undefined {
  if (typeof source !== 'string' || !/^#[0-9a-f]{6}$/i.test(source)) return undefined;
  const palette = new SchemeTonalSpot(Hct.fromInt(argbFromHex(source)), false, 0, '2025').primaryPalette;
  return Object.fromEntries(PRIMARY_TONES.map((tone) => [tone, hexFromArgb(palette.tone(tone)).toLowerCase()]));
}
