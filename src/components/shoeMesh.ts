// Orthographic software renderer: cross-sections from heel to toe.
// Each shoe is an illustration, not a scan or a measurement.
type Point = [number, number, number];
type Face = { points: Point[]; color: string };
const palette = [
  '#d5ef58',
  '#5d91e2',
  '#f6a152',
  '#90c3c2',
  '#ff7656',
  '#ada0e4',
  '#ccd7e3',
  '#6bb9db',
];
export function makeShoe(name: string) {
  const hash = Array.from(name).reduce(
    (n, c) => (n * 31 + c.charCodeAt(0)) % 65521,
    0
  );
  const trail = /kiger|破 9|genesis|的卢|Kjerag|speedgoat|奥创/i.test(name);
  const color = /粉/.test(name)
    ? '#fa8cb5'
    : /黑/.test(name)
      ? '#4c5360'
      : /红/.test(name)
        ? '#ee5148'
        : /绿/.test(name)
          ? '#68d6a8'
          : /Interval/.test(name)
            ? palette[0]
            : palette[hash % palette.length];
  const dark = '#243044',
    white = '#faf8f0';
  const upper =
    /黑|粉|红|绿|Interval/.test(name) || hash % 2 ? color : '#e3e8ed';
  const trim = upper === color ? dark : color;
  const stack = /Adios 9|Boston 9|轻鸿/.test(name)
    ? 0.58
    : /Takumi|Interval/.test(name)
      ? 0.74
      : trail
        ? 0.83
        : 0.95;
  const faces: Face[] = [];
  const profile = (values: number[], u: number) => {
    const t = Math.min(0.999999, Math.max(0, u)) * (values.length - 1),
      i = Math.floor(t);
    return values[i] + (values[i + 1] - values[i]) * (t - i);
  };
  const width = (u: number) =>
    profile(
      [
        0.06, 0.78, 1.04, 1.11, 1.09, 1.04, 1.01, 1.04, 1.11, 1.2, 1.31, 1.4,
        1.45, 1.46, 1.45, 1.39, 1.28, 1.1, 0.82, 0.5, 0.04,
      ],
      u
    );
  const floor = (u: number) =>
    0.23 * Math.pow(1 - u, 13) + (0.62 + (hash % 4) * 0.045) * Math.pow(u, 7);
  const sole = (u: number) => floor(u) + stack * (1.27 - 0.54 * u);
  const high = (u: number) =>
    profile(
      [
        1.68, 1.89, 1.52, 1.41, 1.52, 1.98, 1.62, 1.24, 1, 0.85, 0.73, 0.62,
        0.29,
      ],
      u
    );
  const shoe = (u: number, v: number, s: number): Point => [
    (u - 0.5) * 9.6,
    sole(u) + high(u) * v,
    s * width(u) * (0.9 - 0.1 * v - 0.68 * Math.pow(v, 5)),
  ];
  function patch(
    n: number,
    m: number,
    at: (i: number, j: number) => Point,
    paint: (i: number, j: number) => string
  ) {
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const a = i / n,
          b = (i + 1) / n,
          c = j / m,
          d = (j + 1) / m;
        faces.push({
          points: [at(a, c), at(b, c), at(b, d), at(a, d)],
          color: paint(i, j),
        });
      }
  }
  for (const s of [-1, 1]) {
    patch(
      40,
      5,
      (u, v) => [
        (u - 0.5) * 9.6,
        floor(u) + (sole(u) - floor(u)) * v,
        s * width(u) * (0.97 + 0.08 * Math.sin(v * 3) - 0.06 * v),
      ],
      (i, j) =>
        j === 0
          ? dark
          : j === 4 && i < 18
            ? trim
            : j === 1 && i > 24
              ? color
              : white
    );
    patch(
      40,
      10,
      (u, v) => shoe(u + Math.sin(Math.PI * u) * v * 0.14, v, s),
      (i, j) => {
        if (j >= 9 && i < 15) return dark;
        if (i < 4 + j * 0.3 || i > 38 - j * 0.2) return trim;
        const stripe = i;
        if (
          stripe > 8 &&
          stripe < 19 &&
          j > 0 &&
          j < 8 &&
          stripe % (/Adios|Boston|Takumi|EVO/i.test(name) ? 4 : 7) <
            (trail ? 4 : 2)
        )
          return trim;
        if (j === 0 || (j === 8 && i > 14 && i < 26)) return color;
        return upper;
      }
    );
    patch(
      40,
      1,
      (u, v) => [(u - 0.5) * 9.6, floor(u), width(u) * s * v * 0.97],
      (i) => (i % 4 === 1 ? trim : dark)
    );
    patch(
      40,
      2,
      (u, v) => shoe(u, 1, s * v),
      (i) => (i > 2 && i < 15 ? '#192132' : upper)
    );
    if (trail)
      for (let i = 1; i < 24; i++)
        patch(
          1,
          1,
          (u, v) => {
            const x = (i + u * 0.63) / 25;
            return [(x - 0.5) * 9.6, floor(x) - 0.1 * v, width(x) * s * 0.97];
          },
          () => dark
        );
  }
  for (const u of [0, 1])
    patch(
      1,
      1,
      (v, w) => shoe(u, v, 2 * w - 1),
      () => trim
    );
  // Cross-lacing over the tongue, following the crown of the upper.
  for (let k = 0; k < 6; k++)
    for (const side of [-1, 1]) {
      patch(
        8,
        1,
        (v, w) => {
          const u = 0.388 + k * 0.044 + v * 0.041 + w * 0.009;
          const z = side * (v * 2 - 1);
          return [
            (u - 0.5) * 9.6,
            sole(u) + high(u) + 0.062 - 0.18 * z * z,
            z * width(u) * 0.57,
          ];
        },
        () => (upper === color ? white : dark)
      );
    }
  return faces;
}
export function drawShoe(
  canvas: HTMLCanvasElement,
  faces: Face[],
  yaw: number,
  pitch: number
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width,
    h = canvas.height,
    scale = Math.min(
      w * 0.085,
      h / (4.1 + 7 * Math.abs(Math.sin(yaw) * Math.sin(pitch)))
    );
  ctx.clearRect(0, 0, w, h);
  const ca = Math.cos(yaw),
    sa = Math.sin(yaw),
    cb = Math.cos(pitch),
    sb = Math.sin(pitch);
  const project = ([x, y, z]: Point): Point => {
    const depth = z * ca - x * sa;
    return [
      w / 2 + (x * ca + z * sa) * scale,
      h / 2 + ((1.5 - y) * cb + depth * sb) * scale,
      (y - 1.5) * sb + depth * cb,
    ];
  };
  const ordered = faces
    .map((f) => {
      const points = f.points.map(project);
      return {
        points,
        color: f.color,
        depth: points.reduce((a, p) => a + p[2], 0),
      };
    })
    .sort((a, b) => a.depth - b.depth);
  ctx.lineJoin = 'round';
  ctx.lineWidth = 1.05;
  for (const { points, color } of ordered) {
    const [a, b, , d] = points;
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      dz = (b[2] - a[2]) * scale;
    const ux = d[0] - a[0],
      uy = d[1] - a[1],
      uz = (d[2] - a[2]) * scale;
    const nx = dy * uz - dz * uy,
      ny = dz * ux - dx * uz,
      nz = dx * uy - dy * ux;
    const light =
      0.84 +
      (Math.sign(nz) * (-0.19 * nx - 0.32 * ny + 0.1 * nz)) /
        (Math.hypot(nx, ny, nz) || 1);
    const rgb = parseInt(color.slice(1), 16);
    ctx.fillStyle = ctx.strokeStyle =
      'rgb(' +
      [16, 8, 0]
        .map((shift) => Math.round(((rgb >> shift) & 255) * light))
        .join(',') +
      ')';
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}
