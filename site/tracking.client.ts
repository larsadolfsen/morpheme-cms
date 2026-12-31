import { CONSENT_CATEGORIES, isConsentCategory, type ConsentCategory } from '@morphemecms/cms/lib/cookieCategories.mjs';
import { tracking } from './tracking';
import { site } from './site';

export type Consent = Partial<Record<ConsentCategory, boolean>>;
const KEY = 'consent';
const MAX_AGE = 365 * 24 * 60 * 60 * 1000;

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
  }
}

const params = new URLSearchParams(location.search);
try {
  if (params.get('tracking') === 'test') sessionStorage.setItem('tracking-test', '1');
} catch {}
export const testing = (() => {
  try {
    return sessionStorage.getItem('tracking-test') === '1';
  } catch {
    return false;
  }
})();
const live = tracking.hosts.includes(location.hostname) || testing;

export function storedConsent(): Consent | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (!saved || typeof saved.choices !== 'object' || !saved.choices || Date.now() - saved.at >= MAX_AGE) return undefined;
    return Object.fromEntries(
      Object.entries(saved.choices).filter(([category, yes]) => isConsentCategory(category) && typeof yes === 'boolean'),
    ) as Consent;
  } catch {
    return undefined;
  }
}

const granted = (category: ConsentCategory) => storedConsent()?.[category] === true;

function googleSignals() {
  const yes = (...categories: ConsentCategory[]) => (categories.some(granted) ? 'granted' : 'denied');
  return {
    analytics_storage: yes('statistics'),
    ad_storage: yes('marketing', 'targeting'),
    ad_user_data: yes('marketing', 'targeting'),
    ad_personalization: yes('targeting'),
  };
}

function googleSettings() {
  window.gtag('set', 'allow_google_signals', granted('targeting'));
  window.gtag('set', 'allow_ad_personalization_signals', granted('targeting'));
}

export function googleConsent() {
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag === 'function') return;
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  };
  window.gtag('consent', 'default', googleSignals());
  googleSettings();
  window.gtag('js', new Date());
}

let tagged = false;

export function googleTag(id: string, config: Record<string, unknown> = {}) {
  googleConsent();
  window.gtag('config', id, config);
  if (tagged) return;
  tagged = true;
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
}

const pattern = (name: string) => new RegExp(`^${name.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`);
const COOKIES: Record<ConsentCategory, RegExp[]> = {
  preferences: [],
  statistics: [/^(_ga(_.+)?|_gid|_gat(_.+)?)$/],
  marketing: [/^_gcl_.+$/],
  targeting: [],
};

type Listed = [name: string, category: ConsentCategory][];
const banner = document.getElementById('cookie-consent')?.dataset;
const own: Listed = JSON.parse(banner?.cookies ?? '[]');
let listed = banner?.cookiesSource ? undefined : own;

async function readList(source: string) {
  listed = [];
  let current = own;
  try {
    const response = await fetch(source, { priority: 'low', signal: AbortSignal.timeout(5000) });
    if (response.ok)
      current = (await response.json()).map(({ name, category }: { name: string; category: ConsentCategory }) => [name, category]);
  } catch {}
  listed = current;
  removeDeclined();
}

function removeDeclined() {
  const categories = CONSENT_CATEGORIES.filter((category) => !granted(category));
  if (!categories.length || !document.cookie) return;
  if (!listed) void readList(banner!.cookiesSource!);
  const patterns = [
    ...categories.flatMap((category) => COOKIES[category]),
    ...(listed ?? []).filter(([, category]) => categories.includes(category)).map(([name]) => pattern(name)),
  ];
  const names = document.cookie
    .split(';')
    .map((c) => c.split('=')[0].trim())
    .filter((name) => patterns.some((p) => p.test(name)));
  if (!names.length) return;
  const labels = location.hostname.split('.');
  const domains = ['', ...labels.slice(0, -1).map((_, i) => `; domain=.${labels.slice(i).join('.')}`)];
  for (const name of names)
    for (const domain of domains) document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT${domain}`;
}

export function consentId(): string | null {
  try {
    const id = JSON.parse(localStorage.getItem(KEY) ?? 'null')?.id;
    return typeof id === 'string' ? id : null;
  } catch {
    return null;
  }
}

export function choose(consent: Consent) {
  const id = consentId() ?? crypto.randomUUID();
  try {
    localStorage.setItem(KEY, JSON.stringify({ choices: consent, at: Date.now(), id }));
  } catch {}
  logConsent(id, consent);
  if (typeof window.gtag === 'function') {
    window.gtag('consent', 'update', googleSignals());
    googleSettings();
  }
  removeDeclined();
  if (started.some((categories) => !categories.some(granted))) return location.reload();
  for (const wait of waiting.splice(0)) afterConsent(wait.categories, wait.run);
}

function logConsent(id: string, consent: Consent) {
  if (testing) return;
  fetch('/api/consent', { method: 'POST', keepalive: true, body: JSON.stringify({ id, choices: consent }) }).catch(() => {});
}

export function track(name: string, data: Record<string, unknown> = {}) {
  if (!CONSENT_CATEGORIES.some(granted)) return;
  if (!live) return console.info('[tracking]', name, data);
  dispatchEvent(new CustomEvent('tracking', { detail: { name, data } }));
}

const waiting: { categories: ConsentCategory[]; run: () => void }[] = [];
const started: ConsentCategory[][] = [];

let told = false;

function start(categories: ConsentCategory[], run: () => void) {
  if (!live) {
    if (!told)
      console.info(
        `[tracking] Not on ${tracking.hosts[0]}: tags are not loaded, and events are only logged here. Add ?tracking=test to send them.`,
      );
    told = true;
    return;
  }
  started.push(categories);
  run();
}

export const consentOf = (meta: HTMLElement | null) => (meta?.dataset.consent ?? '').split(' ').filter(isConsentCategory);

export function afterConsent(categories: ConsentCategory[], run: () => void) {
  if (categories.some(granted)) start(categories, run);
  else waiting.push({ categories, run });
}

removeDeclined();

addEventListener('booking:done', (e) => track('book_appointment', { method: (e as CustomEvent).detail?.method }));

document.addEventListener('click', (e) => {
  const link = (e.target as Element | null)?.closest?.('a');
  const href = link?.getAttribute('href') ?? '';
  if (href.startsWith('tel:')) track('click_to_call', { link_url: href });
  else if (href.startsWith('mailto:')) track('email_click', { link_url: href });
  else if (href === site.bookingPath) track('open_booking', { page: location.pathname });
});
