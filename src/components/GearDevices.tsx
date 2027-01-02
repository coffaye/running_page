import type { Activity } from '../types';
import { parseMovingTime } from '../core/activityIndex';
import { gearRows, displayName, type Shoes } from './shoes';

export function GearDevices({
  runs,
  shoes,
  zh,
}: {
  runs: Activity[];
  shoes: Shoes;
  zh: boolean;
}) {
  const groups = new Map<string, Activity[]>();
  for (const run of runs) {
    const row = gearRows[run.run_id];
    for (const name of new Set([row?.watch, ...(row?.sensors ?? [])])) {
      if (!name) continue;
      if (!groups.has(name)) groups.set(name, []);
      groups.get(name)?.push(run);
    }
  }
  return (
    <>
      <p>
        {zh
          ? '按设备型号统计已关联的跑步记录。时长为活动时间，无法判断是否全程连接。'
          : 'Logged runs by model. Duration reflects activity time, not connection time.'}
      </p>
      <div className="shoe-grid">
        {Array.from(groups, ([name, items]) => {
          const minutes = Math.round(
            items.reduce((v, a) => v + parseMovingTime(a.moving_time), 0) / 60
          );
          const isWatch = items.some((a) => gearRows[a.run_id].watch === name);
          return (
            <article key={name} className="shoe-pair shoe-info gear-device">
              <p>
                {isWatch
                  ? zh
                    ? '运动手表'
                    : 'Watch'
                  : zh
                    ? '传感器'
                    : 'Sensor'}
              </p>
              <h2>{name}</h2>
              <div className="shoe-km">
                <strong>
                  {(items.reduce((v, a) => v + a.distance, 0) / 1000).toFixed(
                    2
                  )}{' '}
                  <small>km</small>
                </strong>
                <span>
                  {Math.floor(minutes / 60)}h {minutes % 60}m
                </span>
              </div>
              <p>
                {items[items.length - 1].start_date_local.slice(0, 10)} —{' '}
                {items[0].start_date_local.slice(0, 10)}
              </p>
              <details>
                <summary>
                  {items.length} {zh ? '次跑步' : 'runs'}
                </summary>
                {items.map((a) => (
                  <div key={a.run_id}>
                    {a.start_date_local.slice(0, 16)} ·{' '}
                    {(a.distance / 1000).toFixed(2)} km ·{' '}
                    {displayName(shoes[a.run_id]) || '—'}
                  </div>
                ))}
              </details>
            </article>
          );
        })}
      </div>
      {!groups.size && <p>{zh ? '暂无设备记录' : 'No recorded devices'}</p>}
    </>
  );
}
