import type { ComponentProps } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { snackbar } from '../lib/snackbar';
import { SiteSnackbar } from './themeUi';

export function siteSnackbar(props: ComponentProps<typeof SiteSnackbar>, ms?: number): HTMLElement {
  const host = document.createElement('div');
  flushSync(() => createRoot(host).render(<SiteSnackbar {...props} />));
  const element = host.firstElementChild as HTMLElement;
  snackbar({ text: props.text, error: props.error, ms, element });
  return element;
}
