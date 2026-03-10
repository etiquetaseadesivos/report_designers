import { ArrowUp, ArrowDown } from "lucide-react";

function parsePercent(value: string | undefined): number {
  if (!value) return 0;
  const str = value.trim().replace("%", "").replace(/\./g, "").replace(",", ".");
  const n = Number(str);
  return isFinite(n) ? n : 0;
}

interface TrendArrowProps {
  current?: string;
  previous?: string;
  size?: number;
}

const TrendArrow = ({ current, previous, size = 18 }: TrendArrowProps) => {
  const curr = parsePercent(current);
  const prev = parsePercent(previous);

  if (curr === prev || prev === 0) return null;

  const isUp = curr > prev;

  return (
    <span className={`inline-flex items-center opacity-75 ${isUp ? "text-danger-soft" : "text-success-soft"}`}>
      {isUp ? <ArrowUp size={size} strokeWidth={2.5} /> : <ArrowDown size={size} strokeWidth={2.5} />}
    </span>
  );
};

export default TrendArrow;
