import test from 'node:test';
import assert from 'node:assert/strict';
import { calendarGoals } from '../src/components/calendarGoals.ts';
test('70 km per week follows actual calendar days', () => {
  for (const [year, month, monthly, yearly] of [
    [2026, 11, 310, 3650],
    [2026, 1, 280, 3650],
    [2028, 1, 290, 3660],
    [2028, 3, 300, 3660],
  ]) {
    assert.deepEqual(calendarGoals(70, new Date(year, month, 1), year), {
      monthly,
      yearly,
    });
  }
});
