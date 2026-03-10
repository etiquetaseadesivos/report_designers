import { useEffect, useRef, useState } from "react";

interface AnimatedValueProps {
  value: string;
  className?: string;
  style?: React.CSSProperties;
}

const AnimatedValue = ({ value, className = "", style }: AnimatedValueProps) => {
  const prevValue = useRef(value);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    if (value !== prevValue.current) {
      prevValue.current = value;
      setAnimating(true);
      const timer = setTimeout(() => setAnimating(false), 500);
      return () => clearTimeout(timer);
    }
  }, [value]);

  return (
    <span
      className={`inline-block transition-all duration-500 ease-out ${animating ? "animate-value-update" : ""} ${className}`}
      style={style}
    >
      {value}
    </span>
  );
};

export default AnimatedValue;
