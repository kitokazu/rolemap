import { SKILL_AXIS } from '../data';
import { useI18n } from '../i18n';

const HEX_DIRS = [[0, -1], [0.866, -0.5], [0.866, 0.5], [0, 1], [-0.866, 0.5], [-0.866, -0.5]];
const hexPoints = (f) =>
  HEX_DIRS.map(([x, y]) => `${(110 + x * 80 * f).toFixed(1)},${(110 + y * 80 * f).toFixed(1)}`).join(' ');

const SPOKES = [[110, 30], [179.3, 70], [179.3, 150], [110, 190], [40.7, 150], [40.7, 70]];
const LABELS = [
  [110, 18, 'middle'], [188, 64, 'start'], [188, 160, 'start'],
  [110, 208, 'middle'], [32, 160, 'end'], [32, 64, 'end'],
];

export default function RadarChart({ points, gridLevels }) {
  const { t, skillAxis } = useI18n();
  const axis = skillAxis ?? SKILL_AXIS;
  return (
    <svg className="radar" viewBox="-32 -14 284 250" role="img" aria-label={t('common.skillRadar')}>
      {gridLevels.map((f, i) => (
        <polygon key={f} points={hexPoints(f)} fill="none"
          stroke={i === 0 ? '#e6e8ee' : '#eceef3'} strokeWidth="1" />
      ))}
      {SPOKES.map(([x, y]) => (
        <line key={`${x},${y}`} x1="110" y1="110" x2={x} y2={y} stroke="#eceef3" strokeWidth="1" />
      ))}
      <polygon points={points} fill="rgba(75,91,208,0.16)" stroke="#4b5bd0" strokeWidth="1.5" />
      {LABELS.map(([x, y, anchor], i) => (
        <text key={i} x={x} y={y} textAnchor={anchor} fontSize="10.5" fill="#8a8f9e">
          {axis[i]}
        </text>
      ))}
    </svg>
  );
}
