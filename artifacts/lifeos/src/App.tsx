import { useState, useRef, useEffect, useCallback } from "react";

type Mode = "idle" | "study" | "rest" | "focus";

interface Message {
  id: number;
  text: string;
  sender: "user" | "ai";
  timestamp: Date;
}

const MODE_CONFIG: Record<Mode, {
  label: string;
  overlay: string;
  bg: string;
  accent: string;
  glow: string;
  response: string;
}> = {
  idle: {
    label: "Standby",
    overlay: "",
    bg: "linear-gradient(160deg, #070b12 0%, #050810 100%)",
    accent: "rgba(34,211,238,1)",
    glow: "0 0 20px rgba(34,211,238,0.8), 0 0 40px rgba(34,211,238,0.4)",
    response: "",
  },
  study: {
    label: "Study Mode",
    overlay: "Focus Environment Enabled",
    bg: "linear-gradient(160deg, #04080f 0%, #060a14 50%, #050912 100%)",
    accent: "rgba(34,211,238,1)",
    glow: "0 0 20px rgba(34,211,238,0.8), 0 0 40px rgba(34,211,238,0.4)",
    response: "✔ Study Mode Activated — Notifications silenced. Focus timer armed. Stay sharp.",
  },
  rest: {
    label: "Rest Mode",
    overlay: "Recovery Mode — Relax",
    bg: "linear-gradient(160deg, #100a06 0%, #140c08 50%, #0f0905 100%)",
    accent: "rgba(251,146,60,1)",
    glow: "0 0 20px rgba(251,146,60,0.8), 0 0 40px rgba(251,146,60,0.4)",
    response: "✔ Rest Mode Activated — Systems easing. Step away. You've earned it.",
  },
  focus: {
    label: "Focus Mode",
    overlay: "Deep Focus Activated",
    bg: "linear-gradient(160deg, #06040f 0%, #080512 50%, #070410 100%)",
    accent: "rgba(167,139,250,1)",
    glow: "0 0 20px rgba(167,139,250,0.8), 0 0 40px rgba(167,139,250,0.4)",
    response: "⚡ Focus Mode Enabled — All distractions neutralized. Deep work initiated.",
  },
};

function getTimestamp(date: Date) {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function useLiveClock() {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

function playTone(mode: Mode) {
  try {
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const freqs: Record<Mode, number[]> = {
      idle: [440],
      study: [528, 660],
      rest: [396, 528],
      focus: [639, 741],
    };

    osc.type = "sine";
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);

    const tones = freqs[mode];
    tones.forEach((freq, i) => {
      setTimeout(() => {
        const o2 = ctx.createOscillator();
        const g2 = ctx.createGain();
        o2.connect(g2);
        g2.connect(ctx.destination);
        o2.type = "sine";
        o2.frequency.setValueAtTime(freq, ctx.currentTime);
        g2.gain.setValueAtTime(0, ctx.currentTime);
        g2.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 0.04);
        g2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
        o2.start(ctx.currentTime);
        o2.stop(ctx.currentTime + 0.6);
      }, i * 120);
    });

    osc.frequency.setValueAtTime(tones[0], ctx.currentTime);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.8);
  } catch {
    // Audio not available
  }
}

function TypingIndicator({ accent }: { accent: string }) {
  return (
    <div className="flex items-center gap-1.5 px-4 py-3">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full animate-bounce"
          style={{
            backgroundColor: accent,
            animationDelay: `${i * 0.15}s`,
            animationDuration: "0.8s",
          }}
        />
      ))}
    </div>
  );
}

const HINDI_COMMANDS: Record<string, Mode> = {
  "पढ़ाई": "study",
  "आराम": "rest",
  "ध्यान": "focus",
};
const MODE_LABELS: Record<string, string> = { study: "Study Mode", rest: "Rest Mode", focus: "Focus Mode" };
const ENGLISH_COMMANDS: Record<string, Mode> = {
  study: "study", "study mode": "study",
  rest: "rest", "rest mode": "rest",
  focus: "focus", "focus mode": "focus",
};

function getAIResponse(input: string): string {
  const lower = input.toLowerCase();
  if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey") || lower.includes("नमस्ते"))
    return "◈ LifeOS online. Awaiting your directive.";
  if (lower.includes("help") || lower.includes("?") || lower.includes("commands"))
    return "◈ Available commands: Study · Rest · Focus. Hindi input supported.";
  if (lower.includes("status") || lower.includes("check") || lower.includes("system"))
    return "◈ All systems nominal. Cognitive load: balanced.";
  if (lower.includes("time") || lower.includes("clock"))
    return `◈ System clock synchronized — ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}.`;
  if (lower.includes("who") || lower.includes("what are you") || lower.includes("name"))
    return "◈ LifeOS — Adaptive cognitive environment. Built for peak performance.";
  if (lower.includes("thank") || lower.includes("thanks") || lower.includes("धन्यवाद"))
    return "◈ Acknowledged. Standing by for next directive.";
  if (lower.includes("good") || lower.includes("great") || lower.includes("nice") || lower.includes("wow"))
    return "◈ Optimizing parameters. Proceed when ready.";
  if (lower.includes("ready") || lower.includes("start") || lower.includes("begin") || lower.includes("go"))
    return "◈ Systems primed. Select a mode to initialize.";
  if (lower.includes("stop") || lower.includes("exit") || lower.includes("quit") || lower.includes("end"))
    return "◈ Directive noted. Sustaining ambient standby.";
  if (lower.includes("what can you do") || lower.includes("capabilities") || lower.includes("what do you do") || lower.includes("what are your") || lower === "help" || lower.includes("features"))
    return "◈ I can control Study, Rest, and Focus modes using voice in multiple languages. More capabilities are being developed.";

  const fallbacks = [
    "◈ Input logged. Command not in active registry.",
    "◈ Signal acquired. No directive match found.",
    "◈ Input received. Expanding command registry.",
    "◈ Directive noted. System evolving.",
    "◈ Command logged. Module update pending.",
  ];
  return fallbacks[Math.floor(Math.random() * fallbacks.length)];
}

function detectVoiceInput(transcript: string): { command: string; displayText: string } {
  const t = transcript.trim();
  const tLower = t.toLowerCase();
  for (const [hindi, cmd] of Object.entries(HINDI_COMMANDS)) {
    if (t.includes(hindi)) return { command: cmd, displayText: `"${t}" → ${MODE_LABELS[cmd]}  ·  Hindi` };
  }
  if (ENGLISH_COMMANDS[tLower]) {
    const cmd = ENGLISH_COMMANDS[tLower];
    return { command: cmd, displayText: `"${t}" → ${MODE_LABELS[cmd]}  ·  English` };
  }
  const isHindi = /[\u0900-\u097F]/.test(t);
  return { command: t, displayText: `"${t}"  ·  ${isHindi ? "Hindi" : "English"}` };
}

export default function App() {
  const [mode, setMode] = useState<Mode>("idle");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<"en-US" | "hi-IN">("en-US");
  const [lastMode, setLastMode] = useState<Mode | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const clock = useLiveClock();
  const cfg = MODE_CONFIG[mode];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    const lines = [
      "◈ Initializing LifeOS...",
      "◈ Voice System Ready.",
      "◈ Awaiting Command...",
    ];
    setMessages([]);
    const base = Date.now();
    const timers = lines.map((text, i) =>
      setTimeout(() => {
        setMessages((prev) => [...prev, { id: base + i, text, sender: "ai" as const, timestamp: new Date() }]);
      }, i * 750)
    );
    return () => { timers.forEach(clearTimeout); setMessages([]); };
  }, []);

  const activateMode = useCallback((newMode: Mode) => {
    if (newMode === mode) return;
    setMode(newMode);
    playTone(newMode);
    setShowOverlay(true);
    setTimeout(() => setShowOverlay(false), 2200);
  }, [mode]);

  function sendMessage(text: string, displayText?: string) {
    const trimmed = text.trim();
    if (!trimmed || isTyping || isAnalyzing) return;

    const userMsg: Message = {
      id: Date.now(),
      text: displayText ?? trimmed,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsAnalyzing(true);

    const lower = trimmed.toLowerCase();
    let detectedMode: Mode = "idle";
    let responseText = "";
    let intentText = "";

    if (lower.includes("tired") || lower.includes("exhausted") || lower.includes("sleepy") || lower.includes("need a break") || lower.includes("need rest")) {
      detectedMode = "rest";
      intentText = "Fatigue detected. Activating Rest Mode.";
    } else if (lower.includes("want to study") || lower.includes("need to study") || lower.includes("time to study") || lower.includes("let me study") || lower.includes("going to study")) {
      detectedMode = "study";
      intentText = "Study intent detected. Activating Study Mode.";
    } else if (lower.includes("need focus") || lower.includes("need to focus") || lower.includes("want to focus") || lower.includes("losing focus") || lower.includes("can't focus") || lower.includes("cannot focus")) {
      detectedMode = "focus";
      intentText = "Focus intent detected. Activating Focus Mode.";
    } else if (lower.includes("study") || lower.includes("start study") || lower.includes("begin study") || trimmed.includes("पढ़ाई")) {
      detectedMode = "study";
    } else if (lower.includes("rest") || lower.includes("relax") || lower.includes("take rest") || trimmed.includes("आराम")) {
      detectedMode = "rest";
    } else if (lower.includes("focus") || lower.includes("deep focus") || trimmed.includes("ध्यान")) {
      detectedMode = "focus";
    }

    if (detectedMode !== "idle") {
      if (detectedMode === mode) {
        responseText = `✔ ${MODE_CONFIG[detectedMode].label} Already Active.`;
      } else if (mode !== "idle") {
        responseText = intentText || `⚡ Switching: ${MODE_CONFIG[mode].label} → ${MODE_CONFIG[detectedMode].label}.`;
        setLastMode(mode);
        activateMode(detectedMode);
      } else {
        responseText = intentText || MODE_CONFIG[detectedMode].response;
        activateMode(detectedMode);
      }
    } else {
      responseText = getAIResponse(trimmed);
    }

    setTimeout(() => {
      setIsAnalyzing(false);
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        setMessages((prev) => [
          ...prev,
          { id: Date.now() + 1, text: responseText, sender: "ai", timestamp: new Date() },
        ]);
      }, 1000);
    }, 800);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") { e.preventDefault(); sendMessage(input); }
  }

  function startListening() {
    interface ISpeechRecognition extends EventTarget {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      start(): void;
      onresult: ((e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null;
      onerror: (() => void) | null;
      onend: (() => void) | null;
    }
    type SpeechRecognitionCtor = new () => ISpeechRecognition;
    const w = window as unknown as { SpeechRecognition?: SpeechRecognitionCtor; webkitSpeechRecognition?: SpeechRecognitionCtor };
    const SpeechRecognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    setIsListening(true);
    recognition.start();
    recognition.onresult = (e) => {
      const heard = e.results[0][0].transcript.trim().toLowerCase();
      setIsListening(false);
      sendMessage(heard);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
  }

  const accentRgb = mode === "rest" ? "251,146,60" : mode === "focus" ? "167,139,250" : "34,211,238";
  const accentColor = cfg.accent;
  const dimChat = mode === "study";
  const warmTint = mode === "rest";
  const focusPulse = mode === "focus";

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-4 font-sans"
      style={{
        background: cfg.bg,
        transition: "background 1.2s ease",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }

        .glow-text { text-shadow: ${cfg.glow}; transition: text-shadow 1s ease; }

        .glass-bubble-ai {
          background: ${warmTint
            ? "linear-gradient(135deg,rgba(30,18,10,0.92),rgba(24,14,8,0.97))"
            : focusPulse
              ? "linear-gradient(135deg,rgba(18,10,30,0.92),rgba(12,8,24,0.97))"
              : "linear-gradient(135deg,rgba(14,26,46,0.92),rgba(10,20,36,0.97))"
          };
          border: 1px solid rgba(${accentRgb},0.2);
          box-shadow: 0 4px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(${accentRgb},0.1);
          backdrop-filter: blur(12px);
          transition: background 1s ease, border-color 1s ease, box-shadow 1s ease;
        }
        .glass-bubble-user {
          background: linear-gradient(135deg,rgba(${accentRgb},0.12),rgba(${accentRgb},0.06));
          border: 1px solid rgba(${accentRgb},0.3);
          box-shadow: 0 4px 24px rgba(0,0,0,0.3), inset 0 1px 0 rgba(${accentRgb},0.15);
          backdrop-filter: blur(12px);
          transition: background 1s ease, border-color 1s ease;
        }
        .container-glass {
          background: ${warmTint
            ? "linear-gradient(160deg,rgba(22,12,6,0.97),rgba(14,8,4,0.99))"
            : focusPulse
              ? "linear-gradient(160deg,rgba(12,8,22,0.97),rgba(8,5,16,0.99))"
              : "linear-gradient(160deg,rgba(10,18,30,0.97),rgba(7,11,18,0.99))"
          };
          border: 1px solid rgba(${accentRgb},0.15);
          box-shadow: 0 0 0 1px rgba(${accentRgb},0.05), 0 25px 60px rgba(0,0,0,0.6), 0 0 80px rgba(${accentRgb},0.04);
          backdrop-filter: blur(20px);
          transition: background 1.2s ease, border-color 1s ease, box-shadow 1s ease;
        }
        .sysbar {
          background: ${warmTint
            ? "linear-gradient(90deg,rgba(22,12,6,0.95),rgba(18,10,4,0.95))"
            : focusPulse
              ? "linear-gradient(90deg,rgba(12,8,22,0.95),rgba(10,5,18,0.95))"
              : "linear-gradient(90deg,rgba(8,14,24,0.95),rgba(6,10,18,0.95))"
          };
          border-bottom: 1px solid rgba(${accentRgb},0.12);
          transition: background 1.2s ease, border-color 1s ease;
        }
        .input-glass {
          background: rgba(${accentRgb},0.04);
          border: 1px solid rgba(${accentRgb},0.2);
          transition: border-color 0.2s ease, box-shadow 0.2s ease, background 1s ease;
          color: rgba(${accentRgb},0.95);
        }
        .input-glass::placeholder { color: rgba(${accentRgb},0.25); }
        .input-glass:focus {
          outline: none;
          border-color: rgba(${accentRgb},0.5);
          box-shadow: 0 0 0 3px rgba(${accentRgb},0.08), 0 0 20px rgba(${accentRgb},0.1);
        }
        .send-btn {
          background: rgba(${accentRgb},0.9);
          transition: all 0.2s ease;
          color: #070b12;
          font-weight: 600;
        }
        .send-btn:hover:not(:disabled) {
          background: rgba(${accentRgb},1);
          box-shadow: 0 0 20px rgba(${accentRgb},0.4), 0 0 40px rgba(${accentRgb},0.15);
          transform: translateY(-1px);
        }
        .send-btn:disabled { opacity: 0.3; cursor: not-allowed; }
        .mic-btn {
          background: rgba(${accentRgb},0.06);
          border: 1px solid rgba(${accentRgb},0.22);
          transition: all 0.2s ease, background 1s ease, border-color 1s ease;
          display: flex; align-items: center; justify-content: center;
        }
        .mic-btn:hover:not(:disabled) {
          background: rgba(${accentRgb},0.14);
          box-shadow: 0 0 14px rgba(${accentRgb},0.25);
        }
        .mic-btn:disabled { cursor: not-allowed; }
        .quick-btn {
          border: 1px solid rgba(${accentRgb},0.25);
          background: rgba(${accentRgb},0.04);
          color: rgba(${accentRgb},0.8);
          transition: all 0.25s ease, background 1s ease, border-color 1s ease, color 1s ease;
          font-family: 'JetBrains Mono', monospace;
        }
        .quick-btn:hover:not(:disabled) {
          background: rgba(${accentRgb},0.1);
          border-color: rgba(${accentRgb},0.5);
          box-shadow: 0 0 16px rgba(${accentRgb},0.2);
          transform: translateY(-1px);
        }
        .quick-btn:disabled { opacity: 0.3; cursor: not-allowed; }
        .quick-btn.active-mode {
          background: rgba(${accentRgb},0.15);
          border-color: rgba(${accentRgb},0.6);
          box-shadow: 0 0 16px rgba(${accentRgb},0.25);
          color: rgba(${accentRgb},1);
        }

        .pulse-dot {
          animation: pulse-dot 2s ease-in-out infinite;
          background-color: ${accentColor};
          box-shadow: 0 0 6px ${accentColor};
          transition: background-color 1s ease, box-shadow 1s ease;
        }
        @keyframes pulse-dot {
          0%,100% { opacity:1; }
          50% { opacity:0.35; }
        }

        @keyframes focusPulse {
          0%,100% { box-shadow: 0 0 0 1px rgba(${accentRgb},0.05), 0 25px 60px rgba(0,0,0,0.6), 0 0 80px rgba(${accentRgb},0.04); }
          50% { box-shadow: 0 0 0 1px rgba(${accentRgb},0.1), 0 25px 60px rgba(0,0,0,0.6), 0 0 120px rgba(${accentRgb},0.15); }
        }
        ${focusPulse ? ".container-glass { animation: focusPulse 2.5s ease-in-out infinite; }" : ""}

        .dim-overlay {
          position: absolute; inset: 0;
          background: rgba(0,0,0,0.18);
          pointer-events: none;
          backdrop-filter: blur(0.5px);
          transition: opacity 0.6s ease;
        }

        .mode-overlay {
          position: fixed; inset: 0;
          display: flex; align-items: center; justify-content: center;
          z-index: 50; pointer-events: none;
        }
        .mode-overlay-badge {
          padding: 14px 36px;
          border-radius: 100px;
          border: 1px solid rgba(${accentRgb},0.4);
          background: rgba(${warmTint ? "22,12,6" : focusPulse ? "12,8,22" : "8,18,32"},0.9);
          box-shadow: 0 0 40px rgba(${accentRgb},0.3), 0 0 80px rgba(${accentRgb},0.1);
          color: rgba(${accentRgb},1);
          font-size: 15px;
          font-weight: 500;
          letter-spacing: 0.08em;
          font-family: 'JetBrains Mono', monospace;
          backdrop-filter: blur(20px);
          animation: overlayIn 0.4s cubic-bezier(0.34,1.56,0.64,1) forwards;
        }
        @keyframes overlayIn {
          from { opacity:0; transform: scale(0.85) translateY(8px); }
          to { opacity:1; transform: scale(1) translateY(0); }
        }
        .overlay-fade-out {
          animation: overlayOut 0.5s ease forwards !important;
        }
        @keyframes overlayOut {
          from { opacity:1; transform: scale(1) translateY(0); }
          to { opacity:0; transform: scale(0.92) translateY(-6px); }
        }

        .message-enter { animation: msgIn 0.35s cubic-bezier(0.34,1.56,0.64,1) forwards; }
        @keyframes msgIn {
          from { opacity:0; transform: translateY(10px) scale(0.97); }
          to { opacity:1; transform: translateY(0) scale(1); }
        }

        .scrollbar-thin::-webkit-scrollbar { width:4px; }
        .scrollbar-thin::-webkit-scrollbar-track { background:transparent; }
        .scrollbar-thin::-webkit-scrollbar-thumb { background:rgba(${accentRgb},0.2); border-radius:2px; }
        .scrollbar-thin::-webkit-scrollbar-thumb:hover { background:rgba(${accentRgb},0.4); }

        .header-glow {
          font-size: 48px;
          font-weight: 600;
          letter-spacing: -0.02em;
          color: ${accentColor};
          text-shadow: ${cfg.glow};
          transition: color 1s ease, text-shadow 1s ease;
        }

        .mode-badge {
          color: rgba(${accentRgb},0.7);
          transition: color 1s ease;
        }
        .accent-text {
          color: rgba(${accentRgb},0.7);
          transition: color 1s ease;
        }
        .accent-text-bright {
          color: rgba(${accentRgb},0.9);
          transition: color 1s ease;
        }
        .border-accent {
          border-color: rgba(${accentRgb},0.1);
          transition: border-color 1s ease;
        }
      `}</style>

      {showOverlay && cfg.overlay && (
        <div className="mode-overlay">
          <div className="mode-overlay-badge">{cfg.overlay}</div>
        </div>
      )}

      <div className="w-full max-w-2xl flex flex-col gap-5">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full pulse-dot" />
            <span className="text-xs tracking-widest uppercase accent-text" style={{ fontFamily: "'JetBrains Mono',monospace", letterSpacing: "0.2em" }}>
              System Active
            </span>
          </div>
          <h1 className="header-glow" style={{ fontFamily: "'Inter',sans-serif" }}>
            LifeOS
          </h1>
          <p className="mt-1.5 text-sm tracking-widest uppercase" style={{ fontFamily: "'JetBrains Mono',monospace", letterSpacing: "0.15em", color: `rgba(${accentRgb},0.35)`, transition: "color 1s ease" }}>
            Control your digital world
          </p>
        </div>

        <div
          className="rounded-2xl container-glass overflow-hidden relative"
          style={{
            boxShadow: `0 0 48px rgba(${accentRgb},0.10), 0 0 1px rgba(${accentRgb},0.2)`,
            transition: "box-shadow 1s ease",
          }}
        >
          <div
            className="sysbar flex items-center justify-between px-5 py-2.5"
          >
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full pulse-dot" />
              <span
                className="text-[11px] font-medium tracking-widest uppercase accent-text-bright"
                style={{ fontFamily: "'JetBrains Mono',monospace", letterSpacing: "0.18em" }}
              >
                {cfg.label}
              </span>
            </div>
            {lastMode && (
              <span
                className="text-[11px] accent-text"
                style={{ fontFamily: "'JetBrains Mono',monospace", opacity: 0.5 }}
              >
                Last: {MODE_CONFIG[lastMode].label}
              </span>
            )}
            <span
              className="text-[11px] accent-text"
              style={{ fontFamily: "'JetBrains Mono',monospace" }}
            >
              {clock.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
            </span>
          </div>

          <div className="relative">
            {dimChat && <div className="dim-overlay" />}
            <div
              className="h-[400px] overflow-y-auto p-5 flex flex-col gap-4 scrollbar-thin"
              style={{ filter: dimChat ? "blur(0px)" : "none", transition: "filter 0.6s ease" }}
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col gap-1 message-enter ${msg.sender === "user" ? "items-end" : "items-start"}`}
                >
                  <div className="flex items-center gap-2 px-1">
                    {msg.sender === "ai" && (
                      <span className="text-[10px] font-medium tracking-wider uppercase accent-text-bright" style={{ fontFamily: "'JetBrains Mono',monospace" }}>
                        LIFEOS
                      </span>
                    )}
                    <span className="text-[10px]" style={{ color: `rgba(${accentRgb},0.25)`, fontFamily: "'JetBrains Mono',monospace", transition: "color 1s ease" }}>
                      {getTimestamp(msg.timestamp)}
                    </span>
                    {msg.sender === "user" && (
                      <span className="text-[10px] font-medium tracking-wider uppercase accent-text-bright" style={{ fontFamily: "'JetBrains Mono',monospace" }}>
                        YOU
                      </span>
                    )}
                  </div>
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.sender === "ai" ? "glass-bubble-ai rounded-tl-sm" : "glass-bubble-user rounded-tr-sm"
                    }`}
                    style={{ color: `rgba(${accentRgb},0.88)`, transition: "color 1s ease" }}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {isAnalyzing && (
                <div className="flex flex-col items-start gap-1 message-enter">
                  <span className="text-[10px] font-medium tracking-wider uppercase accent-text-bright px-1" style={{ fontFamily: "'JetBrains Mono',monospace" }}>
                    LIFEOS
                  </span>
                  <div className="glass-bubble-ai rounded-2xl rounded-tl-sm px-4 py-3 text-xs flex items-center gap-2" style={{ color: accentColor, fontFamily: "'JetBrains Mono',monospace", opacity: 0.8 }}>
                    <span className="w-1.5 h-1.5 rounded-full animate-ping inline-block" style={{ backgroundColor: accentColor }} />
                    Analyzing...
                  </div>
                </div>
              )}

              {isTyping && (
                <div className="flex flex-col items-start gap-1 message-enter">
                  <span className="text-[10px] font-medium tracking-wider uppercase accent-text-bright px-1" style={{ fontFamily: "'JetBrains Mono',monospace" }}>
                    LIFEOS
                  </span>
                  <div className="glass-bubble-ai rounded-2xl rounded-tl-sm">
                    <TypingIndicator accent={accentColor} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          <div className="border-t border-accent p-4 flex flex-col gap-3">
            <div className="flex gap-2">
              {(["study", "rest", "focus"] as Mode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => {
                    activateMode(m);
                    sendMessage(m);
                  }}
                  disabled={isTyping}
                  className={`quick-btn flex-1 rounded-lg py-2 text-xs font-medium ${mode === m ? "active-mode" : ""}`}
                >
                  {m === "study" ? "Study Mode" : m === "rest" ? "Rest Mode" : "Focus Mode"}
                </button>
              ))}
            </div>

            {isListening && (
              <div className="flex items-center gap-2 px-1" style={{ animation: "msgIn 0.3s ease forwards" }}>
                <span className="w-1.5 h-1.5 rounded-full animate-ping" style={{ backgroundColor: accentColor }} />
                <span className="text-xs tracking-widest" style={{ color: accentColor, fontFamily: "'JetBrains Mono',monospace", opacity: 0.8 }}>
                  Listening...
                </span>
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => setSelectedLanguage((l) => l === "en-US" ? "hi-IN" : "en-US")}
                title="Toggle language"
                className="rounded-xl px-3 py-2.5 text-xs font-semibold tracking-widest"
                style={{
                  background: `rgba(${accentRgb},0.08)`,
                  border: `1px solid rgba(${accentRgb},0.25)`,
                  color: accentColor,
                  letterSpacing: "0.08em",
                  minWidth: "62px",
                }}
              >
                {selectedLanguage === "en-US" ? "EN" : "HI"}
              </button>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Enter directive..."
                disabled={isTyping || isListening}
                className="flex-1 rounded-xl px-4 py-2.5 text-sm input-glass disabled:opacity-40"
                style={{ fontFamily: "'Inter',sans-serif" }}
              />
              <button
                onClick={() => {
                  const w = window as unknown as { SpeechRecognition?: new () => { lang: string; start(): void; onresult: ((e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null; onerror: (() => void) | null; onend: (() => void) | null }; webkitSpeechRecognition?: new () => { lang: string; start(): void; onresult: ((e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null; onerror: (() => void) | null; onend: (() => void) | null } };
                  const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
                  if (!SR) {
                    setMessages((prev) => [...prev, { id: Date.now(), text: "◈ Voice recognition not supported in this browser.", sender: "ai" as const, timestamp: new Date() }]);
                    return;
                  }
                  const r = new SR();
                  r.lang = selectedLanguage;
                  setIsListening(true);
                  r.onresult = (e) => {
                    setIsListening(false);
                    const transcript = e.results[0][0].transcript.trim();
                    const text = transcript.toLowerCase();
                    if (text.includes("study") || transcript.includes("पढ़ाई")) {
                      sendMessage("study", `You: ${transcript}`);
                    } else if (text.includes("rest") || text.includes("relax") || transcript.includes("आराम")) {
                      sendMessage("rest", `You: ${transcript}`);
                    } else if (text.includes("focus") || transcript.includes("ध्यान")) {
                      sendMessage("focus", `You: ${transcript}`);
                    } else {
                      sendMessage(transcript, `You: ${transcript}`);
                    }
                  };
                  r.onerror = () => { setIsListening(false); };
                  r.onend = () => setIsListening(false);
                  r.start();
                }}
                disabled={isTyping || isListening}
                title="Voice input"
                className="mic-btn rounded-xl px-3.5 py-2.5 text-sm"
                style={{
                  color: accentColor,
                  ...(isListening ? { boxShadow: `0 0 16px rgba(${accentRgb},0.6), 0 0 32px rgba(${accentRgb},0.25)`, borderColor: `rgba(${accentRgb},0.6)`, background: `rgba(${accentRgb},0.15)` } : {}),
                }}
              >
                {isListening ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <circle cx="6" cy="12" r="3"><animate attributeName="r" values="3;5;3" dur="0.8s" repeatCount="indefinite"/></circle>
                    <circle cx="12" cy="12" r="3"><animate attributeName="r" values="3;5;3" dur="0.8s" begin="0.2s" repeatCount="indefinite"/></circle>
                    <circle cx="18" cy="12" r="3"><animate attributeName="r" values="3;5;3" dur="0.8s" begin="0.4s" repeatCount="indefinite"/></circle>
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="9" y="2" width="6" height="11" rx="3"/>
                    <path d="M5 10a7 7 0 0 0 14 0"/>
                    <line x1="12" y1="19" x2="12" y2="22"/>
                    <line x1="8" y1="22" x2="16" y2="22"/>
                  </svg>
                )}
              </button>
              <button
                onClick={() => sendMessage(input)}
                disabled={isTyping || !input.trim()}
                className="send-btn rounded-xl px-5 py-2.5 text-sm"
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
