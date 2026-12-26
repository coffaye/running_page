import type { Activity } from '../types';
import book from '../static/shoes.json' with { type: 'json' };
export const shared: Record<string, string> = book.assignments;
export const startDate = book.startDate;
export function trackable(a: Activity) {
  return a.type === 'Run' && a.start_date_local.slice(0, 10) >= startDate;
}
export const models = [
  'Adidas Adios 9',
  'Adidas Takumi Sen 11',
  '中乔轻鸿 FREE',
  '迪卡侬 Kipstorm Interval',
  'Adidas Boston 9',
];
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
  prior: Record<string, number> = book.priorKm
) {
  return models.map((name) => {
    const runs = activities.filter(
      (a) => trackable(a) && shoes[a.run_id] === name
    );
    return {
      name,
      count: runs.length,
      prior: prior[name] ?? 0,
      km:
        (prior[name] ?? 0) +
        runs.reduce((sum, a) => sum + a.distance, 0) / 1000,
    };
  });
}
