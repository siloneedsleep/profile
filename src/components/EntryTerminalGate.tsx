import { useCallback, useEffect, useRef, useState } from "react";
import { profileConfig, type BootLine } from "../config/profile";

interface EntryTerminalGateProps {
  onEnter: () => void;
}

interface LineSchedule {
  index: number;
  startMs: number;
  typeMs: number;
}

// Fast, crisp sequential boot sequence (~1.2s total)
const LINE_SCHEDULE: LineSchedule[] = [
  { index: 0, startMs: 40, typeMs: 180 }, // $ connecting...
  { index: 1, startMs: 280, typeMs: 0 }, // resolving silo.name.vn/silo ...
  { index: 2, startMs: 430, typeMs: 0 }, // ✓ handshake ok
  { index: 3, startMs: 560, typeMs: 0 }, // ✓ profile found
  { index: 4, startMs: 690, typeMs: 0 }, // ✓ assets loaded
  { index: 5, startMs: 800, typeMs: 200 }, // $ cat welcome.txt
  { index: 6, startMs: 1050, typeMs: 130 }, // hi, i'm silo.
];

const PROMPT_READY_MS = 1220;

function renderPrefix(line: BootLine) {
  if (line.type === "cmd") {
    return <span className="mr-2 select-none text-zinc-500">$</span>;
  }
  if (line.type === "ok") {
    return <span className="mr-2 select-none text-[#22c55e]">✓</span>;
  }
  return null;
}

function getLineColorClass(line: BootLine): string {
  switch (line.type) {
    case "cmd":
      return "text-zinc-300";
    case "muted":
      return "text-zinc-500";
    case "ok":
      return "text-zinc-300";
    case "welcome":
      return "font-medium text-white";
  }
}

export function EntryTerminalGate({ onEnter }: EntryTerminalGateProps) {
  const [exiting, setExiting] = useState(false);
  const [unmounted, setUnmounted] = useState(false);
  const [promptReady, setPromptReady] = useState(false);
  const [visibleLines, setVisibleLines] = useState<string[]>(() =>
    profileConfig.bootLines.map(() => ""),
  );
  const triggeredRef = useRef(false);

  const handleEnter = useCallback(() => {
    if (triggeredRef.current) return;
    triggeredRef.current = true;
    setExiting(true);
    onEnter();
    window.setTimeout(() => {
      setUnmounted(true);
    }, 520);
  }, [onEnter]);

  // Boot typewriter timeline
  useEffect(() => {
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const next = profileConfig.bootLines.map((line, i) => {
        const sched = LINE_SCHEDULE[i];
        if (!sched || elapsed < sched.startMs) return "";
        if (sched.typeMs <= 0) return line.text;
        const progress = Math.min(1, (elapsed - sched.startMs) / sched.typeMs);
        const chars = Math.max(1, Math.round(progress * line.text.length));
        return line.text.slice(0, chars);
      });

      setVisibleLines((prev) => {
        for (let i = 0; i < next.length; i++) {
          if (prev[i] !== next[i]) return next;
        }
        return prev;
      });

      if (elapsed >= PROMPT_READY_MS) {
        setPromptReady(true);
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Any non-modifier key opens the gate
  useEffect(() => {
    if (exiting) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "Shift" ||
        e.key === "Control" ||
        e.key === "Alt" ||
        e.key === "Meta" ||
        e.key === "CapsLock"
      ) {
        return;
      }
      e.preventDefault();
      handleEnter();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [exiting, handleEnter]);

  if (unmounted) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Enter Silo's profile"
      onClick={handleEnter}
      className={`fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-[#050507] px-4 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        exiting ? "pointer-events-none scale-[0.97] opacity-0 blur-[3px]" : "opacity-100"
      }`}
    >
      {/* Subtle deep-blue radial ambient behind terminal */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(30, 64, 175, 0.12), transparent 52%)",
        }}
      />

      <div className="relative w-full max-w-[440px] overflow-hidden rounded-xl border border-white/[0.09] border-t-white/[0.15] bg-[#0a0b10]/95 shadow-[0_28px_90px_rgba(0,0,0,0.82)] backdrop-blur-md">
        {/* Window header bar */}
        <div className="flex items-center border-b border-white/[0.07] bg-white/[0.02] px-4 py-2.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-700/80 transition-colors" />
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-700/60" />
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-700/45" />
          </div>
          <span className="mx-auto truncate pr-7 font-mono text-[11px] tracking-tight text-zinc-400">
            {profileConfig.terminalTitle}
          </span>
        </div>

        {/* Boot sequence body */}
        <div className="space-y-1.5 px-5 py-5 font-mono text-[13px] leading-relaxed sm:text-[13.5px]">
          {profileConfig.bootLines.map((line, index) => {
            const text = visibleLines[index];
            const isShown = text.length > 0;
            const isWelcome = line.type === "welcome";
            return (
              <div
                key={line.text}
                className={`min-h-[1.4em] transition-opacity duration-150 ${
                  isShown ? "opacity-100" : "opacity-0"
                } ${isWelcome ? "pt-1.5 text-[15px]" : ""} ${getLineColorClass(line)}`}
              >
                {renderPrefix(line)}
                <span>{text}</span>
                {isWelcome && promptReady ? (
                  <span
                    className="terminal-cursor ml-1 inline-block h-[1.05em] w-[7px] translate-y-[2px] bg-blue-300/90"
                    aria-hidden="true"
                  />
                ) : null}
              </div>
            );
          })}

          {/* Enter prompt */}
          <div
            className={`pt-4 text-center text-[11.5px] tracking-tight text-zinc-500 transition-opacity duration-300 ${
              promptReady ? "opacity-100" : "opacity-0"
            }`}
          >
            <span className="prompt-pulse">
              [ click anywhere or press any key to enter ]
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
