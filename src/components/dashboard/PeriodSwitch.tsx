interface PeriodSwitchProps {
  current: string;
  onChange: (period: string) => void;
}

const periods = [
  { key: "dia", label: "DIÁRIO" },
  { key: "semanal", label: "SEMANAL" },
  { key: "mensal", label: "MENSAL" },
];

const PeriodSwitch = ({ current, onChange }: PeriodSwitchProps) => (
  <div className="flex justify-center gap-3.5 self-center mt-1">
    {periods.map((p) => (
      <button
        key={p.key}
        onClick={() => onChange(p.key)}
        className={`min-w-[150px] h-14 rounded-pill border-2 font-display text-2xl font-extrabold cursor-pointer transition-all duration-200 hover:-translate-y-0.5 ${
          current === p.key
            ? "bg-card text-secondary-foreground border-secondary shadow-md"
            : "bg-muted border-border text-muted-foreground"
        }`}
      >
        {p.label}
      </button>
    ))}
  </div>
);

export default PeriodSwitch;
