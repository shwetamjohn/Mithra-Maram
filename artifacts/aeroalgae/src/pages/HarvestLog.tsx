import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { useReactorSimulation } from "@/hooks/useReactorSimulation";
import { FlaskConical, TrendingUp, Droplets, Zap, Plus, CheckCircle, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Skeleton } from "@/components/ui/skeleton";

// Spirulina yield constants (mirrored from backend)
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
    caloriesKcal: dry * 2.9, // ~290 kcal/100g
    marketValueUsd: (dry / 1000) * 25, // $25/kg retail
  };
}

function fmt(n: number, d = 1) {
  return n.toLocaleString(undefined, { minimumFractionDigits: d, maximumFractionDigits: d });
}

function StatCard({ label, value, unit, color }: { label: string; value: string; unit: string; color: string }) {
  return (
    <div className="bg-card border border-card-border rounded-xl p-4">
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      <p className={`font-mono text-xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-muted-foreground">{unit}</p>
    </div>
  );
}

export default function HarvestLog() {
  const sim = useReactorSimulation();
  const queryClient = useQueryClient();

  const [userName, setUserName] = useState("Cultivator");
  const [volumeL, setVolumeL] = useState(10);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [harvests, setHarvests] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loadingHarvests, setLoadingHarvests] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);

  // Fetch harvests on mount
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
      setSaved(true);
      setNotes("");
      // Refresh stats
      fetch("/api/harvests/stats").then((r) => r.json()).then(setStats).catch(() => {});
      setTimeout(() => setSaved(false), 3000);
    } catch {
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-4 space-y-5 max-w-2xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-foreground tracking-tight flex items-center gap-2">
          <FlaskConical className="h-5 w-5 text-primary" />
          Harvest Log
        </h1>
        <p className="text-xs text-muted-foreground mt-1">Record harvests, track cumulative yield, protein, and phycocyanin production.</p>
      </div>

      {/* Harvest readiness banner */}
      <div className={`rounded-xl px-4 py-3 border flex items-center gap-3 ${atGoodDensity ? "bg-green-50 border-green-200" : "bg-amber-50 border-amber-200"}`}>
        <div className={`h-2 w-2 rounded-full ${atGoodDensity ? "bg-green-500" : "bg-amber-400"}`} />
        <div>
          <p className={`text-sm font-medium ${atGoodDensity ? "text-green-700" : "text-amber-700"}`}>
            {atGoodDensity ? "Ready to harvest" : "Not ready yet"}
          </p>
          <p className={`text-xs ${atGoodDensity ? "text-green-600" : "text-amber-600"}`}>
            Current density: {sim.biomassGl.toFixed(4)} g/L — {atGoodDensity ? "above 0.8 g/L minimum" : `needs ${(0.8 - sim.biomassGl).toFixed(4)} more g/L to reach harvest threshold`}
          </p>
        </div>
      </div>

      {/* Log a harvest */}
      <div className="bg-card border border-card-border rounded-xl p-4 space-y-4">
        <p className="text-sm font-semibold text-foreground">Log a Harvest</p>

        <div className="flex gap-2">
          <Input
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="Your name"
            className="max-w-[160px] text-sm"
          />
          <span className="text-xs text-muted-foreground self-center">cultivator</span>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Volume to harvest</span>
            <span className="font-mono font-medium text-foreground">{volumeL} L <span className="text-muted-foreground">of 40L</span></span>
          </div>
          <Slider
            value={[volumeL]}
            min={1}
            max={40}
            step={1}
            onValueChange={([v]) => setVolumeL(v)}
          />
        </div>

        {/* Live preview */}
        <div className="bg-muted/40 rounded-lg p-3 space-y-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Yield Preview</p>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-muted-foreground">Raw biomass</span>
              <span className="ml-2 font-mono font-semibold text-foreground">{fmt(preview.rawBiomassG)}g</span>
            </div>
            <div>
              <span className="text-muted-foreground">Dry powder</span>
              <span className="ml-2 font-mono font-semibold text-primary">{fmt(preview.dryWeightG)}g</span>
            </div>
            <div>
              <span className="text-muted-foreground">Protein</span>
              <span className="ml-2 font-mono font-semibold text-violet-600">{fmt(preview.proteinG)}g</span>
            </div>
            <div>
              <span className="text-muted-foreground">Phycocyanin</span>
              <span className="ml-2 font-mono font-semibold text-cyan-600">{fmt(preview.phycocyaninMg)}mg</span>
            </div>
            <div>
              <span className="text-muted-foreground">Calories</span>
              <span className="ml-2 font-mono font-semibold text-amber-600">{fmt(preview.caloriesKcal, 0)} kcal</span>
            </div>
            <div>
              <span className="text-muted-foreground">Market value</span>
              <span className="ml-2 font-mono font-semibold text-green-600">${fmt(preview.marketValueUsd, 2)}</span>
            </div>
          </div>
        </div>

        <Textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Notes — filter method, quality observations, colour..."
          rows={2}
          className="text-sm resize-none"
        />

        <Button
          onClick={handleLog}
          disabled={saving || saved}
          className="w-full gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          <AnimatePresence mode="wait">
            {saved ? (
              <motion.span key="saved" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4" /> Harvest Logged!
              </motion.span>
            ) : (
              <motion.span key="log" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                <Plus className="h-4 w-4" /> {saving ? "Saving..." : "Log This Harvest"}
              </motion.span>
            )}
          </AnimatePresence>
        </Button>
      </div>

      {/* Cumulative Stats */}
      {stats && (
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">All-Time Production</p>
          <div className="grid grid-cols-2 gap-3">
            <StatCard label="Total Harvests" value={String(stats.totalHarvests)} unit="runs" color="text-foreground" />
            <StatCard label="Dry Spirulina" value={fmt(stats.totalDryWeightG)} unit="grams produced" color="text-primary" />
            <StatCard label="Protein Yield" value={fmt(stats.totalProteinG)} unit="grams protein" color="text-violet-600" />
            <StatCard label="Phycocyanin" value={fmt(stats.totalPhycocyaninMg)} unit="mg pigment" color="text-cyan-600" />
          </div>
          {stats.totalDryWeightG > 0 && (
            <div className="mt-3 bg-green-50 border border-green-200 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-green-800">Estimated Total Value</p>
                <p className="text-xs text-green-600">at $25/kg retail (premium Spirulina)</p>
              </div>
              <p className="font-mono text-2xl font-bold text-green-700">
                ${fmt((stats.totalDryWeightG / 1000) * 25, 2)}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Harvest history */}
      <div>
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Harvest History</p>
        {loadingHarvests ? (
          <div className="space-y-2">
            {[1, 2].map((i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
          </div>
        ) : harvests.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground text-sm border border-dashed border-border rounded-xl">
            No harvests logged yet. Log your first harvest above.
          </div>
        ) : (
          <div className="space-y-2">
            {harvests.map((h) => (
              <motion.div
                key={h.id}
                layout
                className="bg-card border border-card-border rounded-xl overflow-hidden"
              >
                <button
                  className="w-full px-4 py-3 flex items-center gap-3 text-left"
                  onClick={() => setExpanded(expanded === h.id ? null : h.id)}
                >
                  <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <FlaskConical className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground">{h.userName}</span>
                      <span className="text-xs text-muted-foreground">·</span>
                      <span className="text-xs text-muted-foreground">{h.volumeLHarvested}L @ {h.biomassGl.toFixed(3)} g/L</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{new Date(h.harvestedAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-mono text-sm font-bold text-primary">{fmt(h.dryWeightG)}g</p>
                    <p className="text-xs text-muted-foreground">dry weight</p>
                  </div>
                  {expanded === h.id ? <ChevronUp className="h-4 w-4 text-muted-foreground flex-shrink-0" /> : <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0" />}
                </button>

                <AnimatePresence>
                  {expanded === h.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 grid grid-cols-3 gap-3 border-t border-border pt-3">
                        <div className="text-center">
                          <p className="font-mono text-sm font-bold text-violet-600">{fmt(h.proteinG)}g</p>
                          <p className="text-xs text-muted-foreground">protein</p>
                        </div>
                        <div className="text-center">
                          <p className="font-mono text-sm font-bold text-cyan-600">{fmt(h.phycocyaninMg)}mg</p>
                          <p className="text-xs text-muted-foreground">phycocyanin</p>
                        </div>
                        <div className="text-center">
                          <p className="font-mono text-sm font-bold text-green-600">${fmt((h.dryWeightG / 1000) * 25, 2)}</p>
                          <p className="text-xs text-muted-foreground">market value</p>
                        </div>
                        {h.notes && (
                          <div className="col-span-3 bg-muted/40 rounded-lg p-2 text-xs text-muted-foreground">
                            {h.notes}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
