import { useState } from "react";
import {
  useGetWorkspaceTypes,
  useCalculateB2BScale,
  getGetWorkspaceTypesQueryKey,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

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
    <div className="p-5 space-y-5 max-w-3xl">
      {/* Page title */}
      <div className="border-b border-slate-200 pb-3">
        <div className="inline-block px-2 py-0.5 bg-[#0f2c59] text-white text-[9px] tracking-[0.2em] uppercase font-medium mb-2">
          Investor Pitch Tool
        </div>
        <h1 className="text-sm font-semibold tracking-[0.06em] text-foreground uppercase">
          Corporate CO₂ Neutralisation Scaler
        </h1>
        <p className="text-[10px] text-muted-foreground mt-0.5 tracking-wide">
          Select a facility type to calculate the number of Mithra Maram columns required to fully offset its annual carbon footprint.
        </p>
      </div>

      {/* Facility Selector */}
      <div className="border border-slate-200">
        <div className="inst-header">Select Facility Type</div>
        <div className="bg-white">
          {typesLoading ? (
            <div className="p-4 space-y-2">
              {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-12" />)}
            </div>
          ) : (
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-4 py-2 text-[10px] tracking-[0.12em] uppercase text-muted-foreground font-medium">Facility Type</th>
                  <th className="text-left px-4 py-2 text-[10px] tracking-[0.12em] uppercase text-muted-foreground font-medium hidden sm:table-cell">Description</th>
                  <th className="text-right px-4 py-2 text-[10px] tracking-[0.12em] uppercase text-muted-foreground font-medium">Occupancy</th>
                  <th className="text-right px-4 py-2 text-[10px] tracking-[0.12em] uppercase text-muted-foreground font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {workspaceTypes?.map((wt) => (
                  <tr
                    key={wt.id}
                    className={`cursor-pointer transition-colors ${selectedId === wt.id ? "bg-green-50 border-l-2 border-l-primary" : "hover:bg-slate-50"}`}
                    onClick={() => handleSelect(wt.id)}
                  >
                    <td className="px-4 py-3 font-medium text-foreground">{wt.name}</td>
                    <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">{wt.description}</td>
                    <td className="px-4 py-3 text-muted-foreground text-right font-mono">{wt.avgOccupancy}</td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        variant={selectedId === wt.id ? "default" : "outline"}
                        className={`rounded-none text-[9px] tracking-wider uppercase h-6 px-2 ${selectedId === wt.id ? "bg-primary text-white" : "border-slate-300"}`}
                        onClick={(e) => { e.stopPropagation(); handleSelect(wt.id); }}
                      >
                        {selectedId === wt.id ? "Selected" : "Calculate"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Loading */}
      {calculate.isPending && (
        <div className="border border-slate-200">
          <div className="inst-header">Computing Carbon Offset Parameters...</div>
          <div className="bg-white p-4 space-y-2">
            <Skeleton className="h-8" />
            <Skeleton className="h-8" />
            <Skeleton className="h-8" />
          </div>
        </div>
      )}

      {/* Results */}
      {result && !calculate.isPending && (
        <>
          {/* Primary Finding */}
          <div className="border border-slate-200">
            <div className="bg-[#0f2c59] px-4 py-3 flex items-center justify-between">
              <span className="text-[10px] tracking-[0.18em] uppercase text-blue-200 font-medium">
                Neutralisation Requirement — {result.workspaceName}
              </span>
            </div>
            <div className="bg-white px-6 py-5 flex items-baseline gap-4">
              <span className="font-mono text-5xl font-bold text-primary">
                {result.columnsRequired.toLocaleString()}
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">Mithra Maram Columns Required</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  to fully offset {result.workspaceName}'s annual carbon footprint
                </p>
              </div>
            </div>
          </div>

          {/* Environmental Impact Table */}
          <div className="border border-slate-200">
            <div className="inst-header">Environmental Impact Projections</div>
            <div className="bg-white">
              <table className="w-full text-xs">
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="px-4 py-2.5 text-muted-foreground">Annual CO₂ Offset</td>
                    <td className="px-4 py-2.5 font-mono font-bold text-foreground text-right">
                      {(result.annualCO2OffsetKg / 1000).toFixed(1)} tonnes CO₂e / year
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 text-muted-foreground">Equivalent Cars Removed from Circulation</td>
                    <td className="px-4 py-2.5 font-mono font-bold text-foreground text-right">
                      {result.carsRemovedEquivalent.toFixed(1)} vehicles
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 text-muted-foreground">Equivalent Mature Trees Planted</td>
                    <td className="px-4 py-2.5 font-mono font-bold text-foreground text-right">
                      {result.treesEquivalent.toLocaleString()} trees
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Financial Summary */}
          <div className="border border-slate-200">
            <div className="inst-header">Financial Summary</div>
            <div className="bg-white">
              <table className="w-full text-xs">
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="px-4 py-2.5 text-muted-foreground">Total Capital Requirement</td>
                    <td className="px-4 py-2.5 font-mono font-bold text-foreground text-right">
                      ${result.totalInvestmentUsd.toLocaleString()} USD
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 text-muted-foreground">Annual Revenue (Carbon Credits + Biomass)</td>
                    <td className="px-4 py-2.5 font-mono font-bold text-primary text-right">
                      ${result.annualSavingsUsd.toLocaleString()} USD / year
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 text-muted-foreground">Projected ROI Timeline</td>
                    <td className="px-4 py-2.5 font-mono font-bold text-foreground text-right">
                      {result.roiYears.toFixed(1)} years
                    </td>
                  </tr>
                </tbody>
              </table>
              <div className="px-4 py-3 border-t border-slate-100 bg-slate-50">
                <p className="text-[10px] text-muted-foreground">
                  Revenue model: carbon credit trading at $50/tonne CO₂e + Spirulina biomass at $15/kg dry weight.
                  Capital based on $2,400 per 40L Mithra Maram column system installed.
                </p>
              </div>
            </div>
          </div>

          {/* Column Visualisation */}
          <div className="border border-slate-200">
            <div className="inst-header flex items-center justify-between">
              <span>Column Array Visualisation</span>
              <span className="font-mono text-blue-200 text-[9px]">
                {Math.min(result.columnsRequired, 100)} shown{result.columnsRequired > 100 ? ` of ${result.columnsRequired.toLocaleString()}` : ""}
              </span>
            </div>
            <div className="bg-white p-4">
              <div className="flex flex-wrap gap-1">
                {Array.from({ length: Math.min(result.columnsRequired, 100) }).map((_, i) => (
                  <div
                    key={i}
                    className="h-6 w-3 bg-primary border border-primary/60"
                    title="1 Mithra Maram Column (40L)"
                  />
                ))}
                {result.columnsRequired > 100 && (
                  <div className="h-6 flex items-center px-2 text-[10px] text-muted-foreground border border-dashed border-slate-300">
                    +{(result.columnsRequired - 100).toLocaleString()}
                  </div>
                )}
              </div>
              <p className="text-[9px] text-muted-foreground mt-3">Each column represents one 40L Mithra Maram photobioreactor unit.</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
