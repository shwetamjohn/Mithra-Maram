import { useState } from "react";
import { useReactorSimulation } from "@/hooks/useReactorSimulation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";

const DRY_WEIGHT_EFFICIENCY = 0.92;
const PROTEIN_FRACTION = 0.65;
const PHYCOCYANIN_FRACTION = 0.15;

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

export default function HarvestLog() {
  const sim = useReactorSimulation();

  const [userName, setUserName] = useState("Cultivator");
  const [volumeL, setVolumeL] = useState(10);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [harvests, setHarvests] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loadingHarvests, setLoadingHarvests] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useState(() => {
    fetch("/api/harvests")
      .then((r) => r.json())
      .then((data) => { setHarvests(data); setLoadingHarvests(false); })
      .catch(() => setLoadingHarvests(false));
    fetch("/api/harvests/stats")
      .then((r) => r.json())
      .then(setStats)
      .catch(() => {});
  });

  const preview = calcYield(sim.biomassGl, volumeL);
  const atGoodDensity = sim.biomassGl >= 0.8;

  async function handleLog() {
    setSaving(true);
    try {
      const res = await fetch("/api/harvests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName,
          biomassGl: sim.biomassGl,
          volumeLHarvested: volumeL,
          notes: notes.trim() || null,
        }),
      });
      if (!res.ok) throw new Error("failed");
      const record = await res.json();
      setHarvests((prev) => [record, ...prev]);
      setSavedMsg(`Harvest logged — ${fmt(record.dryWeightG)}g dry weight recorded.`);
      setNotes("");
      fetch("/api/harvests/stats").then((r) => r.json()).then(setStats).catch(() => {});
      setTimeout(() => setSavedMsg(""), 5000);
    } catch {
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-5 space-y-5 max-w-3xl">
      {/* Page title */}
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-sm font-semibold tracking-[0.06em] text-foreground uppercase">
          Harvest Register
        </h1>
        <p className="text-[10px] text-muted-foreground mt-0.5 tracking-wide">
          Record harvest events, track cumulative biomass production, and calculate nutritional yield metrics.
        </p>
      </div>

      {/* Confirmation Banner */}
      {savedMsg && (
        <div className="border border-green-200 bg-green-50 px-4 py-2.5 flex items-center gap-3">
          <div className="h-2 w-2 rounded-full bg-green-600" />
          <span className="text-xs font-semibold text-green-800 tracking-wide uppercase">{savedMsg}</span>
        </div>
      )}

      {/* Harvest Readiness */}
      <div className={`border px-4 py-2.5 flex items-center gap-3 ${atGoodDensity ? "border-green-200 bg-green-50" : "border-amber-200 bg-amber-50"}`}>
        <div className={`h-2 w-2 rounded-full flex-shrink-0 ${atGoodDensity ? "bg-green-600" : "bg-amber-500"}`} />
        <div>
          <span className={`text-[10px] tracking-[0.14em] uppercase font-semibold ${atGoodDensity ? "text-green-700" : "text-amber-700"}`}>
            {atGoodDensity ? "Harvest Threshold Met" : "Below Harvest Threshold"}
          </span>
          <span className="text-[10px] text-muted-foreground ml-3">
            Current density: {sim.biomassGl.toFixed(4)} g/L
            {atGoodDensity
              ? " — above 0.8 g/L minimum. Harvest viable."
              : ` — requires ${(0.8 - sim.biomassGl).toFixed(4)} additional g/L.`}
          </span>
        </div>
      </div>

      {/* Log Form */}
      <div className="border border-slate-200">
        <div className="inst-header">Log Harvest Event</div>
        <div className="bg-white p-4 space-y-4">
          <div className="flex items-center gap-3">
            <label className="text-[10px] tracking-[0.14em] uppercase text-muted-foreground font-medium w-28 flex-shrink-0">Cultivator</label>
            <Input
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Name"
              className="max-w-[200px] text-sm rounded-none border-slate-300"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <label className="text-[10px] tracking-[0.14em] uppercase text-muted-foreground font-medium">
                Volume Extracted
              </label>
              <span className="font-mono text-sm font-bold text-foreground">{volumeL} L <span className="text-muted-foreground font-normal text-xs">of 40L vessel</span></span>
            </div>
            <Slider
              value={[volumeL]}
              min={1}
              max={40}
              step={1}
              onValueChange={([v]) => setVolumeL(v)}
            />
          </div>

          {/* Yield Preview Table */}
          <div className="border border-slate-100">
            <div className="bg-slate-50 px-3 py-1.5 border-b border-slate-200">
              <span className="text-[9px] tracking-[0.18em] uppercase text-muted-foreground font-medium">
                Projected Yield — Live Preview
              </span>
            </div>
            <table className="w-full text-xs">
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="px-3 py-2 text-muted-foreground">Raw Biomass (wet weight)</td>
                  <td className="px-3 py-2 font-mono font-bold text-foreground text-right">{fmt(preview.rawBiomassG)} g</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-muted-foreground">Dry Powder Yield (92% efficiency)</td>
                  <td className="px-3 py-2 font-mono font-bold text-primary text-right">{fmt(preview.dryWeightG)} g</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-muted-foreground">Protein Content (65% of dry weight)</td>
                  <td className="px-3 py-2 font-mono font-bold text-foreground text-right">{fmt(preview.proteinG)} g</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-muted-foreground">Phycocyanin Pigment (15% of dry weight)</td>
                  <td className="px-3 py-2 font-mono font-bold text-foreground text-right">{fmt(preview.phycocyaninMg)} mg</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-muted-foreground">Caloric Value</td>
                  <td className="px-3 py-2 font-mono font-bold text-foreground text-right">{fmt(preview.caloriesKcal, 0)} kcal</td>
                </tr>
                <tr className="bg-green-50">
                  <td className="px-3 py-2 text-muted-foreground">Estimated Market Value ($25/kg retail)</td>
                  <td className="px-3 py-2 font-mono font-bold text-primary text-right">${fmt(preview.marketValueUsd, 2)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] tracking-[0.14em] uppercase text-muted-foreground font-medium block">
              Operator Notes (optional)
            </label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Filter method, quality observations, colour assessment, anomalies..."
              rows={2}
              className="text-sm resize-none rounded-none border-slate-300"
            />
          </div>

          <div className="border-t border-slate-100 pt-3 flex justify-end">
            <Button
              onClick={handleLog}
              disabled={saving}
              className="rounded-none bg-primary hover:bg-primary/90 text-white text-[10px] tracking-wider uppercase px-6"
            >
              {saving ? "Submitting..." : "Record Harvest"}
            </Button>
          </div>
        </div>
      </div>

      {/* Cumulative Stats */}
      {stats && stats.totalHarvests > 0 && (
        <div className="border border-slate-200">
          <div className="inst-header">Cumulative Production Summary</div>
          <div className="bg-white">
            <table className="w-full text-xs">
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="px-4 py-2.5 text-muted-foreground">Total Harvest Events</td>
                  <td className="px-4 py-2.5 font-mono font-bold text-foreground text-right">{stats.totalHarvests}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-muted-foreground">Total Dry Spirulina Powder</td>
                  <td className="px-4 py-2.5 font-mono font-bold text-primary text-right">{fmt(stats.totalDryWeightG)} g</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-muted-foreground">Total Protein Produced</td>
                  <td className="px-4 py-2.5 font-mono font-bold text-foreground text-right">{fmt(stats.totalProteinG)} g</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-muted-foreground">Total Phycocyanin Pigment</td>
                  <td className="px-4 py-2.5 font-mono font-bold text-foreground text-right">{fmt(stats.totalPhycocyaninMg)} mg</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-muted-foreground">Average Biomass Density at Harvest</td>
                  <td className="px-4 py-2.5 font-mono font-bold text-foreground text-right">{fmt(stats.avgBiomassGl, 4)} g/L</td>
                </tr>
                <tr className="bg-green-50">
                  <td className="px-4 py-2.5 font-medium text-foreground">Estimated Total Market Value</td>
                  <td className="px-4 py-2.5 font-mono font-bold text-primary text-right text-sm">
                    ${fmt((stats.totalDryWeightG / 1000) * 25, 2)} USD
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Harvest History */}
      <div className="border border-slate-200">
        <div className="inst-header flex items-center justify-between">
          <span>Harvest Event Register</span>
          <span className="font-mono text-blue-200 text-[9px]">{harvests.length} records</span>
        </div>
        <div className="bg-white">
          {loadingHarvests ? (
            <div className="p-4 space-y-2">
              {[1, 2].map((i) => <div key={i} className="h-10 bg-slate-100 animate-pulse" />)}
            </div>
          ) : harvests.length === 0 ? (
            <p className="px-4 py-5 text-xs text-muted-foreground">
              No harvest events recorded. Submit the first harvest above.
            </p>
          ) : (
            <>
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="text-left px-4 py-2 text-[10px] tracking-[0.12em] uppercase text-muted-foreground font-medium">Date / Time</th>
                    <th className="text-left px-4 py-2 text-[10px] tracking-[0.12em] uppercase text-muted-foreground font-medium">Cultivator</th>
                    <th className="text-right px-4 py-2 text-[10px] tracking-[0.12em] uppercase text-muted-foreground font-medium">Volume</th>
                    <th className="text-right px-4 py-2 text-[10px] tracking-[0.12em] uppercase text-muted-foreground font-medium">Density</th>
                    <th className="text-right px-4 py-2 text-[10px] tracking-[0.12em] uppercase text-muted-foreground font-medium">Dry Yield</th>
                    <th className="px-4 py-2"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {harvests.map((h) => (
                    <>
                      <tr
                        key={h.id}
                        className="cursor-pointer hover:bg-slate-50 transition-colors"
                        onClick={() => setExpandedId(expandedId === h.id ? null : h.id)}
                      >
                        <td className="px-4 py-2.5 text-muted-foreground font-mono text-[10px]">
                          {new Date(h.harvestedAt).toLocaleString(undefined, {
                            month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit"
                          })}
                        </td>
                        <td className="px-4 py-2.5 text-foreground font-medium">{h.userName}</td>
                        <td className="px-4 py-2.5 font-mono text-muted-foreground text-right">{h.volumeLHarvested}L</td>
                        <td className="px-4 py-2.5 font-mono text-muted-foreground text-right">{h.biomassGl.toFixed(3)} g/L</td>
                        <td className="px-4 py-2.5 font-mono font-bold text-primary text-right">{fmt(h.dryWeightG)}g</td>
                        <td className="px-4 py-2.5 text-muted-foreground text-right text-[10px]">
                          {expandedId === h.id ? "▲" : "▼"}
                        </td>
                      </tr>
                      {expandedId === h.id && (
                        <tr key={`${h.id}-detail`} className="bg-slate-50">
                          <td colSpan={6} className="px-4 py-3">
                            <div className="grid grid-cols-3 gap-4 text-[11px] mb-2">
                              <div>
                                <span className="text-muted-foreground">Protein</span>
                                <span className="font-mono font-bold text-foreground ml-2">{fmt(h.proteinG)}g</span>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Phycocyanin</span>
                                <span className="font-mono font-bold text-foreground ml-2">{fmt(h.phycocyaninMg)}mg</span>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Market Value</span>
                                <span className="font-mono font-bold text-primary ml-2">${fmt((h.dryWeightG / 1000) * 25, 2)}</span>
                              </div>
                            </div>
                            {h.notes && (
                              <p className="text-[10px] text-muted-foreground border-t border-slate-200 pt-2 mt-1">
                                <span className="font-medium text-foreground">Notes:</span> {h.notes}
                              </p>
                            )}
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
