import { useState } from "react";
import {
  useGetWorkspaceTypes,
  useCalculateB2BScale,
  getGetWorkspaceTypesQueryKey,
} from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import { Building2, TrendingUp, Car, Trees, DollarSign, Layers, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function CountUp({ value, decimals = 0 }: { value: number; decimals?: number }) {
  return (
    <motion.span
      key={value}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {value.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
    </motion.span>
  );
}

export default function B2BScaler() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data: workspaceTypes, isLoading: typesLoading } = useGetWorkspaceTypes({
    query: { queryKey: getGetWorkspaceTypesQueryKey() },
  });

  const calculate = useCalculateB2BScale();

  function handleSelect(id: string) {
    setSelectedId(id);
    calculate.mutate({ data: { workspaceTypeId: id } });
  }

  const result = calculate.data;

  return (
    <div className="p-4 space-y-5 max-w-2xl mx-auto">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 bg-emerald-950/50 border border-emerald-500/20 rounded-full px-3 py-1 mb-2">
          <span className="text-xs text-emerald-400 font-medium">INVESTOR PITCH TOOL</span>
        </div>
        <h1 className="text-xl font-bold text-foreground tracking-tight flex items-center gap-2">
          <Building2 className="h-5 w-5 text-emerald-400" />
          Scale Our Environmental Footprint
        </h1>
        <p className="text-xs text-muted-foreground mt-1">Select a facility type to calculate how many AeroAlgae columns neutralize its carbon footprint</p>
      </div>

      {/* Workspace Selector */}
      <div className="space-y-2">
        {typesLoading ? (
          <div className="space-y-2">
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
          </div>
        ) : (
          workspaceTypes?.map((wt) => (
            <motion.button
              key={wt.id}
              onClick={() => handleSelect(wt.id)}
              className={`w-full text-left rounded-xl p-4 border transition-all ${selectedId === wt.id ? "border-emerald-500/50 bg-emerald-950/30" : "border-border bg-card hover:border-emerald-500/20"}`}
              whileTap={{ scale: 0.99 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">{wt.name}</p>
                  <p className="text-xs text-muted-foreground">{wt.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <span className="text-xs text-muted-foreground">{wt.avgOccupancy} people</span>
                  </div>
                  <ChevronRight className={`h-4 w-4 transition-transform ${selectedId === wt.id ? "text-emerald-400 rotate-90" : "text-muted-foreground"}`} />
                </div>
              </div>
            </motion.button>
          ))
        )}
      </div>

      {/* Loading */}
      {calculate.isPending && (
        <div className="space-y-3">
          <Skeleton className="h-32 rounded-2xl" />
          <div className="grid grid-cols-2 gap-3">
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
          </div>
        </div>
      )}

      {/* Results Infographic */}
      <AnimatePresence>
        {result && !calculate.isPending && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* Hero */}
            <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-2xl p-6 text-center">
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 200 }}
              >
                <div className="font-mono text-6xl font-bold text-emerald-400">
                  <CountUp value={result.columnsRequired} />
                </div>
                <div className="text-emerald-300 font-medium mt-1">AeroAlgae Columns Required</div>
                <p className="text-xs text-muted-foreground mt-2">to fully offset {result.workspaceName}'s carbon footprint</p>
              </motion.div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-card border border-card-border rounded-xl p-4"
              >
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="h-4 w-4 text-violet-400" />
                  <span className="text-xs text-muted-foreground">Annual CO2 Offset</span>
                </div>
                <div className="font-mono text-xl font-bold text-violet-400">
                  <CountUp value={result.annualCO2OffsetKg / 1000} decimals={1} />
                  <span className="text-sm ml-1">tonnes</span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="bg-card border border-card-border rounded-xl p-4"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Car className="h-4 w-4 text-sky-400" />
                  <span className="text-xs text-muted-foreground">Cars Removed</span>
                </div>
                <div className="font-mono text-xl font-bold text-sky-400">
                  <CountUp value={result.carsRemovedEquivalent} decimals={1} />
                  <span className="text-sm ml-1">equiv.</span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-card border border-card-border rounded-xl p-4"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Trees className="h-4 w-4 text-green-400" />
                  <span className="text-xs text-muted-foreground">Tree Equivalent</span>
                </div>
                <div className="font-mono text-xl font-bold text-green-400">
                  <CountUp value={result.treesEquivalent} />
                  <span className="text-sm ml-1">trees</span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="bg-card border border-card-border rounded-xl p-4"
              >
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="h-4 w-4 text-yellow-400" />
                  <span className="text-xs text-muted-foreground">ROI Timeline</span>
                </div>
                <div className="font-mono text-xl font-bold text-yellow-400">
                  <CountUp value={result.roiYears} decimals={1} />
                  <span className="text-sm ml-1">years</span>
                </div>
              </motion.div>
            </div>

            {/* Investment Summary */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-card border border-card-border rounded-xl p-4 space-y-3"
            >
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-emerald-400" />
                <span className="text-sm font-medium text-foreground">Financial Summary</span>
              </div>
              <div className="grid grid-cols-2 gap-y-3">
                <div>
                  <p className="text-xs text-muted-foreground">Total Investment</p>
                  <p className="font-mono text-sm font-bold text-foreground">${result.totalInvestmentUsd.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Annual Revenue</p>
                  <p className="font-mono text-sm font-bold text-emerald-400">${result.annualSavingsUsd.toLocaleString()}/yr</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Revenue includes carbon credit trading ($50/tonne) and Spirulina biomass sales ($15/kg). Investment assumes $2,400 per 40L AeroAlgae column system.
              </p>
            </motion.div>

            {/* Column visualization */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="bg-card border border-card-border rounded-xl p-4"
            >
              <p className="text-xs text-muted-foreground mb-3">Column Layout Visualization</p>
              <div className="flex flex-wrap gap-1.5">
                {Array.from({ length: Math.min(result.columnsRequired, 100) }).map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.01 }}
                    className="h-5 w-3 bg-emerald-600/70 border border-emerald-500/40 rounded-sm"
                    title="1 AeroAlgae Column"
                  />
                ))}
                {result.columnsRequired > 100 && (
                  <div className="h-5 flex items-center text-xs text-muted-foreground">
                    +{(result.columnsRequired - 100).toLocaleString()} more
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
