import test from 'node:test';
import assert from 'node:assert/strict';
import {
  models,
  parseShoes,
  totals,
  trackable,
} from '../src/components/shoes.ts';
import type { Activity } from '../src/types';
const run = {
  run_id: 1798262670000,
  start_date_local: '2026-12-26 13:24:30',
  type: 'Run',
  distance: 12869.89,
} as Activity;
test('prior mileage and daily runs do not overlap', () => {
  const shoe = models.find((n) => n.includes('Interval'))!;
  const old = { ...run, run_id: 1, start_date_local: '2026-12-25 08:00:00' };
  const hike = { ...run, run_id: 2, type: 'hiking' };
  assert.equal(trackable(old), false);
  assert.equal(trackable(hike), false);
  const map = { 1: shoe, 2: shoe, [run.run_id]: shoe };
  const stats = totals([old, hike, run], map, { [shoe]: 100 })[
    models.indexOf(shoe)
  ];
  assert.equal(stats.count, 1);
  assert.equal(stats.km.toFixed(2), '112.87');
  assert.equal(
    totals([run], { ...map, [run.run_id]: '' }, {})[models.indexOf(shoe)].count,
    0
  );
});
test('only accept known shoes, numeric IDs and explicit clears', () => {
  assert.deepEqual(parseShoes('{"1":""}'), { '1': '' });
  assert.throws(() => parseShoes('{"abc":""}'));
  assert.throws(() => parseShoes('{"1":"no such shoe"}'));
});
