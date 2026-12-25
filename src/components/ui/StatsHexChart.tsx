import type { CharacterStats } from '../../types/battleworld';

interface StatsHexChartProps {
  stats: CharacterStats;
  color: string;
}

const AXES: { key: keyof CharacterStats; label: string }[] = [
  { key: 'strength', label: 'STR' },
  { key: 'speed', label: 'SPD' },
  { key: 'intelligence', label: 'INT' },
  { key: 'durability', label: 'DUR' },
  { key: 'energy', label: 'ENE' },
  { key: 'fighting', label: 'FGT' },
];

export function StatsHexChart({ stats, color }: StatsHexChartProps) {
  const size = 210;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 72;

  const getPoint = (index: number, value: number) => {
    const angle = (Math.PI / 3) * index - Math.PI / 2;
    const r = (value / 7) * maxR;
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
  };

  const rings = [2, 4, 6, 7];

  const dataPoints = AXES.map((axis, i) => getPoint(i, stats[axis.key]))
    .map((p) => p.join(','))
    .join(' ');

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
        {/* Background Concentric Hexagons */}
        {rings.map((ring) => {
          const pts = AXES.map((_, i) => getPoint(i, ring).join(',')).join(' ');
          return (
            <polygon
              key={ring}
              points={pts}
              fill="none"
              stroke="rgba(148, 163, 184, 0.22)"
              strokeWidth={ring === 7 ? 1.5 : 1}
            />
          );
        })}

        {/* Axis Spokes & Labels */}
        {AXES.map((axis, i) => {
          const [x2, y2] = getPoint(i, 7);
          const [lx, ly] = getPoint(i, 8.6);
          return (
            <g key={axis.key}>
              <line
                x1={cx}
                y1={cy}
                x2={x2}
                y2={y2}
                stroke="rgba(148, 163, 184, 0.25)"
                strokeWidth={1}
              />
              <text
                x={lx}
                y={ly}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-slate-300 text-[10px] font-mono-tech font-bold"
              >
                {axis.label} ({stats[axis.key]})
              </text>
            </g>
          );
        })}

        {/* Stat Polygon */}
        <polygon
          points={dataPoints}
          fill={color}
          fillOpacity={0.35}
          stroke={color}
          strokeWidth={2.5}
        />

        {/* Stat Vertices */}
        {AXES.map((axis, i) => {
          const [px, py] = getPoint(i, stats[axis.key]);
          return <circle key={axis.key} cx={px} cy={py} r={3.5} fill="#D4AF37" stroke="#000" strokeWidth={1} />;
        })}
      </svg>
    </div>
  );
}
