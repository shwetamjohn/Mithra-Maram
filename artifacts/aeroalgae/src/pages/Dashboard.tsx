import { useReactorSimulation } from "@/hooks/useReactorSimulation";
import { useGetReactorSummary, getGetReactorSummaryQueryKey } from "@workspace/api-client-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Slider } from "@/components/ui/slider";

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

export default function Dashboard() {
  const sim = useReactorSimulation();
  const { data: summary } = useGetReactorSummary({
    query: { queryKey: getGetReactorSummaryQueryKey(), refetchInterval: 30000 },
  });

  const phWarning = sim.pH > 10.5;

  return (
    <div className="p-5 space-y-5 max-w-3xl">
      {/* Page title */}
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-sm font-semibold tracking-[0.06em] text-foreground uppercase">
          40 L Spirulina Photobioreactor — Simulation Mode
        </h1>
        <p className="text-[10px] text-muted-foreground mt-0.5 tracking-wide">
          Real-time digital twin. All values computed from biological rate equations.
        </p>
      </div>

      {/* Alert Banner */}
      {phWarning && (
        <div className="border border-red-300 bg-red-50 px-4 py-2.5 flex items-center gap-3">
          <div className="h-2 w-2 rounded-full bg-red-500" />
          <span className="text-xs font-semibold text-red-700 tracking-wide uppercase">
            Alert — High Alkalinity Detected (pH {sim.pH.toFixed(2)}) — Risk of Culture Lysis
          </span>
        </div>
      )}

      {/* Status Ledger */}
      <div className="border border-slate-200">
        <div className="inst-header">
          Real-Time Bioreactor Status
        </div>
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="text-left px-4 py-2 text-[10px] tracking-[0.14em] uppercase text-muted-foreground font-medium w-1/2">Parameter</th>
              <th className="text-left px-4 py-2 text-[10px] tracking-[0.14em] uppercase text-muted-foreground font-medium">Value</th>
              <th className="text-left px-4 py-2 text-[10px] tracking-[0.14em] uppercase text-muted-foreground font-medium">Unit / Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            <tr>
              <td className="px-4 py-3 text-muted-foreground tracking-wide">Biomass Density</td>
              <td className="px-4 py-3 font-mono font-bold text-primary text-sm">{sim.biomassGl.toFixed(4)}</td>
              <td className="px-4 py-3 text-muted-foreground">
                g/L
                <span className={`ml-3 inline-block px-1.5 py-0.5 text-[9px] tracking-wider uppercase font-medium ${sim.biomassGl >= 0.8 ? "bg-green-100 text-green-700 border border-green-200" : "bg-slate-100 text-slate-600 border border-slate-200"}`}>
                  {sim.biomassGl >= 0.8 ? "Harvest Ready" : "Growing"}
                </span>
              </td>
            </tr>
            <tr>
              <td className="px-4 py-3 text-muted-foreground tracking-wide">Total Biomass in Vessel</td>
              <td className="px-4 py-3 font-mono font-bold text-foreground text-sm">{sim.totalBiomassG.toFixed(1)}</td>
              <td className="px-4 py-3 text-muted-foreground">g (40L vessel)</td>
            </tr>
            <tr className={phWarning ? "bg-red-50" : ""}>
              <td className="px-4 py-3 text-muted-foreground tracking-wide">Culture pH</td>
              <td className={`px-4 py-3 font-mono font-bold text-sm ${phWarning ? "text-red-600" : "text-foreground"}`}>{sim.pH.toFixed(2)}</td>
              <td className="px-4 py-3 text-muted-foreground">
                <span className={`inline-block px-1.5 py-0.5 text-[9px] tracking-wider uppercase font-medium border ${phWarning ? "bg-red-100 text-red-700 border-red-200" : "bg-green-100 text-green-700 border-green-200"}`}>
                  {phWarning ? "High Alkalinity" : "Optimal 9.2 – 10.5"}
                </span>
              </td>
            </tr>
            <tr>
              <td className="px-4 py-3 text-muted-foreground tracking-wide">CO₂ Sequestered (cum.)</td>
              <td className="px-4 py-3 font-mono font-bold text-foreground text-sm">{formatMg(sim.cumulativeCO2Mg)}</td>
              <td className="px-4 py-3 text-muted-foreground">cumulative, this session</td>
            </tr>
            <tr>
              <td className="px-4 py-3 text-muted-foreground tracking-wide">O₂ Released (cum.)</td>
              <td className="px-4 py-3 font-mono font-bold text-foreground text-sm">{formatMg(sim.cumulativeO2Mg)}</td>
              <td className="px-4 py-3 text-muted-foreground">released to atmosphere</td>
            </tr>
            <tr>
              <td className="px-4 py-3 text-muted-foreground tracking-wide">Session Uptime</td>
              <td className="px-4 py-3 font-mono font-bold text-foreground text-sm">{formatSeconds(sim.elapsedSeconds)}</td>
              <td className="px-4 py-3 text-muted-foreground">since simulation start</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* CO2 Chart */}
      <div className="border border-slate-200">
        <div className="inst-header flex items-center justify-between">
          <span>CO₂ Sequestration Rate — Last 60 Seconds</span>
          <span className="font-mono text-blue-200 text-[9px]">mg / tick</span>
        </div>
        <div className="bg-white p-4">
          <ResponsiveContainer width="100%" height={150}>
            <LineChart data={sim.co2History} margin={{ top: 4, right: 8, left: -10, bottom: 4 }}>
              <CartesianGrid stroke="#e2e8f0" strokeDasharray="" vertical={false} />
              <XAxis dataKey="time" hide />
              <YAxis
                tick={{ fontSize: 9, fill: "#94a3b8", fontFamily: "monospace" }}
                tickFormatter={(v) => formatMg(v)}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: "#fff",
                  border: "1px solid #cbd5e1",
                  borderRadius: 1,
                  fontSize: 10,
                  boxShadow: "none",
                  fontFamily: "monospace",
                }}
                labelStyle={{ color: "#64748b" }}
                itemStyle={{ color: "#1b4d3e", fontFamily: "monospace" }}
                formatter={(v: number) => [formatMg(v), "CO₂"]}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#1b4d3e"
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Reactor Controls */}
      <div className="border border-slate-200">
        <div className="inst-header">Operator Controls</div>
        <div className="bg-white p-4 space-y-5">
          <div className="space-y-2">
            <div className="flex justify-between items-baseline">
              <label className="text-[10px] tracking-[0.14em] uppercase text-muted-foreground font-medium">
                LED Photon Flux — Illumination Intensity
              </label>
              <span className="font-mono text-sm font-bold text-foreground">{sim.ledBrightness}%</span>
            </div>
            <Slider
              value={[sim.ledBrightness]}
              min={0}
              max={100}
              step={1}
              onValueChange={([v]) => sim.setLedBrightness(v)}
            />
            <p className="text-[10px] text-muted-foreground">
              {sim.ledBrightness < 40
                ? "Sub-optimal — photosynthesis significantly throttled. Growth rate reduced."
                : sim.ledBrightness < 70
                ? "Moderate — steady exponential growth phase."
                : "High intensity — peak photosynthesis. Monitor temperature for heat stress."}
            </p>
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-2">
            <div className="flex justify-between items-baseline">
              <label className="text-[10px] tracking-[0.14em] uppercase text-muted-foreground font-medium">
                Airlift Pump — Circulation Flow Rate
              </label>
              <span className="font-mono text-sm font-bold text-foreground">{sim.pumpFlowRate}%</span>
            </div>
            <Slider
              value={[sim.pumpFlowRate]}
              min={0}
              max={100}
              step={1}
              onValueChange={([v]) => sim.setPumpFlowRate(v)}
            />
            <p className="text-[10px] text-muted-foreground">
              {sim.pumpFlowRate < 40
                ? "Warning — insufficient mixing. Risk of cell sedimentation and light gradient collapse."
                : sim.pumpFlowRate < 80
                ? "Optimal airlift circulation. CO₂ distribution and pH homogeneity maintained."
                : "High flow rate — verify shear stress tolerance. Monitor cell viability."}
            </p>
          </div>
        </div>
      </div>

      {/* All-Time Records */}
      {summary && (
        <div className="border border-slate-200">
          <div className="inst-header">Cumulative Session Records</div>
          <table className="w-full text-xs">
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="px-4 py-2.5 text-muted-foreground">Peak Biomass Density Achieved</td>
                <td className="px-4 py-2.5 font-mono font-bold text-primary">{summary.peakBiomassGl.toFixed(3)} g/L</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 text-muted-foreground">Total CO₂ Sequestered (all sessions)</td>
                <td className="px-4 py-2.5 font-mono font-bold text-foreground">{formatMg(summary.totalCO2SequesteredMg)}</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 text-muted-foreground">Total Sessions Recorded</td>
                <td className="px-4 py-2.5 font-mono font-bold text-foreground">{summary.sessionCount}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
