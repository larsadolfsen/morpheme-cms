import assert from 'node:assert/strict';
import { test } from 'node:test';
import { materialShards } from '../site/materialSymbols.mjs';
import { loadIcons, withIcons } from './materialAssets.mjs';

const PREFIX = '/node_modules/@material-symbols/svg-400/outlined/';
const files = Object.fromEntries(['home', 'home-fill', 'star', '10k'].map((name) => [`${PREFIX}${name}.svg`, `<svg>${name}</svg>`]));

const assets = () => {
  const asked = [];
  const shards = materialShards(files);
  return {
    asked,
    fetch: async (request) => {
      const first = new URL(request.url).pathname.match(/^\/_icons\/(.)\.json$/)?.[1];
      asked.push(first);
      return shards[first] ? Response.json(shards[first]) : new Response(null, { status: 404 });
    },
  };
};

test('the icons a page names come from the shard of their first character, once per shard', async () => {
  const table = {};
  const fake = assets();
  await loadIcons(fake, 'https://site.test', ['home', 'home-fill', 'star'], table);
  assert.deepEqual(table, {
    [`${PREFIX}home.svg`]: '<svg>home</svg>',
    [`${PREFIX}home-fill.svg`]: '<svg>home-fill</svg>',
    [`${PREFIX}star.svg`]: '<svg>star</svg>',
  });
  assert.deepEqual(fake.asked.sort(), ['h', 's']);
});

test('a name that is not an icon name asks for nothing; a name the shard lacks stays missing', async () => {
  const table = {};
  const fake = assets();
  await loadIcons(fake, 'https://site.test', ['../x', 'Home', 'a b'], table);
  assert.deepEqual(fake.asked, []);
  await loadIcons(fake, 'https://site.test', ['missing_icon'], table);
  assert.deepEqual(table, {});
  assert.deepEqual(fake.asked, ['m']);
});

test('a shard that failed to load is asked for again', async () => {
  const table = {};
  await loadIcons({ fetch: async () => new Response(null, { status: 503 }) }, 'https://site.test', ['10k'], table);
  await loadIcons(assets(), 'https://site.test', ['10k'], table);
  assert.deepEqual(table, { [`${PREFIX}10k.svg`]: '<svg>10k</svg>' });
});

test('a drawn page gets Material’s file where an icon is missing, the filled one when asked, and keeps an unknown name', async () => {
  const svg = (name, more = '') => `<svg data-icon-missing="${name}"${more} viewBox="0 -960 960 960"><path d="help"/></svg>`;
  const fill = ' data-icon-weight="fill"';
  const html = await withIcons(svg('home', fill) + svg('nope'), assets(), 'https://site.test');
  assert.equal(html, `<svg data-icon-fallback="home"${fill} viewBox="0 -960 960 960">home-fill</svg>${svg('nope')}`);
});
