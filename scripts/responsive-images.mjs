#!/usr/bin/env node
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { fetchLiveRecord, hashOf, keyOf, readRecord, RECORD_NAME, takeFromLive, writeRecord } from '../lib/variant-record.mjs';

const ROOT = process.cwd();
const IMAGES = path.join(ROOT, 'public/images');
const SOURCES = [
  { dir: 'uploads', out: 'uploads/' },
  { dir: 'editions', out: 'editions/' },
];
const OUT_DIR = path.join(ROOT, 'public/images/_r');
const MANIFEST = path.join(ROOT, 'src/data/image-manifest.json');
const WIDTHS = [160, 480, 800, 1200];
const SHARE_DIR = path.join(ROOT, 'public/images/_s');
const SHARE = { width: 1200, height: 630 };

async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true }).catch((e) => {
    if (e.code === 'ENOENT') return [];
    throw e;
  });
  const files = await Promise.all(entries.map((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)])));
  return files.flat();
}

const RECORD = path.join(IMAGES, RECORD_NAME);
const LIVE = process.env.MORPHEME_LIVE_URL;
const WEBP_QUALITY = 78;
const SHARE_QUALITY = 80;
const SHARE_KEY = `share-v1:${SHARE.width}x${SHARE.height}:q${SHARE_QUALITY}`;
const previous = await readRecord(RECORD);
const live = await fetchLiveRecord(LIVE);
const record = {};
let fromLive = 0;

async function inPlace(rel, key) {
  const out = path.join(IMAGES, rel);
  const exists = await fs.stat(out).then(
    () => true,
    () => false,
  );
  if (exists && previous[rel] === key) return true;
  if (live[rel] === key && (await takeFromLive(LIVE, rel, out))) {
    fromLive++;
    return true;
  }
  return false;
}

function shareCut(file, width, height) {
  if (width / height >= 1.5) return sharp(file).resize({ ...SHARE, fit: 'cover', position: 'attention' });
  const tall = Math.round((height * SHARE.width) / width);
  const top = Math.round((tall - SHARE.height) * 0.2);
  return sharp(file)
    .resize({ width: SHARE.width, height: tall })
    .extract({ left: 0, top, ...SHARE });
}

const isImage = (f) => /\.(webp|jpe?g|png)$/i.test(f);
const files = [];
for (const { dir, out } of SOURCES) {
  const src = path.join(IMAGES, dir);
  for (const file of (await walk(src)).filter(isImage)) {
    const rel = path.relative(src, file).split(path.sep).join('/');
    files.push({ file, url: `/images/${dir}/${rel}`, outBase: out + rel });
  }
}
const manifest = {};
let written = 0;

async function make({ file, url, outBase }) {
  const { width, height } = await sharp(file).metadata();
  if (!width || !height) return null;
  const hash = hashOf(await fs.readFile(file));
  const variants = [];
  const entries = {};
  for (const w of WIDTHS.filter((w) => w < width)) {
    const outRel = outBase.replace(/\.[a-z]+$/i, `-${w}.webp`);
    const out = path.join(OUT_DIR, outRel);
    const rel = `_r/${outRel}`;
    const key = keyOf(hash, w, 'webp', WEBP_QUALITY);
    if (!(await inPlace(rel, key))) {
      await fs.mkdir(path.dirname(out), { recursive: true });
      await sharp(file).resize({ width: w }).webp({ quality: WEBP_QUALITY }).toFile(out);
      written++;
    }
    entries[rel] = key;
    variants.push({ w, src: `/images/_r/${outRel}` });
  }
  const shareRel = outBase.replace(/\.[a-z]+$/i, '.jpg');
  const shareOut = path.join(SHARE_DIR, shareRel);
  const shareKey = keyOf(hash, SHARE_KEY);
  if (!(await inPlace(`_s/${shareRel}`, shareKey))) {
    await fs.mkdir(path.dirname(shareOut), { recursive: true });
    await shareCut(file, width, height).flatten({ background: '#ffffff' }).jpeg({ quality: SHARE_QUALITY, mozjpeg: true }).toFile(shareOut);
    written++;
  }
  entries[`_s/${shareRel}`] = shareKey;
  const blur = `data:image/webp;base64,${(await sharp(file).resize({ width: 20 }).webp({ quality: 20 }).toBuffer()).toString('base64')}`;
  return { url, entries, entry: { width, height, variants, share: `/images/_s/${shareRel}`, blur } };
}

const jobs = Math.max(
  1,
  Number.parseInt(process.env.MORPHEME_IMAGE_JOBS ?? '', 10) ||
    Math.min(8, Math.floor(os.availableParallelism() / Math.max(1, sharp.concurrency()))),
);
const results = new Array(files.length);
let next = 0;
await Promise.all(
  Array.from({ length: Math.min(jobs, files.length) }, async () => {
    while (next < files.length) {
      const i = next++;
      results[i] = await make(files[i]);
    }
  }),
);
for (const r of results) {
  if (!r) continue;
  manifest[r.url] = r.entry;
  Object.assign(record, r.entries);
}

await fs.mkdir(path.dirname(MANIFEST), { recursive: true });
await fs.writeFile(MANIFEST, JSON.stringify(manifest) + '\n');
await writeRecord(RECORD, { ...Object.fromEntries(Object.entries(previous).filter(([rel]) => rel.startsWith('_video/'))), ...record });
console.log(
  `responsive-images: ${files.length} images, ${written} variants written${fromLive ? `, ${fromLive} taken from the live site` : ''}`,
);
