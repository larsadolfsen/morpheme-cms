import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  filterIconNames,
  iconLabel,
  inIconCategory,
  materialName,
  materialNames,
  replacedName,
  resolveIcon,
  searchIconNames,
} from './materialIcon.mjs';

const listFiles = { check: 'list-check', 'heart-fill': 'list-heart-fill', heart: 'list-heart' };
const list = (name, weight) => listFiles[weight ? `${name}-${weight}` : name];
const materialFiles = {
  check: 'material-check',
  drag_indicator: 'material-drag',
  'drag_indicator-fill': 'material-drag-fill',
  star: 'material-star',
};
const material = (key) => materialFiles[key];

test('a hyphen is read as an underscore, a name that is no file name is nothing', () => {
  assert.equal(materialName('drag-indicator'), 'drag_indicator');
  assert.equal(materialName('drag_indicator'), 'drag_indicator');
  assert.equal(materialName('10k'), '10k');
  assert.equal(materialName('../x'), undefined);
  assert.equal(materialName('Star'), undefined);
  assert.equal(materialName(''), undefined);
});

test('the list wins over Material for a name both have', () => {
  assert.deepEqual(resolveIcon('check', undefined, { list, material }), { file: 'list-check' });
  assert.deepEqual(resolveIcon('check', 'fill', { list, material }), { file: 'list-check' });
});

test('fill: the list filled, then the list regular, then Material filled, then Material regular', () => {
  assert.deepEqual(resolveIcon('heart', 'fill', { list, material }), { file: 'list-heart-fill' });
  assert.deepEqual(resolveIcon('drag-indicator', 'fill', { list, material }), { file: 'material-drag-fill', fallback: 'drag-indicator' });
  assert.deepEqual(resolveIcon('star', 'fill', { list, material }), { file: 'material-star', fallback: 'star' });
});

test('regular: a name only Material has is Material (hyphens as underscores), marked with the name asked for', () => {
  assert.deepEqual(resolveIcon('drag-indicator', undefined, { list, material }), { file: 'material-drag', fallback: 'drag-indicator' });
});

test('a name neither has is missing; before Material is loaded it is pending', () => {
  assert.deepEqual(resolveIcon('nope', undefined, { list, material }), {});
  assert.deepEqual(resolveIcon('Nope!', 'fill', { list, material }), {});
  assert.deepEqual(resolveIcon('star', undefined, { list, material: undefined }), { pending: true });
  assert.deepEqual(resolveIcon('check', undefined, { list, material: undefined }), { file: 'list-check' });
});

test('the names of the set are its plain files, sorted', () => {
  const paths = ['/m/outlined/b_a.svg', '/m/outlined/a-fill.svg', '/m/outlined/a.svg', '/m/outlined/Bad.svg'];
  assert.deepEqual(materialNames(paths), ['a', 'b_a']);
});

test('a search needs every word, starts first, and an empty one finds nothing', () => {
  const names = ['arrow_back', 'arrow_back_ios', 'keyboard_arrow_left', 'home'];
  assert.deepEqual(searchIconNames(names, 'arrow back'), ['arrow_back', 'arrow_back_ios']);
  assert.deepEqual(searchIconNames(names, 'arrow'), ['arrow_back', 'arrow_back_ios', 'keyboard_arrow_left']);
  assert.deepEqual(searchIconNames(names, '  '), []);
  assert.equal(iconLabel('drag_indicator'), 'drag indicator');
});

test('a category has the icons with one of its words, and combines with a search', () => {
  const names = ['arrow_back', 'home_work', 'mail', 'train', 'arrow_train'];
  assert.ok(inIconCategory('arrow_back', 'arrows'));
  assert.ok(inIconCategory('home_work', 'home'));
  assert.ok(!inIconCategory('mail', 'arrows'));
  assert.deepEqual(filterIconNames(names, '', 'travel'), ['train', 'arrow_train']);
  assert.deepEqual(filterIconNames(names, 'arrow', 'travel'), ['arrow_train']);
  assert.deepEqual(filterIconNames(names, 'arrow', ''), ['arrow_back', 'arrow_train']);
});

test("a theme's replacement applies once, keeps -fill, and ignores names it does not list", () => {
  const swap = { menu: 'apps', apps: 'menu', drag_indicator: 'menu' };
  assert.equal(replacedName('menu', swap), 'apps');
  assert.equal(replacedName('apps-fill', swap), 'menu-fill');
  assert.equal(replacedName('drag-indicator', swap), 'menu');
  assert.equal(replacedName('constructor', swap), 'constructor');
  assert.equal(replacedName('home', undefined), 'home');
});
