import { useState, useRef, useEffect } from "react";
import { Send, Bot, User } from "lucide-react";
import { generateWhispererReply } from "@/lib/whisperer";
import type { useReactorSimulation } from "@/hooks/useReactorSimulation";

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  text: string;
}

const SUGGESTED = [
  "Is my reactor healthy?",
  "What is in Zarrouk's medium?",
  "What sensor is planned next?",
  "When should I harvest?",
  "Explain the pH buffer dynamics",
];

const INITIAL_MESSAGE: ChatMessage = {
  id: 0,
  role: "assistant",
  text:
    "MithraMaram Algae Whisperer — I read your live simulated tank telemetry and answer questions " +
    "about Spirulina biology, Zarrouk's medium, pH buffering, harvest timing, and our MH-Z19B CO₂ sensor roadmap.",
};

interface ChatProps {
  sim: ReturnType<typeof useReactorSimulation>;
}

export default function Chat({ sim }: ChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function sendQuery(raw: string) {
    const query = raw.trim();
    if (!query) return;
    const reply = generateWhispererReply(query, {
      biomassGl: sim.biomassGl,
      pH: sim.pH,
      cumulativeCO2Mg: sim.cumulativeCO2Mg,
      ledBrightness: sim.ledBrightness,
      pumpFlowRate: sim.pumpFlowRate,
      elapsedSeconds: sim.elapsedSeconds,
    });
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), role: "user", text: query },
      { id: Date.now() + 1, role: "assistant", text: reply },
    ]);
    setInput("");
  }

  return (
    <div className="max-w-4xl flex flex-col h-[calc(100vh-8.5rem)] min-h-[480px] pb-4">
      <div className="border-b border-[#d6e0d8] pb-3 mb-4 flex items-end justify-between gap-4 flex-shrink-0">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4f8364]">
            Live Telemetry Companion
          </p>
          <h1 className="font-serif-display text-3xl text-[#163b22]">Algae Whisperer</h1>
        </div>
        <div className="text-right font-mono-tech text-xs text-[#526358]">
          <div>{sim.biomassGl.toFixed(4)} g/L</div>
          <div>pH {sim.pH.toFixed(2)}</div>
        </div>
      </div>

      <div className="card-surface flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#f6f8f5]">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-2.5 ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {m.role === "assistant" && (
                <div className="w-7 h-7 rounded-full bg-[#163b22] text-white flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}
              <div
                className={`max-w-[82%] rounded-xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                  m.role === "user"
                    ? "bg-[#163b22] text-white"
                    : "bg-white border border-[#d6e0d8] text-[#17231b]"
                }`}
              >
                {m.text}
              </div>
              {m.role === "user" && (
                <div className="w-7 h-7 rounded-full bg-[#e7f0ea] text-[#163b22] flex items-center justify-center flex-shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <div className="px-3 py-2 bg-white border-t border-[#e5ece7] flex gap-2 overflow-x-auto no-scrollbar">
          {SUGGESTED.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendQuery(q)}
              className="rounded-full border border-[#c6d4c9] px-3 py-1 text-[11px] text-[#163b22] whitespace-nowrap hover:bg-[#e7f0ea] transition-colors flex-shrink-0"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuery(input);
          }}
          className="p-3 border-t border-[#d6e0d8] bg-white flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your tank, pH, Zarrouk's medium, or sensor plan..."
            className="flex-1 rounded-lg border border-[#c6d4c9] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#29663d]"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="rounded-lg bg-[#163b22] text-white px-4 py-2 disabled:opacity-40 hover:bg-[#1f4f2f] transition-colors flex items-center gap-1.5 text-sm font-medium"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
