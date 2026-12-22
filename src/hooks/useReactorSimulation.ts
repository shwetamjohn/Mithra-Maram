import { useState, useEffect, useRef } from "react";
import { loadJson, saveJson } from "@/lib/storage";

export const HARDWARE_CONNECTED = false;
export const TANK_VOLUME_L = 40;
export const BIOMASS_START_GL = 0.24;
export const BIOMASS_MAX_GL = 1.5;
export const DAILY_GROWTH_RATE = 0.35;
export const CO2_PER_GRAM_BIOMASS = 1.83; // g CO2 fixed per g dry biomass
export const O2_PER_GRAM_BIOMASS = 1.33; // g O2 released per g dry biomass
export const MATURE_TREE_CO2_G_PER_YEAR = 21_000; // ~21 kg CO2/year per mature tree (from PDF slide 05)
export const PH_START = 9.2;
export const SECONDS_PER_DAY = 86_400;

const STORAGE_KEY = "mithramaram_reactor_v1";

export interface CO2DataPoint {
  time: number;
  label: string;
  value: number;
}

interface PersistedReactor {
  biomassGl: number;
  cumulativeCO2Mg: number;
  cumulativeO2Mg: number;
  ledBrightness: number;
  pumpFlowRate: number;
  elapsedSeconds: number;
}

export function useReactorSimulation() {
  const initial = useRef<PersistedReactor>(
    loadJson<PersistedReactor>(STORAGE_KEY, {
      biomassGl: BIOMASS_START_GL,
      cumulativeCO2Mg: 42.5,
      cumulativeO2Mg: 30.9,
      ledBrightness: 80,
      pumpFlowRate: 62,
      elapsedSeconds: 0,
    })
  );

  const [biomassGl, setBiomassGl] = useState(initial.current.biomassGl);
  const [cumulativeCO2Mg, setCumulativeCO2Mg] = useState(initial.current.cumulativeCO2Mg);
  const [cumulativeO2Mg, setCumulativeO2Mg] = useState(initial.current.cumulativeO2Mg);
  const [ledBrightness, setLedBrightness] = useState(initial.current.ledBrightness);
  const [pumpFlowRate, setPumpFlowRate] = useState(initial.current.pumpFlowRate);
  const [elapsedSeconds, setElapsedSeconds] = useState(initial.current.elapsedSeconds);
  const [phJitter, setPhJitter] = useState(0);
  const [co2History, setCo2History] = useState<CO2DataPoint[]>(() => [
    { time: 0, label: "0s", value: initial.current.cumulativeCO2Mg },
  ]);

  const ledRef = useRef(ledBrightness);
  const pumpRef = useRef(pumpFlowRate);
  ledRef.current = ledBrightness;
  pumpRef.current = pumpFlowRate;

  useEffect(() => {
    const id = window.setInterval(() => {
      const lightFactor = ledRef.current / 100;
      const mixFactor = pumpRef.current >= 40 ? 1 : 0.45 + (pumpRef.current / 40) * 0.55;

      setElapsedSeconds((prevSec) => {
        const nextSec = prevSec + 1;

        setBiomassGl((prevB) => {
          // Accelerated visual step (~60x real-time growth tick feel while keeping units realistic)
          const dt = 1 / SECONDS_PER_DAY;
          const growth = DAILY_GROWTH_RATE * prevB * (1 - prevB / BIOMASS_MAX_GL) * lightFactor * mixFactor * dt * 60;
          const nextB = Math.min(Math.max(0.05, prevB + growth), BIOMASS_MAX_GL);
          const delta = Math.max(0, nextB - prevB);

          if (delta > 0) {
            const co2Fix = delta * TANK_VOLUME_L * CO2_PER_GRAM_BIOMASS * 1000;
            const o2Rel = delta * TANK_VOLUME_L * O2_PER_GRAM_BIOMASS * 1000;

            setCumulativeCO2Mg((prevC) => {
              const nextC = prevC + co2Fix;
              setCo2History((h) => {
                const updated = [...h, { time: nextSec, label: `${nextSec}s`, value: Number(nextC.toFixed(2)) }];
                return updated.length > 60 ? updated.slice(-60) : updated;
              });
              return nextC;
            });
            setCumulativeO2Mg((prevO) => prevO + o2Rel);
          }

          return nextB;
        });

        setPhJitter((Math.random() - 0.5) * 0.02);
        return nextSec;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, []);

  // Clean persistence whenever key state updates every 5 seconds
  useEffect(() => {
    if (elapsedSeconds > 0 && elapsedSeconds % 5 === 0) {
      saveJson<PersistedReactor>(STORAGE_KEY, {
        biomassGl,
        cumulativeCO2Mg,
        cumulativeO2Mg,
        ledBrightness,
        pumpFlowRate,
        elapsedSeconds,
      });
    }
  }, [elapsedSeconds, biomassGl, cumulativeCO2Mg, cumulativeO2Mg, ledBrightness, pumpFlowRate]);

  function resetSimulation() {
    setBiomassGl(BIOMASS_START_GL);
    setCumulativeCO2Mg(0);
    setCumulativeO2Mg(0);
    setLedBrightness(80);
    setPumpFlowRate(62);
    setElapsedSeconds(0);
    setCo2History([{ time: 0, label: "0s", value: 0 }]);
    saveJson<PersistedReactor>(STORAGE_KEY, {
      biomassGl: BIOMASS_START_GL,
      cumulativeCO2Mg: 0,
      cumulativeO2Mg: 0,
      ledBrightness: 80,
      pumpFlowRate: 62,
      elapsedSeconds: 0,
    });
  }

  const pH = Math.min(11.1, Math.max(8.8, PH_START + (biomassGl / BIOMASS_MAX_GL) * 1.65 + phJitter));
  const totalBiomassG = biomassGl * TANK_VOLUME_L;
  const estProteinG = totalBiomassG * 0.92 * 0.65;
  const treePercent = Math.min(100, (cumulativeCO2Mg / 1000 / MATURE_TREE_CO2_G_PER_YEAR) * 100);
  const phStatus = pH <= 10.5 ? "optimal" : "warning";
  const isHealthy = pH <= 10.5;

  return {
    biomassGl,
    totalBiomassG,
    estProteinG,
    pH,
    cumulativeCO2Mg,
    cumulativeO2Mg,
    treePercent,
    ledBrightness,
    setLedBrightness,
    pumpFlowRate,
    setPumpFlowRate,
    elapsedSeconds,
    co2History,
    isHealthy,
    phStatus,
    resetSimulation,
  };
}
