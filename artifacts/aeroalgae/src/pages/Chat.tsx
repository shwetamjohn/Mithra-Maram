import { useState, useRef, useEffect } from "react";
import {
  useSendChatMessage,
  useGetChatHistory,
  getGetChatHistoryQueryKey,
} from "@workspace/api-client-react";
import { useReactorSimulation } from "@/hooks/useReactorSimulation";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send } from "lucide-react";

const WELCOME_MESSAGE = `MITHRA MARAM ALGAE WHISPERER — Senior Bioprocess Engineering Consultant

I have direct access to your reactor's live telemetry. I specialise in Spirulina cultivation, photobioreactor dynamics, and biological carbon sequestration.

Enquire about: reactor health, pH buffer chemistry, CO₂ fixation kinetics, harvest timing, nutrient management, or commercial scaling strategy.`;

const SUGGESTED = [
  "Is my reactor healthy?",
  "What is my CO₂ capture rate?",
  "When should I harvest?",
  "Explain the pH buffer dynamics",
];

export default function Chat() {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const sim = useReactorSimulation();

  const { data: history, isLoading } = useGetChatHistory({
    query: { queryKey: getGetChatHistoryQueryKey(), refetchOnWindowFocus: false },
  });

  const sendMessage = useSendChatMessage();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, sendMessage.isPending]);

  function handleSend() {
    if (!input.trim() || sendMessage.isPending) return;
    const msg = input.trim();
    setInput("");
    sendMessage.mutate(
      {
        data: {
          message: msg,
          reactorContext: {
            biomassGl: sim.biomassGl,
            pH: sim.pH,
            cumulativeCO2Mg: sim.cumulativeCO2Mg,
            ledBrightness: sim.ledBrightness,
            pumpFlowRate: sim.pumpFlowRate,
            elapsedSeconds: sim.elapsedSeconds,
          },
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetChatHistoryQueryKey() });
        },
      }
    );
  }

  const messages = history ?? [];

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] max-w-3xl">
      {/* Header */}
      <div className="px-5 py-3 border-b border-slate-200 bg-white flex items-center justify-between flex-shrink-0">
        <div>
          <p className="text-[10px] tracking-[0.18em] uppercase text-muted-foreground font-medium">Mithra Maram</p>
          <h1 className="text-sm font-semibold text-foreground">Algae Whisperer — Bioprocess Consultation</h1>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-muted-foreground font-mono">pH {sim.pH.toFixed(2)}</p>
          <p className="text-[10px] text-muted-foreground font-mono">{sim.biomassGl.toFixed(3)} g/L</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto bg-background p-4 space-y-3">
        {/* Welcome */}
        <div className="border border-slate-200 bg-white">
          <div className="px-3 py-1.5 bg-[#0f2c59] flex items-center gap-2">
            <div className="h-1.5 w-1.5 rounded-full bg-green-400" />
            <span className="text-[9px] tracking-[0.18em] uppercase text-blue-200 font-medium">System Message</span>
          </div>
          <div className="px-4 py-3">
            <pre className="text-[11px] text-muted-foreground leading-relaxed whitespace-pre-wrap font-sans">{WELCOME_MESSAGE}</pre>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-2">
            {[1, 2].map((i) => <div key={i} className="h-12 bg-slate-100 animate-pulse" />)}
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`border border-slate-200 bg-white ${msg.role === "user" ? "ml-8" : "mr-8"}`}
            >
              <div className={`px-3 py-1.5 flex items-center gap-2 border-b border-slate-100 ${msg.role === "user" ? "bg-slate-50" : "bg-[#f0f4f0]"}`}>
                <span className="text-[9px] tracking-[0.18em] uppercase text-muted-foreground font-medium">
                  {msg.role === "user" ? "Operator Query" : "Algae Whisperer"}
                </span>
              </div>
              <div className="px-4 py-3">
                <p className="text-xs text-foreground leading-relaxed">{msg.message}</p>
              </div>
            </div>
          ))
        )}

        {/* Typing indicator */}
        {sendMessage.isPending && (
          <div className="border border-slate-200 bg-white mr-8">
            <div className="px-3 py-1.5 border-b border-slate-100 bg-[#f0f4f0]">
              <span className="text-[9px] tracking-[0.18em] uppercase text-muted-foreground font-medium">Algae Whisperer</span>
            </div>
            <div className="px-4 py-3 flex gap-1 items-center">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-pulse"
                  style={{ animationDelay: `${i * 150}ms` }}
                />
              ))}
              <span className="text-[10px] text-muted-foreground ml-2">Processing query...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested queries */}
      {messages.length === 0 && !isLoading && (
        <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 flex gap-2 overflow-x-auto no-scrollbar flex-shrink-0">
          {SUGGESTED.map((q) => (
            <button
              key={q}
              onClick={() => setInput(q)}
              className="text-[10px] tracking-wide text-muted-foreground border border-slate-300 px-3 py-1.5 whitespace-nowrap hover:bg-white hover:border-primary hover:text-primary transition-colors flex-shrink-0"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t border-slate-200 bg-white flex-shrink-0">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
            placeholder="Submit query to Algae Whisperer..."
            className="flex-1 text-sm rounded-none border-slate-300"
            disabled={sendMessage.isPending}
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim() || sendMessage.isPending}
            className="rounded-none bg-[#0f2c59] hover:bg-[#1a3a6e] text-white px-3"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
