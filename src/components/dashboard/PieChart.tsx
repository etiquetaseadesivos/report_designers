import { useEffect, useState, useRef } from "react";
import type { PeriodData } from "@/hooks/useDashboardData";

function parsePercent(value: string | undefined): number {
  if (!value) return 0;
  const str = value.trim();
  if (str.includes("%")) {
    return Number(str.replace("%", "").replace(/\./g, "").replace(",", ".")) || 0;
  }
  const n = Number(str.replace(/\./g, "").replace(",", "."));
  if (!isFinite(n)) return 0;
  return n <= 1 ? n * 100 : n;
}

function formatPercent(value: number): string {
  const r = Math.round(value * 10) / 10;
  if (r === 0) return "";
  return `${String(r).replace(".", ",")}%`;
}

function polarToXY(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeSlice(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  if (endAngle - startAngle >= 359.99) {
    return `M ${cx - r} ${cy} A ${r} ${r} 0 1 1 ${cx + r} ${cy} A ${r} ${r} 0 1 1 ${cx - r} ${cy} Z`;
  }
  const s = polarToXY(cx, cy, r, endAngle);
  const e = polarToXY(cx, cy, r, startAngle);
  const large = endAngle - startAngle <= 180 ? "0" : "1";
  return `M ${cx} ${cy} L ${s.x} ${s.y} A ${r} ${r} 0 ${large} 0 ${e.x} ${e.y} Z`;
}

const colors = [
  "hsl(var(--pie-c1))",
  "hsl(var(--pie-c2))",
  "hsl(var(--pie-c3))",
  "hsl(var(--pie-c4))",
];

const legends = ["BARRADOS", "ENVIADOS", "PROCESSO", "PREJUÍZO"];

interface PieChartProps {
  data: PeriodData;
}

const PieChart = ({ data }: PieChartProps) => {
  const raw = [
    parsePercent(data.pizzaBarrados),
    parsePercent(data.pizzaEnviados),
    parsePercent(data.pizzaProcesso),
    parsePercent(data.pizzaPrejuizo),
  ];
  const total = raw.reduce((a, b) => a + b, 0);
  const percents = raw.map((v) => (total > 0 ? (v / total) * 100 : 25));

  // Animation: animate from 0 to target
  const [animProgress, setAnimProgress] = useState(0);
  const animRef = useRef<number>(0);
  const prevDataRef = useRef(JSON.stringify(raw));

  useEffect(() => {
    const dataKey = JSON.stringify(raw);
    const isNewData = dataKey !== prevDataRef.current;
    prevDataRef.current = dataKey;
    
    if (isNewData || animProgress === 0) {
      setAnimProgress(0);
      const start = performance.now();
      const duration = 900;

      const animate = (now: number) => {
        const elapsed = now - start;
        const t = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const eased = 1 - Math.pow(1 - t, 3);
        setAnimProgress(eased);
        if (t < 1) {
          animRef.current = requestAnimationFrame(animate);
        }
      };
      animRef.current = requestAnimationFrame(animate);
    }

    return () => cancelAnimationFrame(animRef.current);
  }, [raw[0], raw[1], raw[2], raw[3]]);

  const cx = 100, cy = 100, r = 100;
  let startAngle = 0;

  const animatedPercents = percents.map((p) => p * animProgress);

  const slices = animatedPercents.map((p, i) => {
    const angle = (p / 100) * 360;
    const endAngle = startAngle + angle;
    const midAngle = startAngle + angle / 2;
    const d = angle > 0.1 ? describeSlice(cx, cy, r, startAngle, endAngle) : "";
    const labelPos = polarToXY(cx, cy, r * 0.6, midAngle);
    startAngle = endAngle;
    return { d, color: colors[i], label: formatPercent(raw[i]), labelPos, percent: percents[i] };
  });

  return (
    <div className="flex flex-col justify-between gap-3 min-h-0 flex-1">
      <ul className="list-none m-0 px-4 grid gap-2.5 self-start">
        {legends.map((l, i) => (
          <li key={l} className="flex items-center gap-3 text-[clamp(13px,0.95vw,18px)] font-extrabold text-primary-foreground">
            <span className="w-4 h-4 rounded-full inline-block flex-shrink-0" style={{ background: colors[i] }} />
            {l}
          </li>
        ))}
      </ul>
      <div className="w-[clamp(140px,11vw,205px)] aspect-square mx-auto relative flex-shrink-0">
        <svg viewBox="0 0 200 200" className="w-full h-full block overflow-visible">
          {slices.map((s, i) =>
            s.d ? (
              <path key={i} d={s.d} fill={s.color} stroke={s.color} strokeWidth="1.5" strokeLinejoin="round" />
            ) : null
          )}
        </svg>
        {animProgress > 0.8 && slices.map((s, i) =>
          s.percent > 0 && s.label ? (
            <div
              key={i}
              className="absolute font-extrabold text-primary-foreground whitespace-nowrap pointer-events-none leading-none transition-opacity duration-300"
              style={{
                left: `${(s.labelPos.x / 200) * 100}%`,
                top: `${(s.labelPos.y / 200) * 100}%`,
                transform: "translate(-50%, -50%)",
                fontSize: `clamp(11px, ${s.percent >= 35 ? 1.2 : s.percent >= 20 ? 1 : 0.85}vw, ${s.percent >= 35 ? 22 : s.percent >= 20 ? 18 : 14}px)`,
                opacity: animProgress > 0.9 ? 1 : 0,
              }}
            >
              {s.label}
            </div>
          ) : null
        )}
      </div>
    </div>
  );
};

export default PieChart;
