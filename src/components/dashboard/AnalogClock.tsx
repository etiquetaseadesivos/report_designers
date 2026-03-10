import { useEffect, useRef } from "react";

const AnalogClock = () => {
  const hourRef = useRef<HTMLDivElement>(null);
  const minuteRef = useRef<HTMLDivElement>(null);
  const secondRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const h = now.getHours() % 12;
      const m = now.getMinutes();
      const s = now.getSeconds();

      const hourDeg = h * 30 + m * 0.5 + s * (0.5 / 60);
      const minDeg = m * 6 + s * 0.1;
      const secDeg = s * 6;

      if (hourRef.current) hourRef.current.style.transform = `rotate(${hourDeg}deg)`;
      if (minuteRef.current) minuteRef.current.style.transform = `rotate(${minDeg}deg)`;
      if (secondRef.current) secondRef.current.style.transform = `rotate(${secDeg}deg)`;
    };
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div
      className="w-[140px] h-[140px] rounded-full mx-auto mt-4 flex items-center justify-center"
      style={{ background: "rgba(201, 255, 241, 0.35)" }}
    >
      <div className="w-[78px] h-[78px] rounded-full relative">
        {/* Hour – shortest & thickest */}
        <div
          ref={hourRef}
          className="absolute left-1/2 bottom-1/2 origin-bottom rounded-pill bg-primary-foreground transition-transform duration-300"
          style={{ width: 6, height: 40, marginLeft: -3 }}
        />
        {/* Minute – medium */}
        <div
          ref={minuteRef}
          className="absolute left-1/2 bottom-1/2 origin-bottom rounded-pill bg-primary-foreground transition-transform duration-300"
          style={{ width: 4, height: 50, marginLeft: -2 }}
        />
        {/* Second – longest & thinnest */}
        <div
          ref={secondRef}
          className="absolute left-1/2 bottom-1/2 origin-bottom rounded-pill bg-primary-foreground"
          style={{ width: 2, height: 60, marginLeft: -1, transition: "transform 0.15s linear" }}
        />
        {/* Center dot */}
        <div className="absolute w-3 h-3 bg-primary-foreground rounded-full top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
      </div>
    </div>
  );
};

export default AnalogClock;
