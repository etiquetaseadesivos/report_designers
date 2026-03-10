import { useState, useEffect, useCallback, useRef } from "react";

const API_URL =
  "https://script.google.com/macros/s/AKfycbxEi-616cs54p1XDjL9mQrKvlNjagGD4hLiPakv-mMiuhCgjjLvwnZm37j8kkNW5zcc/exec";

const AUTO_REFRESH_MS = 5000;

export interface PerformanceItem {
  nome: string;
  sub: string;
  producao: string;
  tempo: string;
  erros: string;
  errosPct: string;
  atrasos: string;
  atrasosPct: string;
}

export interface PeriodData {
  totalProducao: string;
  totalProducaoValor: string;
  errosQtd: string;
  errosPct: string;
  atrasosQtd: string;
  atrasosPct: string;
  tempoMedio: string;
  pizzaBarrados: string;
  pizzaEnviados: string;
  pizzaProcesso: string;
  pizzaPrejuizo: string;
  performance: PerformanceItem[];
}

export type DashboardData = Record<string, PeriodData>;

export function useDashboardData(period: string) {
  const [data, setData] = useState<DashboardData>({});
  const [prevData, setPrevData] = useState<DashboardData>({});
  const [loading, setLoading] = useState(true);
  const hashRef = useRef("");

  const fetchData = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const res = await fetch(`${API_URL}?t=${Date.now()}`, { cache: "no-store" });
      const result = await res.json();
      if (!result.success) return;

      const newHash = JSON.stringify(result.data);
      if (newHash !== hashRef.current) {
        // Store previous data for trend comparison
        if (hashRef.current) {
          setData((prev) => {
            setPrevData(prev);
            return result.data;
          });
        } else {
          setData(result.data);
        }
        hashRef.current = newHash;
      }
    } catch (err) {
      console.error("Erro ao carregar dashboard:", err);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const timer = setInterval(() => fetchData(true), AUTO_REFRESH_MS);

    const onVisChange = () => {
      if (!document.hidden) fetchData(true);
    };
    document.addEventListener("visibilitychange", onVisChange);

    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisChange);
    };
  }, [fetchData]);

  return { data: data[period] ?? null, prevData: prevData[period] ?? null, loading };
}
