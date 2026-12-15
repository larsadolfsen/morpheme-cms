#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { fetchLiveRecord, keyOf, readRecord, RECORD_NAME, takeFromLive, writeRecord } from '../lib/variant-record.mjs';
import { stillName, videoOf, vimeoInfo } from '../lib/video-id.mjs';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'public/images/_video');
const WIDTHS = [480, 960];
const QUALITY = 78;
const RECORD = path.join(ROOT, 'public/images', RECORD_NAME);
const LIVE = process.env.MORPHEME_LIVE_URL;
const LINK = /(?:https?:)?(?:\/\/)?(?:[\w-]+\.)*(?:youtube(?:-nocookie)?\.com|youtu\.be|vimeo\.com)\/[^\s"'<>()[\]\\]*/gi;

async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true }).catch(() => []);
  const files = await Promise.all(entries.map((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)])));
  return files.flat();
}

const texts = [...(await walk(path.join(ROOT, 'src/content'))), ...(await walk(path.join(ROOT, 'src/data')))].filter((f) =>
  /\.(md|json)$/.test(f),
);
const videos = new Map();
for (const file of texts)
  for (const [link] of (await fs.readFile(file, 'utf8')).replaceAll('&quot;', '"').replaceAll('&amp;', '&').matchAll(LINK)) {
    const video = videoOf(link);
    if (video) videos.set(stillName(video), video);
  }

const download = async (url) => {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    return res.ok ? res : null;
  } catch {
    return null;
  }
};

async function still(video) {
  if (video.site === 'vimeo') {
    const url = (await (await download(vimeoInfo(video, 1280)))?.json().catch(() => null))?.thumbnail_url;
    const res = url && (await download(url));
    return res ? Buffer.from(await res.arrayBuffer()) : null;
  }
  for (const size of ['maxresdefault', 'sddefault', 'hqdefault']) {
    const res = await download(`https://i.ytimg.com/vi/${video.id}/${size}.jpg`);
    if (res) return Buffer.from(await res.arrayBuffer());
  }
  return null;
}

await fs.mkdir(OUT, { recursive: true });
const previous = await readRecord(RECORD);
const live = await fetchLiveRecord(LIVE);
const record = {};
let written = 0;
let missing = 0;
let fromLive = 0;
for (const [name, video] of videos) {
  const outs = WIDTHS.map((w) => path.join(OUT, `${name}-${w}.webp`));
  const rels = WIDTHS.map((w) => `_video/${name}-${w}.webp`);
  const keys = WIDTHS.map((w) => keyOf('still', name, w, 'webp', QUALITY));
  let all = true;
  for (const [i, rel] of rels.entries()) {
    const exists = await fs.stat(outs[i]).then(
      () => true,
      () => false,
    );
    if (exists && (previous[rel] === undefined || previous[rel] === keys[i])) continue;
    if (live[rel] === keys[i] && (await takeFromLive(LIVE, rel, outs[i]))) {
      fromLive++;
      continue;
    }
    all = false;
  }
  if (!all) {
    const image = await still(video);
    if (!image) {
      missing++;
      continue;
    }
    for (const [i, w] of WIDTHS.entries())
      await sharp(image)
        .resize(w, Math.round((w * 9) / 16), { fit: 'cover' })
        .webp({ quality: QUALITY })
        .toFile(outs[i]);
    written++;
  }
  rels.forEach((rel, i) => (record[rel] = keys[i]));
}
await writeRecord(RECORD, { ...Object.fromEntries(Object.entries(previous).filter(([rel]) => !rel.startsWith('_video/'))), ...record });
console.log(
  `video-thumbnails: ${videos.size} videos, ${written} stills fetched${fromLive ? `, ${fromLive} taken from the live site` : ''}${missing ? `, ${missing} could not be fetched` : ''}`,
);
