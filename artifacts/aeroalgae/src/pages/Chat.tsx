import { useState, useRef, useEffect } from "react";
import {
  useSendChatMessage,
  useGetChatHistory,
  getGetChatHistoryQueryKey,
} from "@workspace/api-client-react";
import { useReactorSimulation } from "@/hooks/useReactorSimulation";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, Cpu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const WELCOME_MESSAGE = `Greetings, human. I'm the Algae Whisperer — a Senior Bioprocess Engineer with deep expertise in photobioreactor dynamics, Spirulina cultivation, and the fascinating biochemistry of cyanobacteria. I have real-time access to your reactor's telemetry.

Ask me anything: reactor health, pH dynamics, CO2 fixation chemistry, harvest timing, nutrient management — I've seen it all. What would you like to know about your bioreactor today?`;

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
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-2xl mx-auto">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border flex items-center gap-3">
        <div className="h-8 w-8 rounded-full bg-emerald-950 border border-emerald-500/30 flex items-center justify-center">
          <Bot className="h-4 w-4 text-emerald-400" />
        </div>
        <div>
          <h1 className="text-sm font-bold text-foreground">Algae Whisperer</h1>
          <p className="text-xs text-muted-foreground">Senior Bioprocess Engineer · Reactor context: pH {sim.pH.toFixed(2)} · {sim.biomassGl.toFixed(3)} g/L</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <Cpu className="h-3 w-3 text-emerald-400" />
          <span className="text-xs text-emerald-400">Context-Aware</span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Welcome */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex gap-3"
        >
          <div className="h-7 w-7 rounded-full bg-emerald-950 border border-emerald-500/30 flex-shrink-0 flex items-center justify-center mt-0.5">
            <Bot className="h-3.5 w-3.5 text-emerald-400" />
          </div>
          <div className="bg-card border border-emerald-500/10 rounded-2xl rounded-tl-sm px-4 py-3 max-w-[85%]">
            <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">{WELCOME_MESSAGE}</p>
          </div>
        </motion.div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-12 bg-muted rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
            >
              <div className={`h-7 w-7 rounded-full flex-shrink-0 flex items-center justify-center mt-0.5 ${msg.role === "user" ? "bg-cyan-950 border border-cyan-500/30" : "bg-emerald-950 border border-emerald-500/30"}`}>
                {msg.role === "user"
                  ? <User className="h-3.5 w-3.5 text-cyan-400" />
                  : <Bot className="h-3.5 w-3.5 text-emerald-400" />
                }
              </div>
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${msg.role === "user" ? "bg-cyan-950/50 border border-cyan-500/20 rounded-tr-sm" : "bg-card border border-emerald-500/10 rounded-tl-sm"}`}>
                <p className="text-sm text-foreground leading-relaxed">{msg.message}</p>
              </div>
            </motion.div>
          ))
        )}

        {/* Typing indicator */}
        <AnimatePresence>
          {sendMessage.isPending && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex gap-3"
            >
              <div className="h-7 w-7 rounded-full bg-emerald-950 border border-emerald-500/30 flex-shrink-0 flex items-center justify-center">
                <Bot className="h-3.5 w-3.5 text-emerald-400" />
              </div>
              <div className="bg-card border border-emerald-500/10 rounded-2xl rounded-tl-sm px-4 py-3">
                <div className="flex gap-1 items-center h-4">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      className="h-1.5 w-1.5 rounded-full bg-emerald-400"
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1, delay: i * 0.2, repeat: Infinity }}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested questions */}
      {messages.length === 0 && !isLoading && (
        <div className="px-4 py-2 flex gap-2 overflow-x-auto no-scrollbar">
          {["Is my reactor healthy?", "What's my CO2 capture rate?", "When should I harvest?", "Explain the pH dynamics"].map((q) => (
            <button
              key={q}
              onClick={() => setInput(q)}
              className="text-xs text-muted-foreground border border-border rounded-full px-3 py-1.5 whitespace-nowrap hover:border-emerald-500/30 hover:text-emerald-400 transition-colors flex-shrink-0"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t border-border">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
            placeholder="Ask about your reactor..."
            className="flex-1 text-sm"
            disabled={sendMessage.isPending}
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim() || sendMessage.isPending}
            size="icon"
            className="bg-emerald-600 hover:bg-emerald-500 text-black"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
