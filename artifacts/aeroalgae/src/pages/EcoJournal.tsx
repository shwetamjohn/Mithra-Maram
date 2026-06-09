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
import { motion, AnimatePresence } from "framer-motion";
import { Leaf, Trophy, Calendar, Zap, ArrowRight, RotateCcw, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const ACTION_COLORS: Record<string, string> = {
  transit: "text-cyan-400",
  recycling: "text-emerald-400",
  diet: "text-green-400",
  energy: "text-yellow-400",
  other: "text-violet-400",
};

const ACTION_LABELS: Record<string, string> = {
  transit: "Transit",
  recycling: "Recycling",
  diet: "Diet",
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
  const [showAppreciation, setShowAppreciation] = useState(false);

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
    // Use local NLP parser for immediate feedback
    const localResult = parseEcoText(text);
    setResult(localResult);

    // Also call backend (may use LLM in future)
    analyze.mutate(
      { data: { text } },
      {
        onSuccess: (data) => setResult(data),
      }
    );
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
          setShowAppreciation(true);
          queryClient.invalidateQueries({ queryKey: getListEcoEntriesQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetLeaderboardQueryKey() });
        },
      }
    );
  }

  function handleReset() {
    setText("");
    setResult(null);
    setShowAppreciation(false);
  }

  return (
    <div className="p-4 space-y-5 max-w-2xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-foreground tracking-tight flex items-center gap-2">
          <Leaf className="h-5 w-5 text-emerald-400" />
          My Daily Eco-Impact Log
        </h1>
        <p className="text-xs text-muted-foreground mt-1">Log your actions. Calculate your CO2 impact. Climb the leaderboard.</p>
      </div>

      {/* Appreciation Screen */}
      <AnimatePresence>
        {showAppreciation && result && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-emerald-950/50 border border-emerald-500/30 rounded-2xl p-6 text-center space-y-4"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="text-5xl"
            >
              🌱
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="font-mono text-4xl font-bold text-emerald-400">
                {result.totalCO2SavedG.toFixed(0)}g
              </div>
              <div className="text-emerald-300 font-medium">CO2 Saved Today</div>
            </motion.div>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-sm text-foreground"
            >
              {result.congratsMessage}
            </motion.p>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="grid grid-cols-3 gap-3 pt-2"
            >
              <div className="bg-card rounded-xl p-3">
                <div className="font-mono text-lg font-bold text-emerald-400">{result.equivalents.indoorTrees.toFixed(1)}</div>
                <div className="text-xs text-muted-foreground">Indoor Trees</div>
              </div>
              <div className="bg-card rounded-xl p-3">
                <div className="font-mono text-lg font-bold text-cyan-400">{result.equivalents.carKmAvoided.toFixed(1)}</div>
                <div className="text-xs text-muted-foreground">Car-km Avoided</div>
              </div>
              <div className="bg-card rounded-xl p-3">
                <div className="font-mono text-lg font-bold text-violet-400">{result.equivalents.smartphoneCharges.toFixed(0)}</div>
                <div className="text-xs text-muted-foreground">Phone Charges</div>
              </div>
            </motion.div>
            <Button variant="outline" size="sm" onClick={handleReset} className="mt-2 gap-2">
              <RotateCcw className="h-3 w-3" />
              Log Another Day
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input form */}
      {!showAppreciation && (
        <div className="bg-card border border-card-border rounded-xl p-4 space-y-3">
          <div className="flex gap-2 items-center">
            <Input
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Your name"
              className="max-w-[160px] text-sm font-mono"
            />
            <span className="text-xs text-muted-foreground">logged as</span>
          </div>

          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Describe your eco actions today... e.g. 'I took the subway instead of driving 15km, recycled 4 cans, and had a plant-based lunch'"
            rows={4}
            className="text-sm resize-none"
          />

          <div className="flex gap-2">
            <Button
              onClick={handleAnalyze}
              disabled={!text.trim() || analyze.isPending}
              className="flex-1 gap-2 bg-emerald-600 hover:bg-emerald-500 text-black font-semibold"
            >
              <Zap className="h-4 w-4" />
              {analyze.isPending ? "Analyzing..." : "Analyze Impact"}
            </Button>
          </div>

          {/* Tips */}
          <div className="text-xs text-muted-foreground space-y-0.5">
            <p>Public transit saves 200g CO2/km • Recycling saves 90g/can • Plant-based meal saves 1200g</p>
          </div>
        </div>
      )}

      {/* Analysis result (before saving) */}
      <AnimatePresence>
        {result && !showAppreciation && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card border border-emerald-500/20 rounded-xl p-4 space-y-3"
          >
            <div className="text-sm font-medium text-foreground">Detected Actions</div>
            <div className="space-y-2">
              {result.actions.map((action, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={`text-xs ${ACTION_COLORS[action.type] ?? "text-foreground"}`}>
                      {ACTION_LABELS[action.type] ?? action.type}
                    </Badge>
                    <span className="text-muted-foreground">{action.description}</span>
                  </div>
                  <span className={`font-mono font-bold text-xs ${ACTION_COLORS[action.type] ?? ""}`}>
                    +{action.co2SavedG.toFixed(0)}g
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-border pt-2 flex items-center justify-between">
              <div>
                <span className="font-mono text-lg font-bold text-emerald-400">
                  {result.totalCO2SavedG.toFixed(0)}g
                </span>
                <span className="text-xs text-muted-foreground ml-1">total CO2 saved</span>
              </div>
              <Button
                onClick={handleSave}
                disabled={createEntry.isPending}
                size="sm"
                className="gap-1 bg-emerald-600 hover:bg-emerald-500 text-black font-semibold"
              >
                {createEntry.isPending ? "Saving..." : "Save to Board"}
                <ArrowRight className="h-3 w-3" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Leaderboard */}
      <div className="bg-card border border-card-border rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <Trophy className="h-4 w-4 text-yellow-400" />
          <span className="text-sm font-medium text-foreground">Leaderboard</span>
        </div>
        {lbLoading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-8 bg-muted rounded animate-pulse" />
            ))}
          </div>
        ) : leaderboard && leaderboard.length > 0 ? (
          <div className="space-y-2">
            {leaderboard.map((entry) => (
              <div key={entry.rank} className="flex items-center gap-3">
                <span className={`font-mono text-sm font-bold w-6 ${entry.rank === 1 ? "text-yellow-400" : entry.rank === 2 ? "text-zinc-300" : entry.rank === 3 ? "text-amber-600" : "text-muted-foreground"}`}>
                  #{entry.rank}
                </span>
                <span className="text-sm text-foreground flex-1 truncate">{entry.userName}</span>
                <span className="font-mono text-xs text-emerald-400">{entry.totalCO2SavedG.toFixed(0)}g</span>
                <span className="text-xs text-muted-foreground">{entry.entryCount} log{entry.entryCount !== 1 ? "s" : ""}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No entries yet — be the first!</p>
        )}
      </div>

      {/* Past Entries */}
      <div className="bg-card border border-card-border rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <Calendar className="h-4 w-4 text-cyan-400" />
          <span className="text-sm font-medium text-foreground">Recent Entries</span>
        </div>
        {entriesLoading ? (
          <div className="space-y-2">
            {[1, 2].map((i) => (
              <div key={i} className="h-16 bg-muted rounded animate-pulse" />
            ))}
          </div>
        ) : entries && entries.length > 0 ? (
          <div className="space-y-3">
            {entries.slice(0, 5).map((entry) => (
              <div key={entry.id} className="border border-border rounded-lg p-3">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <Users className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs font-medium text-foreground">{entry.userName}</span>
                  </div>
                  <span className="font-mono text-xs text-emerald-400 font-bold">+{entry.totalCO2SavedG.toFixed(0)}g</span>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">{entry.rawText}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No entries yet.</p>
        )}
      </div>
    </div>
  );
}
