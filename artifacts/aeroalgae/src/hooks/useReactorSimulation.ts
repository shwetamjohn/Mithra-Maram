import { useState, useEffect, useRef } from "react";
import { useSaveReactorState, useGetReactorState } from "@workspace/api-client-react";

export const HARDWARE_CONNECTED = false;
export const TANK_VOLUME_L = 40;
export const BIOMASS_START_GL = 0.1;
export const BIOMASS_MAX_GL = 1.5;
export const DAILY_GROWTH_RATE = 0.35;
export const CO2_PER_GRAM_BIOMASS = 1.83; // g CO2 fixed per g dry biomass
export const O2_PER_GRAM_BIOMASS = 1.33; // g O2 released per g dry biomass
export const PH_START = 9.2;
export const PH_MAX = 11.0;
export const SECONDS_PER_DAY = 86400;

export interface CO2DataPoint {
  time: number;
  value: number;
}

export function useReactorSimulation() {
  const [biomassGl, setBiomassGl] = useState(BIOMASS_START_GL);
  const [cumulativeCO2Mg, setCumulativeCO2Mg] = useState(0);
  const [cumulativeO2Mg, setCumulativeO2Mg] = useState(0);
  const [ledBrightness, setLedBrightness] = useState(80);
  const [pumpFlowRate, setPumpFlowRate] = useState(50);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [co2History, setCo2History] = useState<CO2DataPoint[]>([]);

  const { data: savedState, isSuccess: isStateLoaded } = useGetReactorState({
    query: {
      queryKey: ["/api/reactor/state"],
      refetchOnWindowFocus: false,
    }
  });

  const saveMutation = useSaveReactorState();
  const initRef = useRef(false);

  useEffect(() => {
    if (isStateLoaded && savedState && !initRef.current) {
      initRef.current = true;
      setBiomassGl(savedState.biomassGl);
      setCumulativeCO2Mg(savedState.cumulativeCO2Mg);
      setCumulativeO2Mg(savedState.cumulativeO2Mg);
      setLedBrightness(savedState.ledBrightness);
      setPumpFlowRate(savedState.pumpFlowRate);
      setElapsedSeconds(savedState.elapsedSeconds);
    }
  }, [isStateLoaded, savedState]);

  useEffect(() => {
    const tick = setInterval(() => {
      setElapsedSeconds(prev => prev + 1);
      
      setBiomassGl(prev => {
        const r = DAILY_GROWTH_RATE;
        const noise = Math.random() * 0.0002 - 0.0001;
        const dBiomass = (r * prev * (1 - prev / BIOMASS_MAX_GL) * (ledBrightness / 100)) / SECONDS_PER_DAY;
        const newB = Math.min(Math.max(0, prev + dBiomass + noise), BIOMASS_MAX_GL);
        
        const actualDelta = newB - prev;
        if (actualDelta > 0) {
          const co2Fix = actualDelta * TANK_VOLUME_L * CO2_PER_GRAM_BIOMASS * 1000;
          const o2Rel = actualDelta * TANK_VOLUME_L * O2_PER_GRAM_BIOMASS * 1000;
          
          setCumulativeCO2Mg(c => {
            const next = c + co2Fix;
            setCo2History(h => {
              const newH = [...h, { time: elapsedSeconds, value: next }];
              if (newH.length > 60) newH.shift();
              return newH;
            });
            return next;
          });
          setCumulativeO2Mg(c => c + o2Rel);
        } else {
          setCo2History(h => {
            const newH = [...h, { time: elapsedSeconds, value: cumulativeCO2Mg }];
            if (newH.length > 60) newH.shift();
            return newH;
          });
        }
        
        return newB;
      });

    }, 1000);
    return () => clearInterval(tick);
  }, [ledBrightness, elapsedSeconds, cumulativeCO2Mg]);

  // Auto save every 30s
  useEffect(() => {
    if (elapsedSeconds > 0 && elapsedSeconds % 30 === 0) {
      saveMutation.mutate({
        data: {
          biomassGl,
          pH: 9.2 + (biomassGl / BIOMASS_MAX_GL) * 1.8,
          cumulativeCO2Mg,
          cumulativeO2Mg,
          ledBrightness,
          pumpFlowRate,
          elapsedSeconds
        }
      });
    }
  }, [elapsedSeconds]);

  const pH = 9.2 + (biomassGl / BIOMASS_MAX_GL) * 1.8 + (Math.random() * 0.02 - 0.01);
  const totalBiomassG = biomassGl * TANK_VOLUME_L;
  const phStatus = pH <= 10.5 ? "optimal" : "warning";
  const isHealthy = pH <= 10.5;

  return {
    biomassGl,
    totalBiomassG,
    pH,
    cumulativeCO2Mg,
    cumulativeO2Mg,
    ledBrightness,
    setLedBrightness,
    pumpFlowRate,
    setPumpFlowRate,
    elapsedSeconds,
    co2History,
    isHealthy,
    phStatus
  };
}
