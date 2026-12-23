import { useSyncExternalStore } from 'react';
import { siteName } from '@site/editor';
import { locale, t } from '../../../i18n';
import { ask } from '../../../ask';
import { notificationKey, withoutKeys } from './notificationKeys.mjs';

export const EDITOR_TYPES = ['site', 'saved', 'failed', 'updates'] as const;
export type EditorType = (typeof EDITOR_TYPES)[number];

export const appType = (app: string, type: string) => `${app}/${type}`;

export type Notification = {
  text: string;
  type: string;
  error?: boolean;
  at: number;
  link?: { text: string; href: string };
};
type Kept = { items: Notification[]; seen: number; told: string[] };
type Choices = { off: string[]; device?: boolean };

const KEY = 'editor-notifications';
const CHOICES = 'editor-notification-settings';
const MAX = 50;
const MAX_TOLD = 200;

function read<T>(key: string, fallback: T, ok: (value: T) => boolean): T {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null') as T | null;
    if (saved && ok(saved)) return { ...fallback, ...saved };
  } catch {}
  return fallback;
}

let kept = read<Kept>(KEY, { items: [], seen: 0, told: [] }, (k) => Array.isArray(k.items));
let choices = read<Choices>(CHOICES, { off: [] }, (c) => Array.isArray(c.off));
const listeners = new Set<() => void>();

function store(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
  listeners.forEach((l) => l());
}
const set = (next: Kept) => store(KEY, (kept = next));
const choose = (next: Choices) => store(CHOICES, (choices = next));

const subscribe = (changed: () => void) => {
  listeners.add(changed);
  return () => listeners.delete(changed);
};

export const isOn = (type: string) => !choices.off.includes(type);

export function remember(item: Omit<Notification, 'at'>, device = true) {
  if (!isOn(item.type)) return;
  set({ ...kept, items: [{ ...item, at: Date.now() }, ...kept.items].slice(0, MAX) });
  if (device) notifyDevice(item.text);
}

export function told(type: string, id: string) {
  const key = `${type}:${id}`;
  if (kept.told.includes(key)) return true;
  set({ ...kept, told: [key, ...kept.told].slice(0, MAX_TOLD) });
  return false;
}

export function markSeen() {
  if (kept.items.some((n) => n.at > kept.seen)) set({ ...kept, seen: Date.now() });
}

export function clearNotifications() {
  set({ ...kept, items: [], seen: Date.now() });
}

export { notificationKey };

export function removeNotifications(keys: string[]) {
  set({ ...kept, items: withoutKeys(kept.items, keys) });
}

export function setOn(type: string, on: boolean) {
  choose({ ...choices, off: on ? choices.off.filter((t) => t !== type) : [...choices.off, type] });
  if (signedUp) signUp().catch(() => {});
}

const allowed = () => typeof Notification !== 'undefined' && Notification.permission === 'granted';
const deviceOn = () => choices.device ?? allowed();

export async function setDevice(on: boolean): Promise<boolean> {
  if (on && typeof Notification === 'undefined') return false;
  if (on && Notification.permission === 'default') await Notification.requestPermission().catch(() => {});
  if (on && !allowed()) return false;
  choose({ ...choices, device: on });
  await (on ? signUp() : signOff()).catch(() => {});
  return true;
}

const PUSH = '/api/push';
let signedUp: string | null = null;

function api(path: string, method: string, body?: unknown) {
  return fetch(path, {
    method,
    cache: 'no-store',
    headers: { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

const pushWorker = async (ready = true) =>
  typeof PushManager === 'undefined' || !navigator.serviceWorker
    ? undefined
    : ready
      ? await navigator.serviceWorker.ready
      : await navigator.serviceWorker.getRegistration('/editor/');

const b64url = (key: ArrayBuffer | null | undefined) =>
  key
    ? btoa(String.fromCharCode(...new Uint8Array(key)))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '')
    : '';

async function signUp() {
  const worker = await pushWorker();
  if (!worker) return;
  const res = await api(PUSH, 'GET');
  if (!res.ok) return;
  const { key } = (await res.json()) as { key: string };
  let subscription = await worker.pushManager.getSubscription();
  if (subscription && b64url(subscription.options.applicationServerKey) !== key) {
    await subscription.unsubscribe();
    subscription = null;
  }
  subscription ??= await worker.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  const signed = await api(PUSH, 'PUT', { subscription: subscription.toJSON(), off: choices.off, locale });
  signedUp = signed.ok ? subscription.endpoint : null;
}

export async function signOff() {
  signedUp = null;
  const subscription = await (await pushWorker(false))?.pushManager.getSubscription();
  if (!subscription) return;
  await api(PUSH, 'DELETE', { endpoint: subscription.endpoint }).catch(() => {});
  await subscription.unsubscribe().catch(() => {});
}

export function syncDevice() {
  (deviceOn() && allowed() ? signUp() : signOff()).catch(() => {});
}

export async function waitOnServer(commit: string, text: string, failText: string): Promise<boolean> {
  if (!signedUp || !isOn('site')) return false;
  const res = await api(`${PUSH}/wait`, 'PUT', { endpoint: signedUp, commit, text, failText }).catch(() => null);
  return !!res?.ok;
}

export function stopServerWait() {
  if (signedUp) api(`${PUSH}/wait`, 'DELETE', { endpoint: signedUp }).catch(() => {});
}

let asking = false;
export async function askToNotify() {
  if (asking || choices.device !== undefined || typeof Notification === 'undefined' || Notification.permission !== 'default') return;
  asking = true;
  try {
    if (await ask(t.app.askNotify, t.app.askNotifyYes)) await setDevice(true);
    else choose({ ...choices, device: false });
  } catch {
  } finally {
    asking = false;
  }
}

async function notifyDevice(text: string) {
  if (document.visibilityState === 'visible' || !deviceOn() || !allowed()) return;
  const options = { body: text, icon: '/editor/icon-192.png', tag: 'site' };
  try {
    const worker = await navigator.serviceWorker?.getRegistration('/editor/');
    if (worker) await worker.showNotification(siteName, options);
    else new Notification(siteName, options);
  } catch {}
}

export const useNotifications = () => useSyncExternalStore(subscribe, () => kept);

export const useNotificationChoices = () => {
  const now = useSyncExternalStore(subscribe, () => choices);
  return { off: now.off, device: now.device ?? allowed() };
};

export const unseen = ({ items, seen }: Kept) => items.filter((n) => n.at > seen).length;
