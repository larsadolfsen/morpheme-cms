export type Hsv = { h: number; s: number; v: number };

export function hsvOf(color: string): Hsv {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  const h = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: h * 60, s: max ? d / max : 0, v: max };
}

export function hexOf({ h, s, v }: Hsv): string {
  const part = (n: number) => {
    const k = (n + h / 60) % 6;
    const c = v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
    return Math.round(c * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${part(5)}${part(3)}${part(1)}`;
}

export const clamp = (n: number) => Math.min(1, Math.max(0, n));

export const swatchEdge = 'mo-editor-swatch-edge';

export const percent = (n: number) => `${Math.round(n * 100)} %`;

export const thumb = 'mo-editor-drag-thumb';
