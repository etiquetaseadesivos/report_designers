import type { PerformanceItem } from "@/hooks/useDashboardData";
import TrendArrow from "@/components/dashboard/TrendArrow";

function parseNum(v: string) {
  const n = Number(String(v || "0").replace(/\./g, "").replace(",", "."));
  return isFinite(n) ? n : 0;
}

function parseTime(v: string) {
  const parts = String(v || "").trim().split(":");
  if (parts.length !== 2) return 0;
  const a = Number(parts[0]), b = Number(parts[1]);
  return isFinite(a) && isFinite(b) ? a * 60 + b : 0;
}

const barColors = {
  production: { track: "bg-bar-production", value: "text-bar-production" },
  time: { track: "bg-bar-time", value: "text-bar-time" },
  errors: { track: "bg-bar-errors", value: "text-bar-errors" },
  delays: { track: "bg-bar-delays", value: "text-bar-delays" },
};

interface Props {
  items: PerformanceItem[];
  prevItems?: PerformanceItem[];
  showTrend?: boolean;
}

const PerformanceList = ({ items, prevItems = [], showTrend = false }: Props) => {
  if (!items?.length) return null;

  const prevMap = new Map(prevItems.map((p) => [p.nome, p]));

  const enriched = items.map((item) => ({
    ...item,
    _prod: parseNum(item.producao),
    _time: parseTime(item.tempo),
    _erros: parseNum(item.erros),
    _atrasos: parseNum(item.atrasos),
  }));

  const maxProd = Math.max(...enriched.map((i) => i._prod), 1);
  const maxTime = Math.max(...enriched.map((i) => i._time), 1);
  const maxErros = Math.max(...enriched.map((i) => i._erros), 1);
  const maxAtrasos = Math.max(...enriched.map((i) => i._atrasos), 1);

  enriched.forEach((item) => {
    const ps = item._prod / maxProd;
    const ts = 1 - item._time / maxTime;
    const es = 1 - item._erros / maxErros;
    const as_ = 1 - item._atrasos / maxAtrasos;
    (item as any)._score = ps * 0.5 + ts * 0.2 + es * 0.15 + as_ * 0.15;
  });

  enriched.sort((a, b) => (b as any)._score - (a as any)._score);

  const pct = (v: number, max: number) => v <= 0 ? "0%" : `${Math.max(20, (v / max) * 100)}%`;

  return (
    <div className="mt-6 flex flex-col gap-8 relative flex-1 overflow-hidden">
      <div className="absolute left-[145px] top-0.5 bottom-0 w-[15px] rounded-pill z-10"
        style={{ background: "#414881" }} />
      {enriched.map((item, idx) => {
        const prev = prevMap.get(item.nome);
        return (
          <div key={idx} className="grid gap-4 items-center" style={{ gridTemplateColumns: "130px 1fr" }}>
            <div className="flex flex-col leading-none relative z-20">
              <span className="font-display text-3xl font-extrabold text-primary-foreground">{item.nome}</span>
              <span className="text-base font-extrabold text-primary-foreground opacity-95">{item.sub}</span>
            </div>
            <div className="flex-1 max-w-[450px] w-full">
              {([
                { w: pct(item._prod, maxProd), label: item.producao, type: "production" as const, pctVal: null },
                { w: pct(item._time, maxTime), label: item.tempo, type: "time" as const, pctVal: null },
                { w: pct(item._erros, maxErros), label: `${item.erros} • ${item.errosPct}`, type: "errors" as const, pctVal: item.errosPct, prevPctVal: prev?.errosPct },
                { w: pct(item._atrasos, maxAtrasos), label: `${item.atrasos} • ${item.atrasosPct}`, type: "delays" as const, pctVal: item.atrasosPct, prevPctVal: prev?.atrasosPct },
              ]).map((bar) => (
                <div key={bar.type} className="flex items-center gap-3 w-full">
                  {bar.w !== "0%" && (
                    <div className={`h-4 rounded-pill ${barColors[bar.type].track} transition-all duration-700 ease-out`} style={{ width: bar.w, flexShrink: 0 }} />
                  )}
                  <span className={`text-base font-extrabold min-w-[100px] ml-1.5 ${barColors[bar.type].value} inline-flex items-center gap-1`}>
                    {bar.label}
                    {showTrend && bar.pctVal && (
                      <TrendArrow current={bar.pctVal} previous={(bar as any).prevPctVal} size={14} />
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default PerformanceList;
