import { useState } from "react";
import {
  useAnalyzeEcoText,
  useCreateEcoEntry,
  useListEcoEntries,
  useGetLeaderboard,
  getListEcoEntriesQueryKey,
  getGetLeaderboardQueryKey,
} from "@workspace/api-client-react";
import { parseEcoText } from "@/lib/nlpParser";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

const ACTION_LABELS: Record<string, string> = {
  transit: "Transit",
  recycling: "Recycling",
  diet: "Dietary",
  energy: "Energy",
  other: "Action",
};

interface AnalysisResult {
  actions: Array<{ type: string; description: string; co2SavedG: number; quantity: number }>;
  totalCO2SavedG: number;
  congratsMessage: string;
  equivalents: { indoorTrees: number; carKmAvoided: number; smartphoneCharges: number };
}

export default function EcoJournal() {
  const [text, setText] = useState("");
  const [userName, setUserName] = useState("EcoHero");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [saved, setSaved] = useState(false);

  const queryClient = useQueryClient();
  const analyze = useAnalyzeEcoText();
  const createEntry = useCreateEcoEntry();

  const { data: entries, isLoading: entriesLoading } = useListEcoEntries({
    query: { queryKey: getListEcoEntriesQueryKey() },
  });

  const { data: leaderboard, isLoading: lbLoading } = useGetLeaderboard({
    query: { queryKey: getGetLeaderboardQueryKey() },
  });

  function handleAnalyze() {
    if (!text.trim()) return;
    const localResult = parseEcoText(text);
    setResult(localResult);
    analyze.mutate({ data: { text } }, { onSuccess: (data) => setResult(data) });
  }

  function handleSave() {
    if (!result) return;
    createEntry.mutate(
      {
        data: {
          userName: userName || "EcoHero",
          rawText: text,
          totalCO2SavedG: result.totalCO2SavedG,
          actions: result.actions,
        },
      },
      {
        onSuccess: () => {
          setSaved(true);
          queryClient.invalidateQueries({ queryKey: getListEcoEntriesQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetLeaderboardQueryKey() });
          setResult(null);
          setText("");
          setTimeout(() => setSaved(false), 4000);
        },
      }
    );
  }

  return (
    <div className="p-5 space-y-5 max-w-3xl">
      {/* Page title */}
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-sm font-semibold tracking-[0.06em] text-foreground uppercase">
          Daily Eco-Impact Log
        </h1>
        <p className="text-[10px] text-muted-foreground mt-0.5 tracking-wide">
          Submit daily carbon offset actions. Values calculated against IPCC emissions factors.
        </p>
      </div>

      {/* Confirmation Banner */}
      {saved && (
        <div className="border border-green-200 bg-green-50 px-4 py-2.5 flex items-center gap-3">
          <div className="h-2 w-2 rounded-full bg-green-600" />
          <span className="text-xs font-semibold text-green-800 tracking-wide uppercase">
            Entry Recorded — Carbon offset logged to the board
          </span>
        </div>
      )}

      {/* Submission Form */}
      <div className="border border-slate-200">
        <div className="inst-header">Submit Eco-Action Entry</div>
        <div className="bg-white p-4 space-y-4">
          <div className="flex items-center gap-3">
            <label className="text-[10px] tracking-[0.14em] uppercase text-muted-foreground font-medium w-24 flex-shrink-0">Contributor</label>
            <Input
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Your name"
              className="max-w-[200px] text-sm rounded-none border-slate-300"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] tracking-[0.14em] uppercase text-muted-foreground font-medium block">
              Action Description
            </label>
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Describe your eco actions today — e.g. 'I took the subway instead of driving 15km, recycled 4 cans, and had a plant-based lunch'"
              rows={4}
              className="text-sm resize-none rounded-none border-slate-300"
            />
          </div>

          <div className="border-t border-slate-100 pt-3 flex items-center justify-between">
            <p className="text-[10px] text-muted-foreground">
              Transit: 200g CO₂/km · Recycling: 90g/can · Plant-based meal: 1,200g
            </p>
            <Button
              onClick={handleAnalyze}
              disabled={!text.trim() || analyze.isPending}
              className="rounded-none bg-[#0f2c59] hover:bg-[#1a3a6e] text-white text-xs tracking-wider uppercase px-5"
            >
              {analyze.isPending ? "Calculating..." : "Calculate Impact"}
            </Button>
          </div>
        </div>
      </div>

      {/* Analysis Result */}
      {result && !saved && (
        <div className="border border-slate-200">
          <div className="inst-header">Impact Analysis — Detected Actions</div>
          <div className="bg-white">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-4 py-2 text-[10px] tracking-[0.12em] uppercase text-muted-foreground font-medium">Category</th>
                  <th className="text-left px-4 py-2 text-[10px] tracking-[0.12em] uppercase text-muted-foreground font-medium">Description</th>
                  <th className="text-right px-4 py-2 text-[10px] tracking-[0.12em] uppercase text-muted-foreground font-medium">CO₂ Saved</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {result.actions.map((action, i) => (
                  <tr key={i}>
                    <td className="px-4 py-2.5">
                      <span className="inline-block px-1.5 py-0.5 text-[9px] tracking-wider uppercase font-medium bg-slate-100 text-slate-600 border border-slate-200">
                        {ACTION_LABELS[action.type] ?? action.type}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground">{action.description}</td>
                    <td className="px-4 py-2.5 font-mono font-bold text-primary text-right">+{action.co2SavedG.toFixed(0)}g</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-slate-200 bg-slate-50">
                  <td className="px-4 py-3 text-[10px] tracking-[0.12em] uppercase text-muted-foreground font-medium" colSpan={2}>
                    Total CO₂ Offset — Session Total
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-primary text-right text-base">
                    {result.totalCO2SavedG.toFixed(0)}g
                  </td>
                </tr>
              </tfoot>
            </table>
            <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between">
              <div className="text-[10px] text-muted-foreground space-x-4">
                <span>{result.equivalents.indoorTrees.toFixed(1)} indoor trees/day</span>
                <span>{result.equivalents.carKmAvoided.toFixed(1)} car-km avoided</span>
                <span>{result.equivalents.smartphoneCharges.toFixed(0)} phone charges</span>
              </div>
              <Button
                onClick={handleSave}
                disabled={createEntry.isPending}
                className="rounded-none bg-primary hover:bg-primary/90 text-white text-xs tracking-wider uppercase px-4"
              >
                {createEntry.isPending ? "Submitting..." : "Submit to Board"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Leaderboard */}
      <div className="border border-slate-200">
        <div className="inst-header">Carbon Offset Leaderboard</div>
        <div className="bg-white">
          {lbLoading ? (
            <div className="p-4 space-y-2">
              {[1, 2, 3].map((i) => <div key={i} className="h-8 bg-slate-100 animate-pulse" />)}
            </div>
          ) : leaderboard && leaderboard.length > 0 ? (
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-4 py-2 text-[10px] tracking-[0.12em] uppercase text-muted-foreground font-medium w-12">Rank</th>
                  <th className="text-left px-4 py-2 text-[10px] tracking-[0.12em] uppercase text-muted-foreground font-medium">Contributor</th>
                  <th className="text-right px-4 py-2 text-[10px] tracking-[0.12em] uppercase text-muted-foreground font-medium">CO₂ Offset</th>
                  <th className="text-right px-4 py-2 text-[10px] tracking-[0.12em] uppercase text-muted-foreground font-medium">Entries</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leaderboard.map((entry) => (
                  <tr key={entry.rank} className={entry.rank === 1 ? "bg-green-50" : ""}>
                    <td className="px-4 py-2.5 font-mono font-bold text-muted-foreground">#{entry.rank}</td>
                    <td className="px-4 py-2.5 font-medium text-foreground">{entry.userName}</td>
                    <td className="px-4 py-2.5 font-mono font-bold text-primary text-right">{entry.totalCO2SavedG.toFixed(0)}g</td>
                    <td className="px-4 py-2.5 text-muted-foreground text-right">{entry.entryCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="px-4 py-4 text-xs text-muted-foreground">No entries recorded. Submit the first entry above.</p>
          )}
        </div>
      </div>

      {/* Recent Entries */}
      <div className="border border-slate-200">
        <div className="inst-header">Recent Submissions</div>
        <div className="bg-white">
          {entriesLoading ? (
            <div className="p-4 space-y-2">
              {[1, 2].map((i) => <div key={i} className="h-12 bg-slate-100 animate-pulse" />)}
            </div>
          ) : entries && entries.length > 0 ? (
            <table className="w-full text-xs">
              <tbody className="divide-y divide-slate-100">
                {entries.slice(0, 6).map((entry) => (
                  <tr key={entry.id}>
                    <td className="px-4 py-2.5 font-medium text-foreground w-36">{entry.userName}</td>
                    <td className="px-4 py-2.5 text-muted-foreground line-clamp-1">{entry.rawText}</td>
                    <td className="px-4 py-2.5 font-mono font-bold text-primary text-right whitespace-nowrap">+{entry.totalCO2SavedG.toFixed(0)}g</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="px-4 py-4 text-xs text-muted-foreground">No entries yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
