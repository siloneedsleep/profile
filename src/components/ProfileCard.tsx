import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Globe, Heart, Mail } from "lucide-react";
import {
  siCloudflare,
  siDiscord,
  siFacebook,
  siGithub,
  siMongodb,
  siNextdotjs,
  siNodedotjs,
  siPython,
  siReact,
  siTailwindcss,
  siTypescript,
  type SimpleIcon as SimpleIconType,
} from "simple-icons";
import { profileConfig } from "../config/profile";
import { useLanyard, type DiscordStatus } from "../hooks/useLanyard";
import { AudioPlayerBar } from "./AudioPlayerBar";
import { DiscordPresenceWidget } from "./DiscordPresenceWidget";
import { SimpleIcon } from "./SimpleIcon";

interface ProfileCardProps {
  entered: boolean;
  onCopyEmail: () => void;
}

interface SocialItem {
  label: string;
  href?: string;
  onClick?: () => void;
  icon: ReactNode;
}

const STATUS_RING: Record<DiscordStatus, string> = {
  online: "ring-[#22c55e]/60",
  idle: "ring-[#f59e0b]/60",
  dnd: "ring-[#ef4444]/60",
  offline: "ring-blue-300/20",
};

const STATUS_PHRASES = profileConfig.statusPhrases;

const GLYPHS = "_/\\{}[]<>01X+*#%";

const TECH_STACK: { label: string; icon: SimpleIconType }[] = [
  { label: "TypeScript", icon: siTypescript },
  { label: "React", icon: siReact },
  { label: "Next.js", icon: siNextdotjs },
  { label: "Node.js", icon: siNodedotjs },
  { label: "Python", icon: siPython },
  { label: "Tailwind CSS", icon: siTailwindcss },
  { label: "MongoDB", icon: siMongodb },
  { label: "Cloudflare", icon: siCloudflare },
];

function useScramble(initialText: string) {
  const [display, setDisplay] = useState(initialText);
  const rafRef = useRef<number>(0);

  const run = useCallback((finalText: string, stepMs = 35, onDone?: () => void) => {
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    let start: number | undefined;
    let lastWrite: number | undefined;
    let lastResolved = -1;
    const scrambleInterval = Math.min(stepMs, 33);

    const frame = (now: number) => {
      if (start === undefined) start = now;
      const elapsed = now - start;
      const resolved = Math.max(0, Math.floor(elapsed / stepMs));

      if (resolved >= finalText.length || document.hidden) {
        setDisplay(finalText);
        rafRef.current = 0;
        onDone?.();
        return;
      }

      if (
        resolved !== lastResolved ||
        lastWrite === undefined ||
        now - lastWrite >= scrambleInterval
      ) {
        lastResolved = resolved;
        lastWrite = now;
        let next = finalText.slice(0, resolved);
        for (let i = resolved; i < finalText.length; i++) {
          next +=
            finalText[i] === " "
              ? " "
              : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
        setDisplay(next);
      }

      rafRef.current = window.requestAnimationFrame(frame);
    };

    rafRef.current = window.requestAnimationFrame(frame);
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return { display, run };
}

export function ProfileCard({ entered, onCopyEmail }: ProfileCardProps) {
  const [clock, setClock] = useState("");
  const lanyard = useLanyard(profileConfig.discordUserId);

  const nameScramble = useScramble(profileConfig.displayName);
  const statusScramble = useScramble(STATUS_PHRASES[0]);
  const bioLinkScramble = useScramble("zyo.lol ↗");
  const coupleScramble = useScramble(profileConfig.coupleLink.label);

  // Live Vietnam HH:MM clock synced to minute boundary
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: profileConfig.timezone,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    let timerId = 0;
    const tick = () => {
      setClock(fmt.format(new Date()));
      timerId = window.setTimeout(tick, 60000 - (Date.now() % 60000));
    };
    tick();
    return () => window.clearTimeout(timerId);
  }, []);

  // Scramble display name on enter
  useEffect(() => {
    if (!entered) return;
    const t = window.setTimeout(() => nameScramble.run(profileConfig.displayName, 75), 260);
    return () => window.clearTimeout(t);
  }, [entered, nameScramble.run]);

  // Cycle status phrases smoothly after enter
  useEffect(() => {
    if (!entered) return;
    let idx = 0;
    let timerId = 0;

    const schedule = (ms: number) => {
      if (!document.hidden) {
        timerId = window.setTimeout(() => {
          idx = (idx + 1) % STATUS_PHRASES.length;
          statusScramble.run(STATUS_PHRASES[idx], 35, () => schedule(2800));
        }, ms);
      }
    };

    const onVis = () => {
      window.clearTimeout(timerId);
      schedule(2600);
    };

    schedule(2600);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.clearTimeout(timerId);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [entered, statusScramble.run]);

  const socials: SocialItem[] = [
    {
      label: "GitHub",
      href: profileConfig.socials.github,
      icon: <SimpleIcon icon={siGithub} className="h-[19px] w-[19px]" />,
    },
    {
      label: "Discord",
      href: profileConfig.socials.discord,
      icon: <SimpleIcon icon={siDiscord} className="h-[19px] w-[19px]" />,
    },
    {
      label: "Website",
      href: profileConfig.socials.portfolio,
      icon: <Globe className="h-[19px] w-[19px]" strokeWidth={1.6} />,
    },
    {
      label: "Facebook",
      href: profileConfig.socials.facebook,
      icon: <SimpleIcon icon={siFacebook} className="h-[19px] w-[19px]" />,
    },
    {
      label: "Copy Email",
      onClick: onCopyEmail,
      icon: <Mail className="h-[19px] w-[19px]" strokeWidth={1.6} />,
    },
  ];

  return (
    <article
      className={`relative flex w-full max-w-[460px] flex-col items-center text-center ${
        entered ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Circular Avatar */}
      <div
        className={`relative ${entered ? "reveal-step" : ""}`}
        style={{ animationDelay: "160ms" }}
      >
        <img
          src={profileConfig.avatarUrl}
          alt={`${profileConfig.displayName} avatar`}
          width={88}
          height={88}
          className={`h-[88px] w-[88px] rounded-full object-cover ring-1 ring-offset-2 ring-offset-[#050811] transition-transform duration-200 hover:scale-[1.04] active:scale-[0.97] ${STATUS_RING[lanyard.status]}`}
        />
      </div>

      {/* Instrument Serif Italic Display Name */}
      <h1
        aria-label={profileConfig.displayName}
        onPointerEnter={() => entered && nameScramble.run(profileConfig.displayName, 75)}
        className={`mt-5 cursor-default select-none text-[54px] italic leading-[0.92] tracking-[-0.01em] text-[#e0f2fe] ${
          entered ? "reveal-step" : ""
        }`}
        style={{ fontFamily: "var(--font-serif)", animationDelay: "240ms" }}
      >
        {nameScramble.display}
      </h1>

      {/* Thin 28px hairline divider */}
      <div
        className={`my-4 h-[1px] w-7 bg-slate-400/35 ${entered ? "hairline-step" : ""}`}
        style={{ animationDelay: "320ms" }}
        aria-hidden="true"
      />

      {/* Location + Clock + Cycling Scramble Status */}
      <p
        className={`m-0 flex flex-wrap items-baseline justify-center gap-1.5 font-mono text-[13px] text-[#e0f2fe] ${
          entered ? "reveal-step" : ""
        }`}
        style={{ animationDelay: "360ms" }}
      >
        <span className="text-slate-400">
          {profileConfig.location} <time className="tabular-nums">{clock || "--:--"}</time>
        </span>
        <span className="text-slate-500" aria-hidden="true">
          ·
        </span>
        <span className="inline-flex items-baseline">
          <span className="whitespace-nowrap">{statusScramble.display}</span>
          <span className="terminal-cursor ml-[1px] text-slate-400" aria-hidden="true">
            _
          </span>
        </span>
      </p>

      {/* Subtle borderless simple-icons tech stack row */}
      <div
        aria-label="Tech stack"
        className={`mt-3.5 flex flex-wrap items-center justify-center gap-3 text-slate-500 ${
          entered ? "reveal-step" : ""
        }`}
        style={{ animationDelay: "410ms" }}
      >
        {TECH_STACK.map((tech) => (
          <span
            key={tech.label}
            title={tech.label}
            className="group relative inline-flex cursor-default items-center justify-center transition-colors duration-150 hover:text-blue-300"
          >
            <SimpleIcon icon={tech.icon} className="h-[13.5px] w-[13.5px]" />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-[#0c1324] px-1.5 py-0.5 font-mono text-[9.5px] text-slate-200 opacity-0 shadow-md transition-all duration-150 group-hover:-top-8 group-hover:opacity-100"
            >
              {tech.label}
            </span>
          </span>
        ))}
      </div>

      {/* Live Discord Presence Widget (kept intact) */}
      <div
        className={`mt-5 w-full max-w-[360px] text-left ${entered ? "reveal-step" : ""}`}
        style={{ animationDelay: "460ms" }}
      >
        <DiscordPresenceWidget
          data={lanyard.data}
          status={lanyard.status}
          monitored={lanyard.monitored}
          loading={lanyard.loading}
        />
      </div>

      {/* Borderless Social Icons + zyo.lol ↗ link */}
      <nav
        aria-label="Social and quick links"
        className={`mt-4 flex flex-wrap items-center justify-center gap-3.5 ${
          entered ? "reveal-step" : ""
        }`}
        style={{ animationDelay: "520ms" }}
      >
        <div className="flex items-center gap-1.5">
          {socials.map((item) => {
            const cls =
              "group relative inline-flex h-10 w-10 cursor-pointer items-center justify-center text-slate-400 transition-all duration-150 hover:-translate-y-0.5 hover:text-[#e0f2fe] active:scale-95";
            const tooltip = (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-[#0c1324] px-2 py-0.5 font-mono text-[9.5px] text-slate-200 opacity-0 shadow-md transition-all duration-150 group-hover:-top-7 group-hover:opacity-100"
              >
                {item.label}
              </span>
            );

            if (item.onClick) {
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  aria-label={item.label}
                  className={cls}
                >
                  {item.icon}
                  {tooltip}
                </button>
              );
            }

            return (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.label}
                className={cls}
              >
                {item.icon}
                {tooltip}
              </a>
            );
          })}
        </div>

        <a
          href={profileConfig.socials.bio}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="zyo.lol"
          onPointerEnter={() => entered && bioLinkScramble.run("zyo.lol ↗", 40)}
          className="py-2 font-mono text-[11.5px] text-slate-400 transition-colors duration-150 hover:text-[#e0f2fe] active:scale-95"
        >
          {bioLinkScramble.display}
        </a>

        {profileConfig.coupleLink.href ? (
          <a
            href={profileConfig.coupleLink.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={profileConfig.coupleLink.label}
            onPointerEnter={() => entered && coupleScramble.run(profileConfig.coupleLink.label, 40)}
            className="inline-flex items-center gap-1 py-2 font-mono text-[11.5px] text-[#d4a5a6] transition-colors duration-150 hover:text-[#f5e6e6] active:scale-95"
          >
            <Heart className="h-3 w-3 text-[#9F7374]" strokeWidth={1.75} />
            <span>{coupleScramble.display}</span>
          </a>
        ) : null}
      </nav>

      {/* Borderless Minimal Audio Player */}
      <div
        className={`mt-4 flex w-full justify-center ${entered ? "reveal-step" : ""}`}
        style={{ animationDelay: "580ms" }}
      >
        <AudioPlayerBar entered={entered} />
      </div>
    </article>
  );
}
