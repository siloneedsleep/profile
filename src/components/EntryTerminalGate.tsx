import { useCallback, useEffect, useRef, useState } from "react";
import { profileConfig, type BootLine } from "../config/profile";
import { EntryAsciiCanvas } from "./EntryAsciiCanvas";

interface EntryTerminalGateProps {
  onEnter: () => void;
}

// Fast, crisp staggered reveal matching ~1.2s total boot cadence
const LINE_DELAYS_MS = [120, 260, 420, 560, 700, 860, 1040];
const PROMPT_DELAY_MS = 1220;

function renderLine(line: BootLine) {
  switch (line.type) {
    case "cmd":
      return (
        <>
          <span className="mr-1.5 font-normal text-[#22c55e]">$</span>
          <span className="text-zinc-200">{line.text}</span>
        </>
      );
    case "muted":
      return <span className="text-slate-400/75">{line.text}</span>;
    case "ok":
      return (
        <span className="text-[#22c55e]">
          <span className="mr-1.5">✓</span>
          {line.text}
        </span>
      );
    case "welcome":
      return (
        <span
          className="block pt-1 text-[26px] italic leading-[1.25] tracking-[-0.01em] text-[#e0f2fe]"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          {line.text}
        </span>
      );
  }
}

export function EntryTerminalGate({ onEnter }: EntryTerminalGateProps) {
  const [exiting, setExiting] = useState(false);
  const [unmounted, setUnmounted] = useState(false);
  const triggeredRef = useRef(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleEnter = useCallback(() => {
    if (triggeredRef.current) return;
    triggeredRef.current = true;
    setExiting(true);
    onEnter();
    window.setTimeout(() => {
      setUnmounted(true);
    }, 680);
  }, [onEnter]);

  // Focus enter button for keyboard accessibility
  useEffect(() => {
    buttonRef.current?.focus({ preventScroll: true });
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
      className={`fixed inset-0 z-50 grid place-items-center overflow-hidden bg-[#050811] px-5 transition-opacity duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${
        exiting ? "pointer-events-none opacity-0 delay-150" : "cursor-pointer opacity-100"
      }`}
    >
      {/* Subtle deep-blue nocturnal ambient aura */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse 60% 55% at 44% 50%, rgba(29, 78, 216, 0.13), transparent 70%)",
        }}
      />

      {/* Fine film grain */}
      <div className="film-grain pointer-events-none absolute inset-0 opacity-[0.025]" aria-hidden="true" />

      {/* Borderless 2-column editorial layout: ASCII Canvas + Bare Terminal Log */}
      <div className="relative flex w-full max-w-[400px] flex-col items-center gap-5 text-left font-mono text-[13px] leading-[1.65] sm:max-w-[740px] sm:flex-row sm:items-center sm:justify-center sm:gap-[clamp(28px,5vw,60px)]">
        {/* Procedural Deep-Blue ASCII Blossom Canvas */}
        <div
          className={`transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${
            exiting ? "scale-[1.04] opacity-0" : "scale-100 opacity-100"
          }`}
        >
          <EntryAsciiCanvas active={!unmounted && !exiting} />
        </div>

        {/* Bare terminal log + Instrument Serif greeting + caret enter button */}
        <div className="flex w-full max-w-[300px] flex-col items-start sm:w-auto sm:max-w-[320px]">
          <div
            className={`w-full transition-all duration-400 ease-[cubic-bezier(0.23,1,0.32,1)] ${
              exiting ? "-translate-y-2 opacity-0" : "translate-y-0 opacity-100"
            }`}
          >
            <p
              className="entry-line-in mb-3.5 text-[11px] tracking-tight text-slate-400/65"
              style={{ animationDelay: "40ms" }}
            >
              {profileConfig.terminalTitle}
            </p>

            {profileConfig.bootLines.map((line, idx) => (
              <p
                key={line.text}
                className="entry-line-in m-0 truncate whitespace-nowrap"
                style={{ animationDelay: `${LINE_DELAYS_MS[idx] ?? 1100}ms` }}
              >
                {renderLine(line)}
              </p>
            ))}
          </div>

          <button
            ref={buttonRef}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleEnter();
            }}
            className={`entry-line-in group mt-2 inline-flex min-h-[44px] cursor-pointer items-center border-0 bg-transparent p-0 font-mono text-[13px] text-slate-400/80 transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-[#e0f2fe] focus-visible:text-[#e0f2fe] focus-visible:outline-none active:scale-[0.97] ${
              exiting ? "-translate-y-2 opacity-0 delay-75" : "translate-y-0 opacity-100"
            }`}
            style={{ animationDelay: `${PROMPT_DELAY_MS}ms` }}
          >
            <span className="transition-transform duration-150 group-hover:-translate-y-[1px]">
              click anywhere to enter
            </span>
            <span
              className="terminal-cursor ml-1 inline-block h-[1.1em] w-[0.55em] bg-[#93c5fd]/90"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </div>
  );
}
