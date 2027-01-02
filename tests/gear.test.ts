import test from 'node:test';
import assert from 'node:assert/strict';
import {
  displayName,
  shared,
  totals,
  retired,
} from '../src/components/shoes.ts';
import type { Activity } from '../src/types';
test('a corrected activity moves once and leaves historical distance intact', () => {
  const id = 1798863276000;
  const run = {
    run_id: id,
    type: 'Run',
    start_date_local: '2027-01-02 12:14:36',
    distance: 12012.79,
  } as Activity;
  const base = { '中乔轻鸿 FREE': 88.31, 'Rebel V4': 294.3 };
  const stats = (shoe: string) =>
    Object.fromEntries(
      totals([run], { ...shared, [id]: shoe }, base).map((s) => [
        s.name,
        s.km.toFixed(2),
      ])
    );
  assert.equal(stats('中乔轻鸿 FREE')['中乔轻鸿 FREE'], '100.32');
  assert.equal(stats('Rebel V4')['中乔轻鸿 FREE'], '88.31');
  assert.equal(stats('Rebel V4')['Rebel V4'], '306.31');
  assert.ok(displayName('中乔轻鸿 FREE'));
  assert.ok(retired.length);
});
