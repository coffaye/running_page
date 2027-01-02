import type { Activity } from '../types';
import book from '../static/shoes.json' with { type: 'json' };
import gear from '../static/gear.json' with { type: 'json' };
type GearRow = { shoe?: string; watch?: string; sensors?: string[] };
export const gearRows: Record<string, GearRow> = gear.activities;
const names: Record<string, string> = gear.names;
export function displayName(key: string) {
  return Object.hasOwn(names, key) ? names[key] : key;
}
// Internal keys do not change when COROS display names change.
export const shared: Record<string, string> = { ...book.assignments };
for (const [id, row] of Object.entries(gearRows)) {
  if (typeof row.shoe === 'string') shared[id] = row.shoe;
}
export const startDate = book.startDate;
export function trackable(a: Activity) {
  return a.type === 'Run' && a.start_date_local.slice(0, 10) >= startDate;
}
const priorKm: Record<string, number> = { ...book.priorKm, ...book.retiredKm };
const archived = new Set<string>([
  ...Object.keys(book.retiredKm),
  ...gear.retired,
]);
export const models = [
  ...new Set([
    ...Object.keys(priorKm),
    ...Object.keys(names),
    ...Object.values(shared).filter(Boolean),
  ]),
];
export const retired = models.filter((key) => archived.has(key));
export const activeModels = models.filter((key) => !archived.has(key));
export type Shoes = Record<string, string>;
export function parseShoes(raw: string): Shoes {
  const data = JSON.parse(raw);
  if (
    !data ||
    typeof data !== 'object' ||
    Array.isArray(data) ||
    Object.entries(data).some(
      ([id, name]) =>
        !/^\d+$/.test(id) ||
        typeof name !== 'string' ||
        (name !== '' && !models.includes(name))
    )
  )
    throw new Error('Invalid shoe file');
  return data;
}
export function totals(
  activities: Activity[],
  shoes: Shoes,
  prior: Record<string, number> = priorKm
) {
  return models.map((name) => {
    const runs = activities.filter(
      (a) => trackable(a) && shoes[a.run_id] === name
    );
    const baseline = Object.hasOwn(prior, name) ? prior[name] : 0;
    return {
      name,
      count: runs.length,
      prior: baseline,
      km: baseline + runs.reduce((sum, a) => sum + a.distance, 0) / 1000,
    };
  });
}
export const storageKey = 'ayu.running.shoes.v1';
export function loadShoes(): Shoes | null {
  try {
    return parseShoes(localStorage.getItem(storageKey) ?? '{}');
  } catch {
    return null;
  }
}
