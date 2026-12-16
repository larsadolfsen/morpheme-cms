import { isColor, pageColor, type Colors } from '../lib/colors';
import { colorsCss } from '../lib/dynamic-colors';
import { motionCss, type MotionScheme } from '../lib/motion';

export { colorPairs, colorRoles } from '@site/editor';

export type Theme = 'light' | 'auto' | 'dark';

const KEY = 'editor-theme';

export function savedTheme(): Theme {
  try {
    const t = localStorage.getItem(KEY);
    return t === 'light' || t === 'dark' ? t : 'auto';
  } catch {
    return 'auto';
  }
}

export function setTheme(theme: Theme) {
  try {
    if (theme === 'auto') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, theme);
  } catch {}
  applyTheme(theme);
}

const bars = () => Array.from(document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'));
const isDark = (m: HTMLMetaElement) => m.media.includes('dark');

let held: 'light' | 'dark' | null = null;

export function holdTheme(mode: 'light' | 'dark' | null) {
  held = mode;
  applyTheme(savedTheme());
}

export function shownMode(): 'light' | 'dark' {
  const theme = held ?? savedTheme();
  if (theme !== 'auto') return theme;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(chosen: Theme) {
  const theme = held ?? chosen;
  const root = document.documentElement;
  if (theme === 'auto') delete root.dataset.theme;
  else root.dataset.theme = theme;
  const scheme = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (scheme) scheme.content = theme === 'auto' ? 'light dark' : theme;
  const all = bars();
  const picked = all.find((m) => isDark(m) === (theme === 'dark'));
  for (const m of all) m.content = (theme === 'auto' ? m.dataset.color : picked?.dataset.color) ?? m.content;
}

export function applyColors(colors: Colors) {
  let css: string;
  try {
    css = colorsCss(colors);
  } catch {
    return;
  }
  const style = document.getElementById('site-colors');
  if (style && style.textContent !== css) style.textContent = css;
  for (const m of bars()) {
    const bg = pageColor(colors[isDark(m) ? 'dark' : 'light']);
    if (isColor(bg)) m.dataset.color = bg;
  }
  applyTheme(savedTheme());
}

export function applyMotion(scheme: MotionScheme) {
  const css = motionCss(scheme);
  const style = document.getElementById('site-motion');
  if (style && style.textContent !== css) style.textContent = css;
  document.documentElement.dataset.motionScheme = scheme;
}
