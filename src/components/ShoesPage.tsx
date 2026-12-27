import { useEffect, useRef, useState } from 'react';
import { useLocale } from '../hooks/useLocale';
import type { Activity } from '../types';
import {
  loadShoes,
  shared,
  totals,
  retired,
  startDate,
  trackable,
} from './shoes';
import { makeShoe, drawShoe } from './shoeMesh';
import images from '../static/shoeImages.json';
import './shoes.css';
const pictures: Record<string, { src: string; url: string }> = images;
function Model({ name, zh }: { name: string; zh: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let yaw = 0.49,
      pitch = 0.34,
      frame = 0;
    let mesh: ReturnType<typeof makeShoe> | undefined;
    function render() {
      if (!canvas) return;
      mesh ??= makeShoe(name);
      drawShoe(canvas, mesh, yaw, pitch);
    }
    function queue() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(render);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) queue();
        else mesh = undefined;
      },
      { rootMargin: '120px' }
    );
    observer.observe(canvas);
    let x = 0,
      y = 0;
    canvas.onpointerdown = (e) => {
      x = e.clientX;
      y = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove = (e) => {
      if (!canvas.hasPointerCapture(e.pointerId)) return;
      yaw += (e.clientX - x) * 0.022;
      pitch = Math.max(-1.45, Math.min(1.45, pitch + (e.clientY - y) * 0.012));
      x = e.clientX;
      y = e.clientY;
      queue();
    };
    function reset() {
      yaw = 0.49;
      pitch = 0.34;
      queue();
    }
    canvas.ondblclick = reset;
    canvas.onkeydown = (e) => {
      if (e.key === 'Home') reset();
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        yaw += e.key === 'ArrowRight' ? 0.24 : -0.24;
        queue();
      }
    };
    const button = canvas.parentElement?.querySelector('button');
    if (button) button.onclick = reset;
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      canvas.onpointermove = null;
      canvas.onpointerdown = null;
      canvas.ondblclick = null;
      canvas.onkeydown = null;
      if (button) button.onclick = null;
    };
  }, [name]);
  return (
    <div className="shoe-turn">
      <canvas
        width={680}
        height={348}
        ref={ref}
        tabIndex={0}
        aria-label={
          name +
          (zh
            ? ' 3D 示意，拖动或用方向键旋转'
            : ' 3D illustration, drag or use arrow keys')
        }
      />
      <button type="button">{zh ? '复位' : 'Reset'}</button>
    </div>
  );
}
function Pair({
  name,
  km,
  prior,
  zh,
  runs,
  archived,
}: {
  name: string;
  km: number;
  prior: number;
  zh: boolean;
  runs: Activity[];
  archived: boolean;
}) {
  const pic = pictures[name];
  const [failed, setFailed] = useState(false);
  const [model, setModel] = useState(true);
  const photo = pic && !failed;
  return (
    <article className="shoe-pair">
      <div className="shoe-stage">
        {photo && !model ? (
          <img
            loading="lazy"
            referrerPolicy="no-referrer"
            alt={name}
            src={pic.url}
            onError={() => setFailed(true)}
          />
        ) : (
          <Model name={name} zh={zh} />
        )}
        <div className="shoe-label">
          {photo && !model ? (
            <a href={pic.src} target="_blank" rel="noreferrer">
              {zh ? '参考图 ↗' : 'Photo ↗'}
            </a>
          ) : zh ? (
            '3D 示意 · 拖动旋转'
          ) : (
            '3D sketch · Drag'
          )}
        </div>
        {photo && (
          <button className="shoe-mode" onClick={() => setModel(!model)}>
            {model ? (zh ? '图片' : 'Photo') : '3D'}
          </button>
        )}
      </div>
      <div className="shoe-info">
        <h2>{name}</h2>
        <div className="shoe-km">
          <strong>
            {km.toFixed(2)} <small>km</small>
          </strong>
          <span>
            {archived
              ? zh
                ? '已停用'
                : 'Retired'
              : runs.length + (zh ? ' 次标注' : ' tagged')}
          </span>
        </div>
        {!archived && (
          <details>
            <summary>
              {zh ? '使用记录' : 'Log'} ·{' '}
              {runs[0]?.start_date_local.slice(0, 10) ??
                (zh ? '仅历史里程' : 'Prior only')}
            </summary>
            <div>
              {zh ? '历史累计' : 'Prior total'} · {prior.toFixed(2)} km
            </div>
            {runs.map((a) => (
              <div key={a.run_id}>
                {a.start_date_local.slice(0, 16)} ·{' '}
                {(a.distance / 1000).toFixed(2)} km
              </div>
            ))}
          </details>
        )}
      </div>
    </article>
  );
}
export default function ShoesPage({ activities }: { activities: Activity[] }) {
  const zh = useLocale().locale === 'zh';
  const [archive, setArchive] = useState(false),
    [query, setQuery] = useState(''),
    [sort, setSort] = useState('recent');
  const [local] = useState(loadShoes);
  const shoes = { ...shared, ...local };
  const runs = activities.filter(trackable).sort((a, b) => b.run_id - a.run_id);
  const active = totals(activities, shoes);
  const list = (
    archive ? retired.map(([name, km]) => ({ name, km, prior: km })) : active
  ).map((s) => ({
    ...s,
    runs: archive ? [] : runs.filter((a) => shoes[a.run_id] === s.name),
  }));
  const shown = list
    .filter((s) => s.name.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) =>
      sort === 'km'
        ? b.km - a.km
        : sort === 'name'
          ? a.name.localeCompare(b.name)
          : (b.runs[0]?.run_id ?? 0) - (a.runs[0]?.run_id ?? 0)
    );
  return (
    <main className="shoe-room">
      <h1>{zh ? '我的跑鞋' : 'My Shoes'}</h1>
      <p>
        {zh
          ? '从 ' +
            startDate +
            ' 起逐次记录，累计里程含历史数据。图片为相同鞋款参考配色，3D 为自制示意，非实鞋扫描。'
          : 'Tagged since ' +
            startDate +
            '. Mileage includes prior use. Reference colors may vary. 3D views are illustrative.'}
      </p>
      {local === null && (
        <p>
          {zh
            ? '本机标注读取失败，仅显示共享记录。'
            : 'Local edits unavailable.'}
        </p>
      )}
      <div className="shoe-tools">
        <button
          aria-pressed={!archive}
          onClick={() => {
            setArchive(false);
            setQuery('');
          }}
        >
          {zh ? '在用' : 'Active'} · {active.length}
        </button>
        <button
          aria-pressed={archive}
          onClick={() => {
            setArchive(true);
            setQuery('');
          }}
        >
          {zh ? '停用' : 'Retired'} · {retired.length}
        </button>
        <input
          type="search"
          aria-label={zh ? '搜索跑鞋' : 'Search shoes'}
          placeholder={zh ? '搜索跑鞋' : 'Search shoes'}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label={zh ? '排序' : 'Sort'}
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="recent">
            {archive
              ? zh
                ? '原始顺序'
                : 'Original'
              : zh
                ? '最近使用'
                : 'Recent'}
          </option>
          <option value="km">{zh ? '里程从高到低' : 'Mileage'}</option>
          <option value="name">{zh ? '名称' : 'Name'}</option>
        </select>
      </div>
      <p>
        {shown.length}
        {zh ? ' 双 · ' : ' pairs · '}
        {shown.reduce((sum, s) => sum + s.km, 0).toFixed(2)} km
      </p>
      <div className="shoe-grid">
        {shown.map((s) => (
          <Pair key={s.name} {...s} archived={archive} zh={zh} />
        ))}
      </div>
      {!shown.length && <p>{zh ? '没有匹配的跑鞋' : 'No matching shoes'}</p>}
    </main>
  );
}
