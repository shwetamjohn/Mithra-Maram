import { useState, useMemo } from "react";
import { CheckCircle2, Trash2 } from "lucide-react";
import { loadJson, saveJson } from "@/lib/storage";
import type { useReactorSimulation } from "@/hooks/useReactorSimulation";

const DRY_WEIGHT_EFFICIENCY = 0.92;
const PROTEIN_FRACTION = 0.65;
const PHYCOCYANIN_FRACTION = 0.15;
const STORAGE_KEY = "mithramaram_harvests_v1";

interface HarvestRecord {
  id: number;
  userName: string;
  volumeL: number;
  biomassGl: number;
  dryWeightG: number;
  proteinG: number;
  phycocyaninMg: number;
  marketValueUsd: number;
  notes: string;
  harvestedAt: string;
}

function calcYield(biomassGl: number, volumeL: number) {
  const raw = biomassGl * volumeL;
  const dry = raw * DRY_WEIGHT_EFFICIENCY;
  return {
    rawBiomassG: raw,
    dryWeightG: dry,
    proteinG: dry * PROTEIN_FRACTION,
    phycocyaninMg: dry * PHYCOCYANIN_FRACTION * 1000,
    caloriesKcal: dry * 2.9,
    marketValueUsd: (dry / 1000) * 25,
  };
}

function fmt(n: number, d = 1) {
  return n.toLocaleString(undefined, { minimumFractionDigits: d, maximumFractionDigits: d });
}

interface HarvestLogProps {
  sim: ReturnType<typeof useReactorSimulation>;
}

export default function HarvestLog({ sim }: HarvestLogProps) {
  const [harvests, setHarvests] = useState<HarvestRecord[]>(() =>
    loadJson<HarvestRecord[]>(STORAGE_KEY, [])
  );
  const [userName, setUserName] = useState("Cultivator");
  const [volumeL, setVolumeL] = useState(10);
  const [notes, setNotes] = useState("");
  const [savedMsg, setSavedMsg] = useState("");

  const preview = calcYield(sim.biomassGl, volumeL);
  const ready = sim.biomassGl >= 0.8;

  const totals = useMemo(() => {
    return harvests.reduce(
      (acc, h) => ({
        dry: acc.dry + h.dryWeightG,
        protein: acc.protein + h.proteinG,
        phyco: acc.phyco + h.phycocyaninMg,
        value: acc.value + h.marketValueUsd,
      }),
      { dry: 0, protein: 0, phyco: 0, value: 0 }
    );
  }, [harvests]);

  function handleRecord() {
    const rec: HarvestRecord = {
      id: Date.now(),
      userName: userName.trim() || "Cultivator",
      volumeL,
      biomassGl: sim.biomassGl,
      dryWeightG: preview.dryWeightG,
      proteinG: preview.proteinG,
      phycocyaninMg: preview.phycocyaninMg,
      marketValueUsd: preview.marketValueUsd,
      notes: notes.trim(),
      harvestedAt: new Date().toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    const next = [rec, ...harvests];
    setHarvests(next);
    saveJson(STORAGE_KEY, next);
    setNotes("");
    setSavedMsg(`Recorded ${fmt(rec.dryWeightG)} g simulated dry Spirulina yield.`);
    window.setTimeout(() => setSavedMsg(""), 4000);
  }

  function handleDelete(id: number) {
    const next = harvests.filter((h) => h.id !== id);
    setHarvests(next);
    saveJson(STORAGE_KEY, next);
  }

  return (
    <div className="space-y-5 max-w-4xl pb-10">
      <div className="border-b border-[#d6e0d8] pb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4f8364]">
          Nutrition &amp; Yield
        </p>
        <h1 className="font-serif-display text-3xl text-[#163b22]">Harvest Register</h1>
        <p className="text-xs text-[#526358] mt-1">
          Estimate dry powder, protein (65% midpoint of 60–70%), and phycocyanin output from your simulated tank.
        </p>
      </div>

      {savedMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 flex items-center gap-2 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {savedMsg}
        </div>
      )}

      <div
        className={`rounded-xl border px-4 py-3 text-xs ${
          ready
            ? "border-emerald-200 bg-emerald-50 text-emerald-900"
            : "border-amber-200 bg-amber-50 text-amber-900"
        }`}
      >
        <strong className="uppercase tracking-[0.08em] mr-2">
          {ready ? "Harvest Threshold Met" : "Below Harvest Threshold (0.80 g/L)"}
        </strong>
        Simulated density is currently {sim.biomassGl.toFixed(4)} g/L.
      </div>

      <div className="card-surface overflow-hidden">
        <div className="section-bar">Log Harvest Event</div>
        <div className="p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <label className="text-xs font-semibold uppercase tracking-[0.12em] text-[#526358] w-28">
              Cultivator
            </label>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="rounded-lg border border-[#c6d4c9] px-3 py-2 text-sm max-w-xs focus:outline-none focus:ring-2 focus:ring-[#29663d]"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <label className="font-semibold uppercase tracking-[0.12em] text-[#526358]">
                Volume Extracted
              </label>
              <span className="font-mono-tech font-bold text-[#163b22]">{volumeL} L / 40 L</span>
            </div>
            <input
              type="range"
              className="mm-slider"
              min={1}
              max={40}
              value={volumeL}
              onChange={(e) => setVolumeL(Number(e.target.value))}
            />
          </div>

          <div className="rounded-lg border border-[#d6e0d8] overflow-hidden">
            <table className="w-full text-xs">
              <tbody className="divide-y divide-[#eef3ef]">
                <tr>
                  <td className="px-4 py-2 text-[#526358]">Raw Biomass (wet weight)</td>
                  <td className="px-4 py-2 text-right font-mono-tech font-semibold">{fmt(preview.rawBiomassG)} g</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 text-[#526358]">Dry Powder Yield (92% recovery)</td>
                  <td className="px-4 py-2 text-right font-mono-tech font-bold text-[#163b22]">{fmt(preview.dryWeightG)} g</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 text-[#526358]">Protein Content (65% of dry weight)</td>
                  <td className="px-4 py-2 text-right font-mono-tech font-bold text-[#29663d]">{fmt(preview.proteinG)} g</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 text-[#526358]">Phycocyanin Pigment (15%)</td>
                  <td className="px-4 py-2 text-right font-mono-tech">{fmt(preview.phycocyaninMg)} mg</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 text-[#526358]">Caloric Value</td>
                  <td className="px-4 py-2 text-right font-mono-tech">{fmt(preview.caloriesKcal, 0)} kcal</td>
                </tr>
                <tr className="bg-[#e7f0ea]/60">
                  <td className="px-4 py-2 font-medium text-[#163b22]">Indicative Market Value ($25/kg retail)</td>
                  <td className="px-4 py-2 text-right font-mono-tech font-bold text-[#163b22]">${fmt(preview.marketValueUsd, 2)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional notes: mesh filter method, colour check, odor..."
            className="w-full rounded-lg border border-[#c6d4c9] px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#29663d]"
          />

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleRecord}
              className="rounded-lg bg-[#163b22] text-white text-xs font-semibold uppercase tracking-[0.1em] px-5 py-2.5 hover:bg-[#1f4f2f] transition-colors"
            >
              Record Harvest
            </button>
          </div>
        </div>
      </div>

      {harvests.length > 0 && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="card-surface p-3.5">
              <p className="text-[10px] uppercase tracking-[0.12em] text-[#526358]">Events</p>
              <p className="font-mono-tech text-xl font-bold text-[#163b22] mt-1">{harvests.length}</p>
            </div>
            <div className="card-surface p-3.5">
              <p className="text-[10px] uppercase tracking-[0.12em] text-[#526358]">Dry Powder</p>
              <p className="font-mono-tech text-xl font-bold text-[#163b22] mt-1">{fmt(totals.dry)} g</p>
            </div>
            <div className="card-surface p-3.5">
              <p className="text-[10px] uppercase tracking-[0.12em] text-[#526358]">Total Protein</p>
              <p className="font-mono-tech text-xl font-bold text-[#29663d] mt-1">{fmt(totals.protein)} g</p>
            </div>
            <div className="card-surface p-3.5">
              <p className="text-[10px] uppercase tracking-[0.12em] text-[#526358]">Est. Value</p>
              <p className="font-mono-tech text-xl font-bold text-[#163b22] mt-1">${fmt(totals.value, 2)}</p>
            </div>
          </div>

          <div className="card-surface overflow-hidden">
            <div className="section-bar">Saved Harvest History</div>
            <div className="divide-y divide-[#eef3ef]">
              {harvests.map((h) => (
                <div key={h.id} className="px-4 py-3 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-semibold text-[#163b22]">
                      {h.userName} • {h.volumeL} L{" "}
                      <span className="font-normal text-[#526358]">({h.harvestedAt})</span>
                    </p>
                    <p className="text-[#526358]">
                      {fmt(h.dryWeightG)} g dry · {fmt(h.proteinG)} g protein
                      {h.notes ? ` · ${h.notes}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(h.id)}
                    aria-label="Delete harvest entry"
                    className="p-1.5 text-[#526358] hover:text-red-600 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
