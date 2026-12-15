const CONTROL = /\p{Cc}/u;

const HTTP = /^https?:\/\/[^\s\\]+$/i;
const BLOB = /^blob:https?:\/\/[^\s\\]+$/i;
const DATA_IMAGE = /^data:image\/(?:png|jpeg|webp|gif|avif|svg\+xml)(?:;[a-z0-9=-]+)*,[^\s]*$/i;
const ROOT_PATH = /^\/(?![/\\])[^\\]*$/;
const RELATIVE_PATH = /^(?![a-z][a-z0-9+.-]*:)(?![/\\\s])[^\\]*$/i;
const ROUTE = /^#[^\s\\]*$/;

export function isSafeImageSrc(value) {
  if (typeof value !== 'string' || value === '' || CONTROL.test(value)) return false;
  return HTTP.test(value) || BLOB.test(value) || DATA_IMAGE.test(value) || ROOT_PATH.test(value) || RELATIVE_PATH.test(value);
}

export function isSafeHref(value) {
  if (typeof value !== 'string' || value === '' || CONTROL.test(value)) return false;
  return HTTP.test(value) || ROUTE.test(value) || ROOT_PATH.test(value) || RELATIVE_PATH.test(value);
}

function baseUrl() {
  const here = typeof document === 'object' && document.baseURI ? document.baseURI : typeof location === 'object' ? location.href : '';
  return /^https?:/i.test(here) ? here : 'http://localhost/';
}

export function safeImageSrc(value) {
  if (!isSafeImageSrc(value)) return undefined;
  let url;
  try {
    url = new URL(value, baseUrl());
  } catch {
    return undefined;
  }
  if (url.protocol === 'https:' || url.protocol === 'http:' || url.protocol === 'blob:') return url.href;
  if (url.protocol === 'data:' && /^data:image\//i.test(url.href)) return url.href;
  return undefined;
}

const HTML_META = /["<>]/g;
const encoded = (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase();

export function safeHref(value) {
  return isSafeHref(value) ? value.replace(HTML_META, encoded) : undefined;
}
