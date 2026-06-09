import { useReactorSimulation } from "@/hooks/useReactorSimulation";
import { useGetReactorSummary, getGetReactorSummaryQueryKey } from "@workspace/api-client-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { motion, AnimatePresence } from "framer-motion";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Activity, Wind, Droplets, Thermometer, Zap, Waves } from "lucide-react";

function formatMg(mg: number): string {
  if (mg >= 1_000_000) return `${(mg / 1_000_000).toFixed(2)}kg`;
  if (mg >= 1000) return `${(mg / 1000).toFixed(2)}g`;
  return `${mg.toFixed(1)}mg`;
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
    <div className="p-4 space-y-4 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">AEROALGAE CONTROL</h1>
          <p className="text-xs text-muted-foreground">40L Spirulina Bioreactor — Simulation Mode</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
          </span>
          <span className="text-xs text-emerald-400 font-mono">LIVE</span>
        </div>
      </div>

      {/* System Health Banner */}
      <AnimatePresence>
        {phWarning && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-orange-500/20 border border-orange-500/40 rounded-lg px-4 py-2 flex items-center gap-2"
          >
            <Thermometer className="h-4 w-4 text-orange-400 animate-pulse" />
            <span className="text-orange-300 text-sm font-medium">DANGER: High Alkalinity — Risk of Lysis</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* Biomass */}
        <motion.div
          className="bg-card border border-card-border rounded-xl p-4"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="flex items-center gap-2 mb-1">
            <Activity className="h-4 w-4 text-emerald-400" />
            <span className="text-xs text-muted-foreground uppercase tracking-wider">Biomass</span>
          </div>
          <div className="font-mono text-2xl font-bold text-emerald-400">
            {sim.biomassGl.toFixed(4)}
          </div>
          <div className="text-xs text-muted-foreground">g/L</div>
          <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-emerald-500 rounded-full"
              animate={{ width: `${(sim.biomassGl / 1.5) * 100}%` }}
              transition={{ type: "spring", stiffness: 60 }}
            />
          </div>
          <div className="text-xs text-muted-foreground mt-1">{sim.totalBiomassG.toFixed(1)}g total</div>
        </motion.div>

        {/* pH */}
        <motion.div
          className={`bg-card border rounded-xl p-4 ${phWarning ? "border-orange-500/50" : "border-card-border"}`}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="flex items-center gap-2 mb-1">
            <Droplets className="h-4 w-4 text-cyan-400" />
            <span className="text-xs text-muted-foreground uppercase tracking-wider">pH</span>
          </div>
          <div className={`font-mono text-2xl font-bold ${phWarning ? "text-orange-400" : "text-cyan-400"}`}>
            {sim.pH.toFixed(2)}
          </div>
          <div className="text-xs text-muted-foreground">sodium bicarbonate buffered</div>
          <Badge
            variant="outline"
            className={`mt-2 text-xs ${phWarning ? "border-orange-500/50 text-orange-400" : "border-emerald-500/30 text-emerald-400"}`}
          >
            {phWarning ? "HIGH ALKALINITY" : "OPTIMAL 9.2–10.5"}
          </Badge>
        </motion.div>

        {/* CO2 */}
        <motion.div
          className="bg-card border border-card-border rounded-xl p-4"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="flex items-center gap-2 mb-1">
            <Wind className="h-4 w-4 text-violet-400" />
            <span className="text-xs text-muted-foreground uppercase tracking-wider">CO2 Captured</span>
          </div>
          <motion.div
            key={Math.floor(sim.cumulativeCO2Mg)}
            initial={{ opacity: 0.7 }}
            animate={{ opacity: 1 }}
            className="font-mono text-2xl font-bold text-violet-400"
          >
            {formatMg(sim.cumulativeCO2Mg)}
          </motion.div>
          <div className="text-xs text-muted-foreground">cumulative sequestered</div>
        </motion.div>

        {/* O2 */}
        <motion.div
          className="bg-card border border-card-border rounded-xl p-4"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="flex items-center gap-2 mb-1">
            <Waves className="h-4 w-4 text-sky-400" />
            <span className="text-xs text-muted-foreground uppercase tracking-wider">O2 Released</span>
          </div>
          <motion.div
            key={Math.floor(sim.cumulativeO2Mg)}
            initial={{ opacity: 0.7 }}
            animate={{ opacity: 1 }}
            className="font-mono text-2xl font-bold text-sky-400"
          >
            {formatMg(sim.cumulativeO2Mg)}
          </motion.div>
          <div className="text-xs text-muted-foreground">into atmosphere</div>
        </motion.div>
      </div>

      {/* Uptime */}
      <div className="bg-card border border-card-border rounded-xl p-3 flex items-center justify-between">
        <span className="text-xs text-muted-foreground">Session Uptime</span>
        <span className="font-mono text-sm text-foreground">{formatSeconds(sim.elapsedSeconds)}</span>
      </div>

      {/* CO2 Chart */}
      <div className="bg-card border border-card-border rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <Activity className="h-4 w-4 text-violet-400" />
          <span className="text-sm font-medium text-foreground">CO2 Sequestration vs Time</span>
          <span className="ml-auto text-xs text-muted-foreground">last 60s</span>
        </div>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={sim.co2History} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(240 10% 15%)" />
            <XAxis dataKey="time" hide />
            <YAxis tick={{ fontSize: 10, fill: "hsl(240 10% 60%)" }} tickFormatter={(v) => formatMg(v)} />
            <Tooltip
              contentStyle={{ background: "hsl(240 10% 6%)", border: "1px solid hsl(240 10% 15%)", borderRadius: "8px" }}
              labelStyle={{ color: "hsl(240 10% 60%)", fontSize: 11 }}
              itemStyle={{ color: "#a78bfa", fontSize: 11 }}
              formatter={(v: number) => [formatMg(v), "CO2"]}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#a78bfa"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Controls */}
      <div className="bg-card border border-card-border rounded-xl p-4 space-y-5">
        <div className="flex items-center gap-2">
          <Zap className="h-4 w-4 text-yellow-400" />
          <span className="text-sm font-medium text-foreground">Reactor Controls</span>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">LED Brightness</span>
            <span className="font-mono text-yellow-400">{sim.ledBrightness}%</span>
          </div>
          <Slider
            value={[sim.ledBrightness]}
            min={0}
            max={100}
            step={1}
            onValueChange={([v]) => sim.setLedBrightness(v)}
            className="[&_[role=slider]]:bg-yellow-400 [&_[role=slider]]:border-yellow-400"
          />
          <p className="text-xs text-muted-foreground">
            {sim.ledBrightness < 40 ? "Low — growth significantly throttled" : sim.ledBrightness < 70 ? "Moderate — steady growth" : "High — peak photosynthesis"}
          </p>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Pump Flow Rate</span>
            <span className="font-mono text-cyan-400">{sim.pumpFlowRate}%</span>
          </div>
          <Slider
            value={[sim.pumpFlowRate]}
            min={0}
            max={100}
            step={1}
            onValueChange={([v]) => sim.setPumpFlowRate(v)}
            className="[&_[role=slider]]:bg-cyan-400 [&_[role=slider]]:border-cyan-400"
          />
          <p className="text-xs text-muted-foreground">
            {sim.pumpFlowRate < 40 ? "Too low — risk of cell sedimentation" : sim.pumpFlowRate < 80 ? "Optimal airlift circulation" : "High flow — check for shear stress"}
          </p>
        </div>
      </div>

      {/* All-time stats */}
      {summary && (
        <div className="bg-card border border-card-border rounded-xl p-4">
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">All-Time Records</p>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <div className="font-mono text-sm font-bold text-emerald-400">{summary.peakBiomassGl.toFixed(3)}</div>
              <div className="text-xs text-muted-foreground">Peak g/L</div>
            </div>
            <div>
              <div className="font-mono text-sm font-bold text-violet-400">{formatMg(summary.totalCO2SequesteredMg)}</div>
              <div className="text-xs text-muted-foreground">Total CO2</div>
            </div>
            <div>
              <div className="font-mono text-sm font-bold text-cyan-400">{summary.sessionCount}</div>
              <div className="text-xs text-muted-foreground">Sessions</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
