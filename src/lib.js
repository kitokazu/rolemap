export const initials = (name) => {
  const parts = name.trim().split(/[\s　]+/);
  return parts.length > 1 ? parts.map((w) => w[0]).join('') : name.slice(0, 2);
};

/* Unique slug id from a display name, e.g. "Mobile App" -> "mobile-app" */
export const makeId = (name, existing) => {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'item';
  let id = base;
  let n = 2;
  while (existing.some((x) => x.id === id)) id = `${base}-${n++}`;
  return id;
};
export const first = (name) => name.split(' ')[0];

/* Local-timezone ISO 'YYYY-MM-DD' for a Date (defaults to today) */
export const isoDate = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const totalAlloc = (assignments, empId) =>
  assignments.filter((a) => a.emp === empId).reduce((s, a) => s + a.alloc, 0);

export const countFor = (assignments, empId) =>
  assignments.filter((a) => a.emp === empId).length;

/* Points for a 6-axis radar polygon on the shared chart geometry
   (center 110,110 — radius 80 — rating scale 1..5). */
export function radarPoints(vals) {
  const cx = 110, cy = 110, R = 80;
  const angles = [-90, -30, 30, 90, 150, 210];
  return vals
    .map((v, i) => {
      const r = (Math.max(0.4, v) / 5) * R;
      const a = (angles[i] * Math.PI) / 180;
      return (cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1);
    })
    .join(' ');
}
