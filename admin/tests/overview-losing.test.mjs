// Overview "lost impressions" card: only pages that also lost ranking, not pages that just had fewer searches.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { losingPages } from '../src/lib.js';

test('lost impressions card needs a 3+ place drop; same-position dips are fewer searches', () => {
  // Live 13-19 Dec vs 6-12 Dec numbers.
  const pages = [
    { key: '/terraform-associate-certification', prev_impressions: 77, impressions: 3, prev_position: 15.8, position: 64.3 },
    { key: '/cka-certification-training', prev_impressions: 40, impressions: 19, prev_position: 22.8, position: 30.8 },
    { key: '/blog/kubernetes-interview-questions', prev_impressions: 53, impressions: 37, prev_position: 10.9, position: 16.0 },
    { key: '/data-engineering-training', prev_impressions: 60, impressions: 19, prev_position: 43.9, position: 53.8 },
    { key: '/blog/azure-interview-questions', prev_impressions: 98, impressions: 55, prev_position: 12.6, position: 12.7 },
    { key: '/cloud-job-support', prev_impressions: 69, impressions: 44, prev_position: 12.2, position: 10.1 },
    { key: '/ai-ml-job-support', prev_impressions: 31, impressions: 21, prev_position: 9.6, position: 6.0 },
    { key: '/gone', prev_impressions: 50, impressions: null, prev_position: 8, position: null },       // vanished: counts
    { key: '/small', prev_impressions: 20, impressions: 0, prev_position: 8, position: null },         // too few before
    { key: '/steady', prev_impressions: 100, impressions: 80, prev_position: 8, position: 20 },        // under 30% loss
    { key: '/noprev', prev_impressions: 60, impressions: 10, prev_position: null, position: 30 },      // can't compare
  ];
  assert.deepEqual(losingPages(pages).map((p) => p.key),
    ['/terraform-associate-certification', '/cka-certification-training', '/blog/kubernetes-interview-questions', '/data-engineering-training', '/gone']);
  assert.deepEqual(losingPages(undefined), []);
});
