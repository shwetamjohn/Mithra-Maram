import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { RotateCcw, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import type { useReactorSimulation } from "@/hooks/useReactorSimulation";

function formatMg(mg: number): string {
  if (mg >= 1_000_000) return `${(mg / 1_000_000).toFixed(2)} kg`;
  if (mg >= 1000) return `${(mg / 1000).toFixed(2)} g`;
  return `${mg.toFixed(1)} mg`;
}

function formatSeconds(s: number): string {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${m}m ${sec}s`;
  if (m > 0) return `${m}m ${sec}s`;
  return `${sec}s`;
}

interface DashboardProps {
  sim: ReturnType<typeof useReactorSimulation>;
}

export default function Dashboard({ sim }: DashboardProps) {
  const phWarning = sim.pH > 10.5;
  const harvestReady = sim.biomassGl >= 0.8;

  return (
    <div className="space-y-5 max-w-4xl pb-10">
      <div className="flex items-start justify-between flex-wrap gap-3 border-b border-[#d6e0d8] pb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4f8364]">
            Digital Twin • Simulation Mode
          </p>
          <h1 className="font-serif-display text-3xl text-[#163b22]">
            40 L Spirulina Photobioreactor
          </h1>
          <p className="text-xs text-[#526358] mt-1">
            Live browser simulation computed from biological rate equations (persisted locally).
          </p>
        </div>
        <button
          type="button"
          onClick={sim.resetSimulation}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#c6d4c9] bg-white px-3.5 py-2 text-xs font-medium text-[#163b22] hover:bg-[#e7f0ea] transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Session
        </button>
      </div>

      {/* Transparency Note */}
      <div className="rounded-xl bg-[#e7f0ea] border border-[#c3d9ca] px-4 py-3 flex items-start gap-2.5 text-xs text-[#163b22]">
        <Info className="w-4 h-4 flex-shrink-0 mt-0.5 text-[#29663d]" />
        <span>
          <strong>Simulation transparency:</strong> Hardware sensors are not yet wired to the
          tank. Values below model Spirulina growth, pH drift, CO₂ uptake (~1.83 g/g biomass), and
          O₂ release (~1.33 g/g). An <strong>MH-Z19B NDIR CO₂ sensor</strong> is planned next for
          real sealed-chamber readings.
        </span>
      </div>

      {phWarning && (
        <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 flex items-center gap-2.5 text-xs font-semibold text-red-800">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 text-red-600" />
          Alert — High alkalinity detected (pH {sim.pH.toFixed(2)}). Risk of culture stress / lysis.
        </div>
      )}

      {/* Key Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="card-surface p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#526358]">
            Biomass Density
          </p>
          <p className="font-mono-tech text-2xl font-bold text-[#163b22] mt-1">
            {sim.biomassGl.toFixed(4)}
          </p>
          <p className="text-xs text-[#526358] mt-1 flex items-center justify-between">
            <span>g/L</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                harvestReady ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"
              }`}
            >
              {harvestReady ? "Harvest Ready" : "Growing"}
            </span>
          </p>
        </div>

        <div className="card-surface p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#526358]">
            Culture pH
          </p>
          <p
            className={`font-mono-tech text-2xl font-bold mt-1 ${
              phWarning ? "text-red-600" : "text-[#163b22]"
            }`}
          >
            {sim.pH.toFixed(2)}
          </p>
          <p className="text-xs mt-1 flex items-center gap-1 text-[#526358]">
            {phWarning ? (
              <span className="text-red-700 font-medium">Above 10.5</span>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Optimal 9.2–10.5
              </>
            )}
          </p>
        </div>

        <div className="card-surface p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#526358]">
            CO₂ Fixed (cum.)
          </p>
          <p className="font-mono-tech text-2xl font-bold text-[#163b22] mt-1">
            {formatMg(sim.cumulativeCO2Mg)}
          </p>
          <p className="text-xs text-[#526358] mt-1">
            O₂ released: {formatMg(sim.cumulativeO2Mg)}
          </p>
        </div>

        <div className="card-surface p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#526358]">
            Protein Estimate
          </p>
          <p className="font-mono-tech text-2xl font-bold text-[#29663d] mt-1">
            {sim.estProteinG.toFixed(1)} g
          </p>
          <p className="text-xs text-[#526358] mt-1">
            {sim.totalBiomassG.toFixed(1)} g dry-eq • {formatSeconds(sim.elapsedSeconds)}
          </p>
        </div>
      </div>

      {/* Live Chart */}
      <div className="card-surface overflow-hidden">
        <div className="section-bar flex items-center justify-between">
          <span>Cumulative CO₂ Sequestered — Rolling 60s</span>
          <span className="font-mono-tech text-emerald-200 text-[10px]">mg CO₂</span>
        </div>
        <div className="p-4">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={sim.co2History} margin={{ top: 8, right: 12, left: -8, bottom: 4 }}>
              <CartesianGrid stroke="#e5ece7" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10, fill: "#526358", fontFamily: "JetBrains Mono, monospace" }}
                tickLine={false}
                axisLine={{ stroke: "#d6e0d8" }}
                minTickGap={24}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "#526358", fontFamily: "JetBrains Mono, monospace" }}
                tickFormatter={(v) => formatMg(v)}
                tickLine={false}
                axisLine={false}
                domain={["auto", "auto"]}
              />
              <Tooltip
                contentStyle={{
                  background: "#ffffff",
                  border: "1px solid #c6d4c9",
                  borderRadius: 8,
                  fontSize: 12,
                  fontFamily: "JetBrains Mono, monospace",
                }}
                formatter={(v: number) => [formatMg(v), "CO₂"]}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#163b22"
                strokeWidth={2.2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Controls */}
      <div className="card-surface overflow-hidden">
        <div className="section-bar">Operator Controls — Test Tank Conditions</div>
        <div className="p-5 space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between items-baseline">
              <label className="text-xs font-semibold uppercase tracking-[0.12em] text-[#163b22]">
                LED Photon Flux — Illumination Intensity
              </label>
              <span className="font-mono-tech text-sm font-bold text-[#163b22]">
                {sim.ledBrightness}%
              </span>
            </div>
            <input
              type="range"
              className="mm-slider"
              min={0}
              max={100}
              value={sim.ledBrightness}
              onChange={(e) => sim.setLedBrightness(Number(e.target.value))}
            />
            <p className="text-xs text-[#526358]">
              {sim.ledBrightness < 40
                ? "Sub-optimal illumination — photosynthesis throttled and growth slows significantly."
                : sim.ledBrightness < 75
                  ? "Moderate lighting — steady growth phase suitable for indoor home setups."
                  : "High LED intensity — peak simulated photosynthesis. Watch temperature in real units."}
            </p>
          </div>

          <div className="border-t border-[#e5ece7] pt-5 space-y-2">
            <div className="flex justify-between items-baseline">
              <label className="text-xs font-semibold uppercase tracking-[0.12em] text-[#163b22]">
                Airlift Pump — Circulation Flow Rate
              </label>
              <span className="font-mono-tech text-sm font-bold text-[#163b22]">
                {sim.pumpFlowRate}%
              </span>
            </div>
            <input
              type="range"
              className="mm-slider"
              min={0}
              max={100}
              value={sim.pumpFlowRate}
              onChange={(e) => sim.setPumpFlowRate(Number(e.target.value))}
            />
            <p className="text-xs text-[#526358]">
              {sim.pumpFlowRate < 40
                ? "Low flow — risk of cell settling and uneven CO₂ diffusion."
                : sim.pumpFlowRate < 80
                  ? "Optimal circulation — keeps Spirulina filaments suspended and evenly lit."
                  : "High flow — strong mixing; monitor foam buildup and shear stress in real tanks."}
            </p>
          </div>
        </div>
      </div>

      {/* Mature Tree Equivalent */}
      <div className="card-surface p-5 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[#163b22]">
            Comparison vs. 1 Mature Tree (~21 kg CO₂ / year)
          </span>
          <span className="font-mono-tech font-bold text-[#29663d]">
            {sim.treePercent.toFixed(4)}%
          </span>
        </div>
        <div className="w-full h-3 rounded-full bg-[#dce6de] overflow-hidden">
          <div
            className="h-full bg-[#29663d] rounded-full transition-all duration-500"
            style={{ width: `${Math.max(2, sim.treePercent)}%` }}
          />
        </div>
        <p className="text-xs text-[#526358]">
          Each tank is a small, honest step toward climate awareness. Real CO₂ verification begins
          with the sealed-chamber MH-Z19B test.
        </p>
      </div>
    </div>
  );
}
