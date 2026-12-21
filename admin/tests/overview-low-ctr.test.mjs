// Overview "low click rate" card: title advice only for pages that rank where people see them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lowCtrPages } from '../src/lib.js';

test('low click rate pages are split by position: top 15 get title advice, the rest need content and links', () => {
  const pages = [
    { key: '/a', impressions: 113, ctr: 0, position: 7.0 },     // close: title/description
    { key: '/b', impressions: 107, ctr: 0, position: 12.3 },    // close: title/description
    { key: '/c', impressions: 283, ctr: 0, position: 24.5 },    // too low
    { key: '/d', impressions: 151, ctr: 0, position: 85.1 },    // too low
    { key: '/e', impressions: 441, ctr: 0.009, position: 15 },  // boundary: counts as close
    { key: '/f', impressions: 90, ctr: 0, position: 5 },        // under 100 impressions: ignored
    { key: '/g', impressions: 300, ctr: 0.02, position: 5 },    // 2% clicks: ignored
    { key: '/h', impressions: 300, ctr: null, position: 5 },    // no click rate: ignored, never treated as 0
  ];
  const { fixTitle, rankTooLow } = lowCtrPages(pages);
  assert.deepEqual(fixTitle.map((p) => p.key), ['/a', '/b', '/e']);
  assert.deepEqual(rankTooLow.map((p) => p.key), ['/c', '/d']);
  assert.deepEqual(lowCtrPages(undefined), { fixTitle: [], rankTooLow: [] });
});
