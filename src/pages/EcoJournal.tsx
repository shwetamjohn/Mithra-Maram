import { useState, useMemo } from "react";
import { CheckCircle2, Trophy } from "lucide-react";
import { parseEcoText, type EcoAnalysisResult } from "@/lib/nlpParser";
import { loadJson, saveJson } from "@/lib/storage";

interface EcoEntry {
  id: number;
  userName: string;
  rawText: string;
  totalCO2SavedG: number;
  createdAt: string;
}

const STORAGE_KEY = "mithramaram_eco_entries_v1";

const SEED_ENTRIES: EcoEntry[] = [
  {
    id: 1,
    userName: "Reya S",
    rawText: "Walked 4 km to campus instead of driving and had a plant-based lunch",
    totalCO2SavedG: 2000,
    createdAt: "Seed example",
  },
  {
    id: 2,
    userName: "Pravin S M",
    rawText: "Took the metro 12 km and recycled 4 cans",
    totalCO2SavedG: 2760,
    createdAt: "Seed example",
  },
];

const ACTION_LABELS: Record<string, string> = {
  transit: "Transit",
  recycling: "Recycling",
  diet: "Dietary",
  energy: "Energy",
  other: "Action",
};

export default function EcoJournal() {
  const [entries, setEntries] = useState<EcoEntry[]>(() =>
    loadJson<EcoEntry[]>(STORAGE_KEY, SEED_ENTRIES)
  );
  const [text, setText] = useState("");
  const [userName, setUserName] = useState("Shweta");
  const [result, setResult] = useState<EcoAnalysisResult | null>(null);
  const [savedBanner, setSavedBanner] = useState(false);

  const leaderboard = useMemo(() => {
    const totals = new Map<string, { totalCO2SavedG: number; entryCount: number }>();
    for (const e of entries) {
      const prev = totals.get(e.userName) ?? { totalCO2SavedG: 0, entryCount: 0 };
      totals.set(e.userName, {
        totalCO2SavedG: prev.totalCO2SavedG + e.totalCO2SavedG,
        entryCount: prev.entryCount + 1,
      });
    }
    return Array.from(totals.entries())
      .map(([name, stat]) => ({ userName: name, ...stat }))
      .sort((a, b) => b.totalCO2SavedG - a.totalCO2SavedG);
  }, [entries]);

  function handleAnalyze() {
    if (!text.trim()) return;
    setResult(parseEcoText(text));
    setSavedBanner(false);
  }

  function handleSave() {
    if (!result) return;
    const nextEntry: EcoEntry = {
      id: Date.now(),
      userName: userName.trim() || "EcoHero",
      rawText: text.trim(),
      totalCO2SavedG: result.totalCO2SavedG,
      createdAt: new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    };
    const next = [nextEntry, ...entries];
    setEntries(next);
    saveJson(STORAGE_KEY, next);
    setResult(null);
    setText("");
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 4000);
  }

  return (
    <div className="space-y-5 max-w-4xl pb-10">
      <div className="border-b border-[#d6e0d8] pb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4f8364]">
          Community Habits
        </p>
        <h1 className="font-serif-display text-3xl text-[#163b22]">Daily Eco-Impact Log</h1>
        <p className="text-xs text-[#526358] mt-1">
          Pair your adopted tank with daily carbon-offset habits estimated from simple emission factors.
        </p>
      </div>

      {savedBanner && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 flex items-center gap-2 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          Entry saved locally to your browser’s leaderboard!
        </div>
      )}

      {/* Form */}
      <div className="card-surface overflow-hidden">
        <div className="section-bar">Log Today’s Eco Action</div>
        <div className="p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <label className="text-xs font-semibold uppercase tracking-[0.12em] text-[#526358] w-28">
              Contributor
            </label>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Your name"
              className="rounded-lg border border-[#c6d4c9] px-3 py-2 text-sm max-w-xs focus:outline-none focus:ring-2 focus:ring-[#29663d]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-[0.12em] text-[#526358] block">
              Action Description
            </label>
            <textarea
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="e.g. 'I took the metro 15 km instead of driving, recycled 4 cans, and had a plant-based lunch'"
              className="w-full rounded-lg border border-[#c6d4c9] px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#29663d]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e5ece7] pt-3">
            <p className="text-[11px] text-[#526358]">
              Transit: ~200g CO₂/km · Can recycling: ~90g/can · Plant-based meal: ~1,200g
            </p>
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!text.trim()}
              className="rounded-lg bg-[#163b22] text-white text-xs font-semibold uppercase tracking-[0.1em] px-5 py-2.5 disabled:opacity-40 hover:bg-[#1f4f2f] transition-colors"
            >
              Calculate Impact
            </button>
          </div>
        </div>
      </div>

      {/* Result */}
      {result && (
        <div className="card-surface overflow-hidden">
          <div className="section-bar">Detected Actions &amp; Estimated Offset</div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[#f6f8f5] border-b border-[#d6e0d8]">
                  <th className="text-left px-4 py-2.5 font-semibold text-[#526358] uppercase tracking-[0.1em]">
                    Category
                  </th>
                  <th className="text-left px-4 py-2.5 font-semibold text-[#526358] uppercase tracking-[0.1em]">
                    Description
                  </th>
                  <th className="text-right px-4 py-2.5 font-semibold text-[#526358] uppercase tracking-[0.1em]">
                    CO₂ Saved
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef3ef]">
                {result.actions.map((action, i) => (
                  <tr key={i}>
                    <td className="px-4 py-2.5">
                      <span className="inline-block rounded-full bg-[#e7f0ea] text-[#163b22] px-2.5 py-0.5 text-[10px] font-semibold">
                        {ACTION_LABELS[action.type] ?? action.type}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-[#17231b]">{action.description}</td>
                    <td className="px-4 py-2.5 text-right font-mono-tech font-bold text-[#29663d]">
                      +{action.co2SavedG.toFixed(0)} g
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-[#f6f8f5] border-t border-[#d6e0d8]">
                  <td colSpan={2} className="px-4 py-3 font-semibold text-[#163b22]">
                    Total Estimated CO₂ Offset
                  </td>
                  <td className="px-4 py-3 text-right font-mono-tech text-base font-bold text-[#163b22]">
                    {result.totalCO2SavedG.toFixed(0)} g
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
          <div className="p-4 border-t border-[#e5ece7] flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-[#526358] flex flex-wrap gap-x-4 gap-y-1">
              <span>{result.equivalents.indoorTrees.toFixed(1)} tree-days</span>
              <span>{result.equivalents.carKmAvoided.toFixed(1)} car-km avoided</span>
              <span>{result.equivalents.smartphoneCharges.toFixed(0)} phone charges</span>
            </div>
            <button
              type="button"
              onClick={handleSave}
              className="rounded-lg bg-[#29663d] text-white text-xs font-semibold uppercase tracking-[0.1em] px-4 py-2 hover:bg-[#1f4f2f] transition-colors"
            >
              Add to Leaderboard
            </button>
          </div>
        </div>
      )}

      {/* Leaderboard */}
      <div className="card-surface overflow-hidden">
        <div className="section-bar flex items-center gap-2">
          <Trophy className="w-3.5 h-3.5 text-emerald-300" />
          Community Offset Leaderboard (Local Browser Data)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-[#f6f8f5] border-b border-[#d6e0d8]">
                <th className="text-left px-4 py-2.5 text-[#526358] uppercase tracking-[0.1em] w-14">
                  Rank
                </th>
                <th className="text-left px-4 py-2.5 text-[#526358] uppercase tracking-[0.1em]">
                  Contributor
                </th>
                <th className="text-right px-4 py-2.5 text-[#526358] uppercase tracking-[0.1em]">
                  CO₂ Offset
                </th>
                <th className="text-right px-4 py-2.5 text-[#526358] uppercase tracking-[0.1em]">
                  Entries
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef3ef]">
              {leaderboard.map((row, idx) => (
                <tr key={row.userName} className={idx === 0 ? "bg-[#e7f0ea]/60" : ""}>
                  <td className="px-4 py-2.5 font-mono-tech font-bold text-[#163b22]">
                    #{idx + 1}
                  </td>
                  <td className="px-4 py-2.5 font-medium text-[#17231b]">{row.userName}</td>
                  <td className="px-4 py-2.5 text-right font-mono-tech font-bold text-[#29663d]">
                    {row.totalCO2SavedG.toLocaleString()} g
                  </td>
                  <td className="px-4 py-2.5 text-right text-[#526358]">{row.entryCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Entries */}
      <div className="card-surface overflow-hidden">
        <div className="section-bar">Recent Submissions</div>
        <div className="divide-y divide-[#eef3ef]">
          {entries.slice(0, 6).map((e) => (
            <div key={e.id} className="px-4 py-3 flex items-center justify-between gap-4 text-xs">
              <div className="min-w-0">
                <p className="font-semibold text-[#163b22]">
                  {e.userName}{" "}
                  <span className="font-normal text-[#526358] ml-1.5">• {e.createdAt}</span>
                </p>
                <p className="text-[#526358] truncate">{e.rawText}</p>
              </div>
              <span className="font-mono-tech font-bold text-[#29663d] whitespace-nowrap">
                +{e.totalCO2SavedG.toFixed(0)} g
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
