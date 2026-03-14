export default function MiniChart({ data, color = '#ff6b35', height = 80, label, unit, invert = false }) {
  if (!data || data.length < 2) {
    return (
      <div className="bg-surface border border-border rounded-xl p-4">
        <div className="font-mono text-xs font-bold uppercase tracking-wider mb-2" style={{ color }}>{label}</div>
        <div className="text-xs text-dim">Need at least 2 data points to show chart.</div>
      </div>
    );
  }

  const values = data.map(d => d.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const w = 280;
  const pad = 8;

  const points = data.map((d, i) => {
    const x = pad + (i / (data.length - 1)) * (w - pad * 2);
    let y = pad + ((d.value - min) / range) * (height - pad * 2);
    if (!invert) y = height - y;
    return { x, y, ...d };
  });

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  const latest = data[data.length - 1];
  const first = data[0];
  const change = latest.value - first.value;
  const changeStr = change > 0 ? `+${change.toFixed(1)}` : change.toFixed(1);
  const improving = invert ? change < 0 : change > 0;

  return (
    <div className="bg-surface border border-border rounded-xl p-4">
      <div className="flex justify-between items-center mb-2">
        <div className="font-mono text-xs font-bold uppercase tracking-wider" style={{ color }}>{label}</div>
        <div className="text-right">
          <span className="font-mono text-lg font-bold">{latest.value}{unit}</span>
          <span className={`font-mono text-xs ml-1 ${improving ? 'text-green' : 'text-red'}`}>{changeStr}</span>
        </div>
      </div>
      <svg viewBox={`0 0 ${w} ${height}`} className="w-full" style={{ height }}>
        <path d={pathD} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="3" fill={color} />
        ))}
      </svg>
      <div className="flex justify-between mt-1">
        <span className="text-[10px] font-mono text-dim">{data[0].label}</span>
        <span className="text-[10px] font-mono text-dim">{latest.label}</span>
      </div>
    </div>
  );
}
