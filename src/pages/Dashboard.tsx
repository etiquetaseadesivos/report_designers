import { useState, useCallback } from "react";
import logo from "@/assets/logo.svg";
import { useDashboardData } from "@/hooks/useDashboardData";
import PeriodSwitch from "@/components/dashboard/PeriodSwitch";
import PieChart from "@/components/dashboard/PieChart";
import AnalogClock from "@/components/dashboard/AnalogClock";
import PerformanceList from "@/components/dashboard/PerformanceList";
import AnimatedValue from "@/components/dashboard/AnimatedValue";
import TrendArrow from "@/components/dashboard/TrendArrow";

const Dashboard = () => {
  const [period, setPeriod] = useState("semanal");
  const [switching, setSwitching] = useState(false);
  const { data, loading, prevData } = useDashboardData(period);

  const isDiario = period === "dia";

  const handlePeriodChange = useCallback(
    async (newPeriod: string) => {
      if (newPeriod === period) return;
      setSwitching(true);
      setTimeout(() => {
        setPeriod(newPeriod);
        requestAnimationFrame(() => setSwitching(false));
      }, 180);
    },
    [period]
  );

  return (
    <div className="h-screen px-[2.2vw] pt-[1.5vh] pb-[2vh] flex flex-col overflow-hidden">
      {/* Header */}
      <header className="grid items-start gap-6 mb-[1.5vh] flex-shrink-0" style={{ gridTemplateColumns: "1fr auto 1fr" }}>
        <div className="flex items-center">
          <img src={logo} alt="Etiquetas & Adesivos" className="w-[180px] max-w-full h-auto block" />
        </div>
        <PeriodSwitch current={period} onChange={handlePeriodChange} />
        <div className="text-right justify-self-end">
          <h1 className="m-0 font-display text-[clamp(40px,3.5vw,64px)] leading-[0.9] text-accent font-extrabold">Relatório</h1>
          <p className="m-0 text-[clamp(16px,1.3vw,24px)] text-muted-foreground font-extrabold">Dashboard • Designers</p>
        </div>
      </header>

      {/* Main Grid */}
      <main className={`dashboard-grid grid gap-[1.5vw] items-stretch min-h-0 flex-1 ${switching ? "is-switching" : ""}`}
        style={{ gridTemplateColumns: "0.9fr 1.10fr 1.6fr" }}>
        
        {/* Left Column */}
        <section className="flex flex-col gap-[1.5vw] h-full min-h-0">
          <div className="dashboard-panel-navy flex flex-col justify-between" style={{ flex: 0.55 }}>
            <h2 className="m-0 text-secondary font-display text-[clamp(28px,2.6vw,48px)] leading-tight font-extrabold">Total<br />Pedidos</h2>
            <AnimatedValue value={data?.totalProducao ?? "--"} className="mt-auto font-display text-[clamp(80px,8vw,155px)] leading-[0.9] font-extrabold text-right w-full text-primary-foreground block" />
          </div>
          <div className="dashboard-panel-navy flex flex-col justify-between" style={{ flex: 0.45 }}>
            <h2 className="m-0 text-secondary font-display text-[clamp(28px,2.6vw,48px)] leading-tight font-extrabold">Total<br />Produção</h2>
            <AnimatedValue value={data?.totalProducaoValor ?? "--"} className="mt-auto font-display text-[clamp(64px,6.5vw,130px)] leading-[0.9] font-extrabold text-right w-full text-primary-foreground block" />
          </div>
        </section>

        {/* Center Column */}
        <section className="min-h-0">
          <div className="grid gap-[1.5vw] h-full min-h-0" style={{ gridTemplateColumns: "1fr 1fr" }}>
            {/* Errors Panel */}
            <div className="dashboard-panel-danger grid min-h-0" style={{ gridTemplateRows: "auto 1fr" }}>
              <div className="flex flex-col items-center">
                <div className="flex font-display text-[clamp(28px,2.4vw,48px)] leading-none font-extrabold justify-center text-danger-soft">ERROS</div>
                <AnimatedValue value={data?.errosQtd ?? "--"} className="mt-3 font-display text-[clamp(60px,5.8vw,115px)] leading-[0.9] font-extrabold text-center text-primary-foreground block" />
                <div className="flex items-center justify-center gap-1.5">
                  <AnimatedValue value={data?.errosPct ?? "--"} className="font-display text-[clamp(36px,3.2vw,65px)] leading-none font-extrabold text-center text-primary-foreground" />
                  {isDiario && <TrendArrow current={data?.errosPct} previous={prevData?.errosPct} />}
                </div>
              </div>
              <div className="flex flex-col min-h-0">
                <div className="w-full h-1.5 rounded-pill my-4 mx-0 flex-shrink-0" style={{ background: "hsl(var(--danger-soft))", opacity: 0.95 }} />
                {data && <PieChart data={data} />}
              </div>
            </div>

            {/* Right mini stack */}
            <div className="flex flex-col gap-[1.5vw] h-full min-h-0 w-full">
              {/* Delays */}
              <div className="dashboard-panel-warning flex flex-col items-center justify-center" style={{ flex: 0.3 }}>
                <div className="flex font-display text-[clamp(28px,2.4vw,48px)] leading-none font-extrabold justify-center text-warning-soft">ATRASOS</div>
                <AnimatedValue value={data?.atrasosQtd ?? "--"} className="mt-3 font-display text-[clamp(50px,4.8vw,95px)] leading-[0.9] font-extrabold text-center text-primary-foreground block" />
                <div className="flex items-center justify-center gap-1.5">
                  <AnimatedValue value={data?.atrasosPct ?? "--"} className="mt-1 font-display text-[clamp(36px,3.2vw,65px)] leading-none font-extrabold text-center text-primary-foreground" />
                  {isDiario && <TrendArrow current={data?.atrasosPct} previous={prevData?.atrasosPct} />}
                </div>
              </div>

              {/* Clock */}
              <div className="dashboard-panel-success flex flex-col items-center justify-between" style={{ flex: 0.7 }}>
                <div className="text-center">
                  <div className="font-display text-[clamp(14px,1.3vw,23px)] leading-none font-bold text-center mt-1" style={{ color: "rgba(255,255,255,0.68)" }}>
                    Tempo Médio de
                  </div>
                  <h3 className="m-0 font-display text-[clamp(24px,2.2vw,40px)] leading-[0.95] text-center font-extrabold" style={{ color: "#c9fff1" }}>Produção</h3>
                </div>
                <div>
                  <AnimatedValue value={data?.tempoMedio ?? "--:--"} className="mt-2 font-display text-[clamp(44px,3.9vw,78px)] leading-[0.9] text-center font-extrabold text-primary-foreground block" />
                  <div className="font-display text-[clamp(28px,2.5vw,50px)] leading-[0.9] text-center font-extrabold text-primary-foreground -mt-0.5">minutos</div>
                </div>
                <AnalogClock />
              </div>
            </div>
          </div>
        </section>

        {/* Right Column - Performance */}
        <section className="min-h-0">
          <div className="dashboard-panel-navy min-h-full h-full flex flex-col" style={{ padding: "28px 34px 32px" }}>
            <div className="flex-shrink-0">
              <h2 className="m-0 text-secondary font-display text-[clamp(22px,1.9vw,35px)] leading-none text-center font-extrabold">Performance Operacional</h2>
              <div className="mt-4 flex justify-center flex-wrap gap-5 text-lg font-extrabold text-primary-foreground">
                {([
                  { label: "Produção", cls: "bg-bar-production" },
                  { label: "Tempo", cls: "bg-bar-time" },
                  { label: "Erros", cls: "bg-bar-errors" },
                  { label: "Atrasos", cls: "bg-bar-delays" },
                ]).map((l) => (
                  <span key={l.label} className="flex items-center gap-2.5">
                    <i className={`w-5 h-5 rounded-md inline-block ${l.cls}`} />
                    {l.label}
                  </span>
                ))}
              </div>
            </div>
            <PerformanceList items={data?.performance ?? []} prevItems={prevData?.performance ?? []} showTrend={isDiario} />
          </div>
        </section>
      </main>

      {loading && !data && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-50">
          <div className="font-display text-4xl text-primary animate-pulse">Carregando...</div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
