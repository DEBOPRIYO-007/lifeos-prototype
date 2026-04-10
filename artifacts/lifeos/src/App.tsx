import { useState, useRef, useEffect } from "react";

interface Message {
  id: number;
  text: string;
  sender: "user" | "ai";
  timestamp: Date;
}

type Command = "study" | "rest" | "focus";

const RESPONSES: Record<Command | "unknown", string> = {
  study: "✔ Study Mode Activated — Notifications silenced. Focus timer armed. Stay sharp.",
  rest: "✔ Rest Mode Activated — Systems easing. Step away. You've earned it.",
  focus: "⚡ Focus Mode Enabled — All distractions neutralized. Deep work initiated.",
  unknown: "⚠ Unrecognized command. Use the quick-action interface or type a known directive.",
};

function getTimestamp(date: Date) {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-4 py-3">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce"
          style={{ animationDelay: `${i * 0.15}s`, animationDuration: "0.8s" }}
        />
      ))}
    </div>
  );
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      text: "LifeOS v2.0 online. All systems operational. How can I assist you?",
      sender: "ai",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const userMsg: Message = {
      id: Date.now(),
      text: trimmed,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    const lower = trimmed.toLowerCase();
    const responseKey: Command | "unknown" =
      lower === "study" || lower === "study mode"
        ? "study"
        : lower === "rest" || lower === "rest mode"
          ? "rest"
          : lower === "focus" || lower === "focus mode"
            ? "focus"
            : "unknown";

    setTimeout(() => {
      setIsTyping(false);
      const aiMsg: Message = {
        id: Date.now() + 1,
        text: RESPONSES[responseKey],
        sender: "ai",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    }, 1200);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") {
      e.preventDefault();
      sendMessage(input);
    }
  }

  return (
    <div className="min-h-screen bg-[#070b12] flex flex-col items-center justify-center p-4 font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

        * { box-sizing: border-box; }

        .glow-text {
          text-shadow: 0 0 20px rgba(34,211,238,0.8), 0 0 40px rgba(34,211,238,0.4);
        }
        .glow-border {
          box-shadow: 0 0 0 1px rgba(34,211,238,0.3), 0 0 20px rgba(34,211,238,0.08), inset 0 0 20px rgba(34,211,238,0.02);
        }
        .glow-badge {
          box-shadow: 0 0 8px rgba(34,211,238,0.6), 0 0 20px rgba(34,211,238,0.3);
        }
        .glow-button {
          box-shadow: 0 0 12px rgba(34,211,238,0.25);
          transition: all 0.2s ease;
        }
        .glow-button:hover {
          box-shadow: 0 0 20px rgba(34,211,238,0.5), 0 0 40px rgba(34,211,238,0.2);
          transform: translateY(-1px);
        }
        .glow-button:active {
          transform: translateY(0px);
        }
        .glass-bubble-ai {
          background: linear-gradient(135deg, rgba(14,26,46,0.9) 0%, rgba(10,20,36,0.95) 100%);
          border: 1px solid rgba(34,211,238,0.2);
          box-shadow: 0 4px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(34,211,238,0.1);
          backdrop-filter: blur(12px);
        }
        .glass-bubble-user {
          background: linear-gradient(135deg, rgba(34,211,238,0.12) 0%, rgba(56,189,248,0.08) 100%);
          border: 1px solid rgba(34,211,238,0.3);
          box-shadow: 0 4px 24px rgba(0,0,0,0.3), inset 0 1px 0 rgba(34,211,238,0.15);
          backdrop-filter: blur(12px);
        }
        .container-glass {
          background: linear-gradient(160deg, rgba(10,18,30,0.97) 0%, rgba(7,11,18,0.99) 100%);
          border: 1px solid rgba(34,211,238,0.15);
          box-shadow: 0 0 0 1px rgba(34,211,238,0.05), 0 25px 60px rgba(0,0,0,0.6), 0 0 80px rgba(34,211,238,0.04);
          backdrop-filter: blur(20px);
        }
        .input-glass {
          background: rgba(10,20,36,0.8);
          border: 1px solid rgba(34,211,238,0.2);
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .input-glass:focus {
          outline: none;
          border-color: rgba(34,211,238,0.5);
          box-shadow: 0 0 0 3px rgba(34,211,238,0.08), 0 0 20px rgba(34,211,238,0.1);
        }
        .send-btn {
          background: linear-gradient(135deg, rgba(34,211,238,0.9) 0%, rgba(56,189,248,0.9) 100%);
          transition: all 0.2s ease;
        }
        .send-btn:hover {
          background: linear-gradient(135deg, rgba(34,211,238,1) 0%, rgba(56,189,248,1) 100%);
          box-shadow: 0 0 20px rgba(34,211,238,0.4), 0 0 40px rgba(34,211,238,0.15);
          transform: translateY(-1px);
        }
        .send-btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }
        .pulse-dot {
          animation: pulse-dot 2s ease-in-out infinite;
        }
        @keyframes pulse-dot {
          0%, 100% { opacity: 1; box-shadow: 0 0 6px rgba(34,211,238,0.8); }
          50% { opacity: 0.4; box-shadow: 0 0 2px rgba(34,211,238,0.3); }
        }
        .scan-line {
          background: linear-gradient(90deg, transparent 0%, rgba(34,211,238,0.06) 50%, transparent 100%);
          animation: scan 4s ease-in-out infinite;
        }
        @keyframes scan {
          0% { transform: translateY(-100%); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(2000%); opacity: 0; }
        }
        .message-enter {
          animation: messageIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        @keyframes messageIn {
          from { opacity: 0; transform: translateY(12px) scale(0.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .header-enter {
          animation: fadeDown 0.6s ease forwards;
        }
        @keyframes fadeDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .scrollbar-thin::-webkit-scrollbar { width: 4px; }
        .scrollbar-thin::-webkit-scrollbar-track { background: transparent; }
        .scrollbar-thin::-webkit-scrollbar-thumb { background: rgba(34,211,238,0.2); border-radius: 2px; }
        .scrollbar-thin::-webkit-scrollbar-thumb:hover { background: rgba(34,211,238,0.4); }
      `}</style>

      <div className="w-full max-w-2xl flex flex-col gap-5 header-enter">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-1">
            <span
              className="w-2 h-2 rounded-full bg-cyan-400 pulse-dot glow-badge"
            />
            <span className="text-xs tracking-widest uppercase text-cyan-400 font-medium" style={{ fontFamily: "'JetBrains Mono', monospace", letterSpacing: "0.2em" }}>
              System Active
            </span>
          </div>
          <h1
            className="text-5xl font-semibold tracking-tight text-cyan-400 glow-text"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            LifeOS
          </h1>
          <p className="mt-1.5 text-sm text-cyan-400/50 tracking-widest uppercase" style={{ fontFamily: "'JetBrains Mono', monospace", letterSpacing: "0.15em" }}>
            Control your digital world
          </p>
        </div>

        <div className="rounded-2xl container-glass overflow-hidden relative">
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="scan-line absolute w-full h-8" />
          </div>

          <div
            className="h-[420px] overflow-y-auto p-5 flex flex-col gap-4 scrollbar-thin"
          >
            {messages.map((msg, idx) => (
              <div
                key={msg.id}
                className={`flex flex-col gap-1 message-enter ${msg.sender === "user" ? "items-end" : "items-start"}`}
                style={{ animationDelay: `${idx === 0 ? 0 : 0}ms` }}
              >
                <div className="flex items-center gap-2 px-1">
                  {msg.sender === "ai" && (
                    <span className="text-[10px] text-cyan-400/60 font-medium tracking-wider uppercase" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                      LIFEOS
                    </span>
                  )}
                  <span className="text-[10px] text-white/25" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                    {getTimestamp(msg.timestamp)}
                  </span>
                  {msg.sender === "user" && (
                    <span className="text-[10px] text-cyan-400/60 font-medium tracking-wider uppercase" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                      YOU
                    </span>
                  )}
                </div>
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.sender === "ai"
                      ? "glass-bubble-ai text-cyan-100/90 rounded-tl-sm"
                      : "glass-bubble-user text-cyan-100 rounded-tr-sm"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex flex-col items-start gap-1 message-enter">
                <span className="text-[10px] text-cyan-400/60 font-medium tracking-wider uppercase px-1" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                  LIFEOS
                </span>
                <div className="glass-bubble-ai rounded-2xl rounded-tl-sm">
                  <TypingIndicator />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="border-t border-cyan-400/10 p-4 flex flex-col gap-3">
            <div className="flex gap-2">
              {(["Study Mode", "Rest Mode", "Focus Mode"] as const).map((label) => (
                <button
                  key={label}
                  onClick={() => sendMessage(label.toLowerCase().replace(" mode", ""))}
                  disabled={isTyping}
                  className="flex-1 rounded-lg py-2 text-xs font-medium text-cyan-400 border border-cyan-400/25 glow-button disabled:opacity-30 disabled:cursor-not-allowed"
                  style={{ background: "rgba(34,211,238,0.04)", fontFamily: "'JetBrains Mono', monospace" }}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Enter directive..."
                disabled={isTyping}
                className="flex-1 rounded-xl px-4 py-2.5 text-sm text-cyan-100 placeholder:text-cyan-400/25 input-glass disabled:opacity-40"
                style={{ fontFamily: "'Inter', sans-serif" }}
              />
              <button
                onClick={() => sendMessage(input)}
                disabled={isTyping || !input.trim()}
                className="send-btn rounded-xl px-5 py-2.5 text-sm font-semibold text-[#070b12]"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
