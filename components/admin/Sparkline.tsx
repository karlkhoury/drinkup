"use client";

interface Props {
  points: number[];
  width?: number;
  height?: number;
  stroke?: string;
  fill?: string;
}

// Minimal inline SVG sparkline — zero-dep chart for the admin dashboard.
export function Sparkline({
  points,
  width = 240,
  height = 50,
  stroke = "#00D4FF",
  fill = "rgba(0,212,255,0.2)",
}: Props) {
  if (!points.length) {
    return (
      <div className="text-[10px] text-white/30 font-body">No data yet</div>
    );
  }
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const range = Math.max(1, max - min);
  const step = width / Math.max(1, points.length - 1);

  const coords = points.map((v, i) => {
    const x = i * step;
    const y = height - ((v - min) / range) * height;
    return [x, y] as const;
  });

  const path = coords
    .map((c, i) => `${i === 0 ? "M" : "L"} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`)
    .join(" ");

  const area = `${path} L ${width} ${height} L 0 ${height} Z`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <path d={area} fill={fill} />
      <path d={path} stroke={stroke} strokeWidth={2} fill="none" />
      {coords.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={1.5} fill={stroke} />
      ))}
    </svg>
  );
}
