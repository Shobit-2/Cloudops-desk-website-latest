// Fixes from the 19 Dec 2026 dashboard review: plurals, country names, the "close to page 1" rule, and words and
// "links in" counted from the page's own content (not the menu and footer that every page repeats).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parsePage } from '../lib/sources/crawl.js';
import { plural } from '../lib/text.js';
import { OPP } from '../lib/queries.js';
import { countryName, plural as uiPlural } from '../src/lib.js';

const S = 'https://cloudopsdesk.in';
const words = (n) => Array.from({ length: n }, (_, i) => `word${i}`).join(' ');
const chrome = `<nav><a href="/">Home</a><a href="/a">A</a><a href="/b">B</a> ${words(200)}</nav>`;
const foot = `<footer><a href="/terms">Terms</a> ${words(150)}</footer>`;

test('words and content links come from <main>, not the menu and footer', () => {
  const p = parsePage(`<html><body>${chrome}<main><h1>T</h1> ${words(50)} <a href="/b">see B</a></main>${foot}</body></html>`, `${S}/x`);
  assert.equal(p.words, 53, 'h1 text (1) + 50 words + link text (2)');
  assert.deepEqual(p.contentLinks, [`${S}/b`]);
  assert.deepEqual(p.internal.sort(), [`${S}/`, `${S}/a`, `${S}/b`, `${S}/terms`].sort(), 'all links still collected for orphan and broken-link checks');
});

test('without <main>, header, nav and footer are left out', () => {
  const p = parsePage(`<html><body><header>${words(30)}</header>${chrome}<div>${words(40)} <a href="/a">A</a></div>${foot}</body></html>`, `${S}/x`);
  assert.equal(p.words, 41);
  assert.deepEqual(p.contentLinks, [`${S}/a`]);
});

test('plural: 1 click, 2 clicks; formatted in the UI', () => {
  assert.equal(plural(1, 'clicks'), '1 click');
  assert.equal(plural(0, 'clicks'), '0 clicks');
  assert.equal(plural(1, 'searches'), '1 search');
  assert.equal(plural('1', 'leads'), '1 lead');
  assert.equal(uiPlural(1200, 'impressions'), '1,200 impressions');
  assert.equal(uiPlural(1, 'impressions'), '1 impression');
});

test('every Search Console country code gets a name', () => {
  for (const [code, name] of [['mar', 'Morocco'], ['cze', 'Czechia'], ['per', 'Peru'], ['tun', 'Tunisia'], ['srb', 'Serbia'], ['col', 'Colombia'], ['ind', 'India'], ['usa', 'United States']]) assert.equal(countryName(code), name);
  assert.equal(countryName('zzz'), 'Unknown');
  assert.equal(countryName('qqq'), 'QQQ', 'an unknown code is shown as is');
});

test('"close to page 1" is position 5.0–20.0, as labelled', () => {
  const inRule = (pos) => pos >= OPP.striking.from && pos <= OPP.striking.to;
  assert.equal(inRule(4.7), false, 'the review found 4.7 listed under "positions 5–20"');
  assert.equal(inRule(5), true); assert.equal(inRule(20), true); assert.equal(inRule(20.4), false);
});
